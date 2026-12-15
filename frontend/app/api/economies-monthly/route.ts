import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBaseForecast } from "@/lib/forecast";
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user || !user.plant) {
            return NextResponse.json({ message: "Non connecté." }, { status: 401 });
        }

        const plant = user.plant;

        // On récupère les prévisions sur 16 jours (maximum Open-Meteo)
        const baseForecast = await getBaseForecast(plant.latitude, plant.longitude);

        // On calcule l'énergie moyenne par jour
        const dailyEnergy = baseForecast.reduce((sum, h) => sum + h.kw, 0) / baseForecast.length;

        // On simule les 12 mois (on utilise un coefficient saisonnier pour le réalisme)
        const monthlyData = [
            { month: 'Jan', coef: 0.65, days: 31 },
            { month: 'Fév', coef: 0.75, days: 28 },
            { month: 'Mar', coef: 0.95, days: 31 },
            { month: 'Avr', coef: 1.10, days: 30 },
            { month: 'Mai', coef: 1.20, days: 31 },
            { month: 'Juin', coef: 1.25, days: 30 },
            { month: 'Juil', coef: 1.30, days: 31 },
            { month: 'Août', coef: 1.25, days: 31 },
            { month: 'Sep', coef: 1.10, days: 30 },
            { month: 'Oct', coef: 0.95, days: 31 },
            { month: 'Nov', coef: 0.75, days: 30 },
            { month: 'Déc', coef: 0.60, days: 31 },
        ].map((m, index) => {
            const energyKwh = dailyEnergy * m.days * m.coef * (plant.capacityKwc / 1000);
            return {
                month: m.month,
                savings: energyKwh * plant.priceKwh,
                energy: energyKwh,
                isCurrent: index === new Date().getMonth(), // Décembre 2026
            };
        });

        return NextResponse.json({ monthlyData });
    } catch (error) {
        return NextResponse.json({ message: "Erreur de calcul." }, { status: 500 });
    }
}
