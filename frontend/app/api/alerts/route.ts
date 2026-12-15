import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
export async function GET() {
    const user = await getCurrentUser();
    if (!user || !user.plant) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    const alerts = await prisma.alert.findMany({
        where: { plantId: user.plant.id },
        orderBy: [{ createdAt: "desc" }],
        take: 100,
    });

    return NextResponse.json({ alerts });
}

export async function PUT(req: Request) {
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ message: "Non connecté." }, { status: 401 });
    }

    try {
        const body = await req.json();

        if (body.all) {
            await prisma.alert.updateMany({
                where: { userId: user.id, readAt: null },
                data: { readAt: new Date() },
            });
            return NextResponse.json({ ok: true });
        }

        if (body.id) {
            await prisma.alert.updateMany({
                where: { id: String(body.id), userId: user.id },
                data: { readAt: new Date() },
            });
            return NextResponse.json({ ok: true });
        }

        return NextResponse.json({ message: "Paramètres manquants." }, { status: 400 });
    } catch (e) {
        console.error("alerts PUT:", e);
        return NextResponse.json({ message: "Erreur." }, { status: 500 });
    }
}
