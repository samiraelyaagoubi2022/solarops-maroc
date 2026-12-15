import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
export async function GET() {
    const user = await getCurrentUser();
    if (!user || !user.plant) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    return NextResponse.json({
        remindersEnabled: user.plant.remindersEnabled,
    });
}

export async function PUT(req: Request) {
    const user = await getCurrentUser();
    if (!user || !user.plant) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    try {
        const body = await req.json();
        const remindersEnabled = Boolean(body.remindersEnabled);

        const plant = await prisma.plant.update({
            where: { userId: user.id },
            data: { remindersEnabled },
        });

        return NextResponse.json({
            remindersEnabled: plant.remindersEnabled,
        });
    } catch (error) {
        console.error("preferences PUT:", error);
        return NextResponse.json(
            { message: "Impossible d'enregistrer les préférences." },
            { status: 500 }
        );
    }
}
