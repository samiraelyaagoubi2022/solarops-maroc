import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, toPlantInfo } from "@/lib/auth";
import { findCity } from "@/lib/cities";
import { PLANT_TYPES } from "@/lib/constants";
function inRange(value: number, min: number, max: number) {
    return Number.isFinite(value) && value >= min && value <= max;
}

export async function PUT(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    try {
        const body = await req.json();

        const name = String(body.name ?? "").trim();
        const type = String(body.type ?? "").trim();
        const cityName = String(body.city ?? "").trim();
        const capacityKwc = Number(body.capacityKwc);
        const priceKwh = Number(body.priceKwh);
        const dailyConsumptionKwh = Number(body.dailyConsumptionKwh);
        const installCost =
            body.installCost === null || body.installCost === "" || body.installCost === undefined
                ? null
                : Number(body.installCost);

        // 1. Ville : on cherche dans la liste locale, sinon on utilise les coordonnées du front
        const knownCity = findCity(cityName);
        const city = knownCity
            ? { name: knownCity.name, lat: knownCity.lat, lng: knownCity.lng }
            : body.latitude && body.longitude
                ? {
                    name: cityName,
                    lat: Number(body.latitude),
                    lng: Number(body.longitude),
                }
                : null;

        // 2. Type d'installation : vérification robuste
        const allowedTypes = Object.keys(PLANT_TYPES);
        if (!allowedTypes.includes(type)) {
            return NextResponse.json(
                {
                    message: `Type d'installation invalide (${type || "vide"}). Attendu : ${allowedTypes.join(", ")}.`,
                },
                { status: 400 }
            );
        }

        if (!name || name.length > 60) {
            return NextResponse.json({ message: "Nom de la centrale invalide." }, { status: 400 });
        }
        if (!city || !Number.isFinite(city.lat) || !Number.isFinite(city.lng)) {
            return NextResponse.json({ message: "Ville inconnue." }, { status: 400 });
        }
        if (!inRange(capacityKwc, 0.5, 100_000)) {
            return NextResponse.json({ message: "Puissance : entre 0,5 et 100 000 kWc." }, { status: 400 });
        }
        if (!inRange(priceKwh, 0.1, 10)) {
            return NextResponse.json({ message: "Prix du kWh : entre 0,1 et 10 MAD." }, { status: 400 });
        }
        if (!inRange(dailyConsumptionKwh, 1, 1_000_000)) {
            return NextResponse.json({ message: "Consommation quotidienne invalide." }, { status: 400 });
        }
        if (installCost !== null && !inRange(installCost, 0, 1_000_000_000)) {
            return NextResponse.json({ message: "Coût d'installation invalide." }, { status: 400 });
        }

        const plant = await prisma.plant.update({
            where: { userId: user.id },
            data: {
                name,
                type,
                city: city.name,
                latitude: city.lat,
                longitude: city.lng,
                capacityKwc,
                priceKwh,
                dailyConsumptionKwh,
                installCost,
            },
        });

        return NextResponse.json({ plant: toPlantInfo(plant) });
    } catch (error) {
        console.error("plant:", error);
        return NextResponse.json(
            { message: "Impossible d'enregistrer la configuration." },
            { status: 500 }
        );
    }
}
