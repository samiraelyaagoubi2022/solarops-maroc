import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ForecastError, getActualsPerKwc, localParts } from "@/lib/forecast";
import type { HistoryResponse, HistoryRow } from "@/lib/types";
export async function GET() {
    const user = await getCurrentUser();
    if (!user || !user.plant) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }
    const plant = user.plant;

    try {
        const today = localParts(new Date()).date;
        const stored = await prisma.forecast.findMany({
            where: { plantId: plant.id, day: { lt: today } },
            orderBy: { day: "desc" },
            take: 14,
        });

        if (stored.length === 0) {
            const empty: HistoryResponse = { rows: [], meanAbsErrorPct: null, compared: 0 };
            return NextResponse.json(empty);
        }

        const actuals = await getActualsPerKwc(plant.latitude, plant.longitude);

        // On complète la production observée quand elle est disponible
        for (const f of stored) {
            const actual = actuals.get(f.day);
            if (actual !== undefined && f.actualPerKwc === null) {
                await prisma.forecast.update({ where: { id: f.id }, data: { actualPerKwc: actual } });
                f.actualPerKwc = actual;
            }
        }

        const rows: HistoryRow[] = stored.map((f) => {
            const predictedKwh = f.predictedPerKwc * plant.capacityKwc;
            const actualKwh = f.actualPerKwc === null ? null : f.actualPerKwc * plant.capacityKwc;
            const errorPct =
                actualKwh !== null && actualKwh > 0.01
                    ? ((predictedKwh - actualKwh) / actualKwh) * 100
                    : null;
            return { day: f.day, predictedKwh, actualKwh, errorPct };
        });

        const compared = rows.filter((r) => r.errorPct !== null);
        const meanAbsErrorPct = compared.length
            ? compared.reduce((s, r) => s + Math.abs(r.errorPct as number), 0) / compared.length
            : null;

        const body: HistoryResponse = { rows, meanAbsErrorPct, compared: compared.length };
        return NextResponse.json(body);
    } catch (error) {
        if (error instanceof ForecastError) {
            return NextResponse.json({ message: error.message }, { status: error.status });
        }
        console.error("history:", error);
        return NextResponse.json({ message: "Erreur pendant le calcul de l'historique." }, { status: 500 });
    }
}
