import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
export async function GET() {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { plant: true },
    });

    if (!user || !user.plant) {
        return NextResponse.json({ message: "Utilisateur introuvable." }, { status: 404 });
    }

    return NextResponse.json({
        user: { name: user.name, email: user.email },
        plant: {
            name: user.plant.name,
            type: user.plant.type, // <-- AJOUTÉ
            city: user.plant.city,
            latitude: user.plant.latitude,
            longitude: user.plant.longitude,
            capacityKwc: user.plant.capacityKwc,
            priceKwh: user.plant.priceKwh,
            dailyConsumptionKwh: user.plant.dailyConsumptionKwh,
            installCost: user.plant.installCost,
            remindersEnabled: user.plant.remindersEnabled,
        },
    });
}
