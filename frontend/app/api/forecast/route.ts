import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
    getBaseForecast, buildDays, buildAlerts,
    annualSavings, paybackYears, localParts
} from "@/lib/forecast";
import { prisma } from "@/lib/prisma";
export async function GET(req: Request) {
    try {
        const user = await getCurrentUser();
        if (!user || !user.plant) {
            return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
        }

        const plant = user.plant;

        const { searchParams } = new URL(req.url);
        const gpsLat = searchParams.get("lat");
        const gpsLng = searchParams.get("lng");

        const lat = gpsLat ? parseFloat(gpsLat) : plant.latitude;
        const lon = gpsLng ? parseFloat(gpsLng) : plant.longitude;

        const base = await getBaseForecast(lat, lon);

        const plantInfo = {
            name: plant.name,
            type: plant.type,
            city: plant.city,
            latitude: lat,
            longitude: lon,
            capacityKwc: plant.capacityKwc,
            priceKwh: plant.priceKwh,
            dailyConsumptionKwh: plant.dailyConsumptionKwh,
            installCost: plant.installCost,
        };

        const days = buildDays(base, plantInfo);
        const alerts = buildAlerts(days);

        // --- Persistance des alertes du jour ---
        try {
            const today = localParts(new Date()).date;
            const newTitles = alerts.map((a) => a.title);

            // Supprimer les alertes non lues du jour qui ne sont plus générées
            await prisma.alert.deleteMany({
                where: {
                    plantId: plant.id,
                    day: today,
                    readAt: null,
                    title: { notIn: newTitles.length ? newTitles : ["__none__"] },
                },
            });

            // Upsert des alertes courantes (préserve readAt si déjà lue)
            await Promise.all(
                alerts.map((a) =>
                    prisma.alert.upsert({
                        where: {
                            plantId_day_title: {
                                plantId: plant.id,
                                day: today,
                                title: a.title,
                            },
                        },
                        create: {
                            userId: user.id,
                            plantId: plant.id,
                            day: today,
                            level: a.level,
                            title: a.title,
                            message: a.message,
                        },
                        update: {
                            level: a.level,
                            message: a.message,
                        },
                    })
                )
            );
        } catch (persistError) {
            // On n'échoue pas la requête forecast si la persistance échoue
            console.error("persist alerts:", persistError);
        }

        return NextResponse.json({
            generatedAt: new Date().toISOString(),
            currentHour: new Date().getHours(),
            days,
            alerts,
            annualSavingsMad: annualSavings(plantInfo),
            paybackYears: paybackYears(plantInfo),
        });
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ message: error.message ?? "Erreur" }, { status: 500 });
    }
}
