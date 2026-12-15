export const instant = false; // <-- AJOUTÉ ICI

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(req: Request) {
    const user = await getCurrentUser();
    if (!user || !user.plant) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month");

    try {
        const startDate = month ? `${month}-01` : new Date().toISOString().slice(0, 7) + "-01";
        const endDate = month ? `${month}-31` : new Date().toISOString().slice(0, 7) + "-31";

        const forecasts = await prisma.forecast.findMany({
            where: {
                plantId: user.plant.id,
                day: {
                    gte: startDate,
                    lte: endDate
                }
            },
            orderBy: { day: "asc" }
        });

        const dailyData = forecasts.map(f => ({
            day: f.day,
            predictedKwh: f.predictedPerKwc * user.plant!.capacityKwc,
            actualKwh: f.actualPerKwc ? f.actualPerKwc * user.plant!.capacityKwc : null,
        }));

        const totalEnergy = dailyData.reduce((sum, d) => sum + d.predictedKwh, 0);
        const totalSavings = totalEnergy * user.plant.priceKwh;

        const bestDay = dailyData.length > 0
            ? dailyData.reduce((max, d) => d.predictedKwh > max.predictedKwh ? d : max, dailyData[0])
            : null;

        const comparedDays = dailyData.filter(d => d.actualKwh !== null);
        const meanAbsError = comparedDays.length > 0
            ? comparedDays.reduce((sum, d) => sum + Math.abs((d.predictedKwh - d.actualKwh!) / d.actualKwh!), 0) / comparedDays.length
            : 0;

        return NextResponse.json({
            dailyData,
            totalEnergy,
            totalSavings,
            bestDay,
            meanAbsError,
            comparedDays: comparedDays.length,
            period: startDate.slice(0, 7)
        });
    } catch (error) {
        console.error("reports:", error);
        return NextResponse.json({ message: "Erreur de calcul." }, { status: 500 });
    }
}
