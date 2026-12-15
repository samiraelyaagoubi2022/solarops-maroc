export const instant = false;

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBaseForecast } from "@/lib/forecast";
// Fonction utilitaire pour trouver les coordonnées d'une ville via Open-Meteo
async function geocodeCity(name: string) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=fr&countryCode=MA`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
        return {
            name: data.results[0].name,
            lat: data.results[0].latitude,
            lng: data.results[0].longitude
        };
    }
    return null;
}

export async function GET(req: Request) {
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const cityAName = searchParams.get("cityA");
    const cityBName = searchParams.get("cityB");

    if (!cityAName || !cityBName) {
        return NextResponse.json({ message: "Noms de villes manquants." }, { status: 400 });
    }

    try {
        // On cherche les coordonnées des deux villes
        const [cityA, cityB] = await Promise.all([
            geocodeCity(cityAName),
            geocodeCity(cityBName)
        ]);

        if (!cityA) return NextResponse.json({ message: `Ville introuvable : ${cityAName}` }, { status: 400 });
        if (!cityB) return NextResponse.json({ message: `Ville introuvable : ${cityBName}` }, { status: 400 });

        // On récupère les prévisions pour les deux villes
        const [forecastA, forecastB] = await Promise.all([
            getBaseForecast(cityA.lat, cityA.lng),
            getBaseForecast(cityB.lat, cityB.lng),
        ]);

        // Agrégation par jour
        const aggregateByDay = (base: any[]) => {
            const days: Record<string, number> = {};
            for (const h of base) {
                days[h.date] = (days[h.date] || 0) + h.kw;
            }
            return days;
        };

        const daysA = aggregateByDay(forecastA);
        const daysB = aggregateByDay(forecastB);

        // On compare sur les 4 prochains jours
        const dates = Object.keys(daysA).filter(d => Object.keys(daysB).includes(d)).sort().slice(0, 4);

        const comparison = dates.map(date => ({
            date,
            productionA: daysA[date] || 0,
            productionB: daysB[date] || 0,
        }));

        const totalA = comparison.reduce((sum, c) => sum + c.productionA, 0);
        const totalB = comparison.reduce((sum, c) => sum + c.productionB, 0);
        const ecartPct = totalA > 0 ? ((totalB - totalA) / totalA) * 100 : 0;

        return NextResponse.json({
            cityA: { name: cityA.name },
            cityB: { name: cityB.name },
            comparison,
            totalA: totalA * (user.plant?.capacityKwc || 3) / 1000,
            totalB: totalB * (user.plant?.capacityKwc || 3) / 1000,
            ecartPct,
        });
    } catch (error) {
        console.error("compare:", error);
        return NextResponse.json({ message: "Erreur de comparaison." }, { status: 500 });
    }
}
