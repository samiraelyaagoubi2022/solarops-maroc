export const instant = false;

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    const logs = await prisma.maintenanceLog.findMany({
        where: { userId: user.id },
        orderBy: { date: "desc" },
    });

    const lastClean = logs.find((l) => l.action === "Nettoyage");

    let daysSinceLastClean = 999;
    let rendement = 100;
    let needsCleaning = false;

    const dailyProduction = user.plant?.capacityKwc ? user.plant.capacityKwc * 4 : 12;

    if (lastClean) {
        const diffTime = Math.abs(Date.now() - new Date(lastClean.date).getTime());
        daysSinceLastClean = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        rendement = Math.max(0, 100 - daysSinceLastClean * 0.25);
        needsCleaning = rendement < 92;
    }

    const perteKwh = lastClean ? dailyProduction * ((100 - rendement) / 100) : 0;

    return NextResponse.json({
        logs,
        daysSinceLastClean,
        rendement,
        needsCleaning,
        perteKwh,
        dailyProduction,
        lastCleanDate: lastClean ? lastClean.date : null,
    });
}

export async function POST(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    try {
        const body = await req.json();
        const action = String(body.action ?? "Nettoyage").trim() || "Nettoyage";
        const note = body.note ? String(body.note).trim() : null;

        const log = await prisma.maintenanceLog.create({
            data: {
                userId: user.id,
                action,
                note,
            },
        });

        return NextResponse.json(log);
    } catch (error) {
        return NextResponse.json({ message: "Erreur d'ajout." }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    try {
        const body = await req.json();
        const id = String(body.id ?? "");
        if (!id) return NextResponse.json({ message: "ID manquant." }, { status: 400 });

        const action = String(body.action ?? "").trim();
        if (!action) return NextResponse.json({ message: "L'action est obligatoire." }, { status: 400 });

        const note = body.note ? String(body.note).trim() : null;

        const updated = await prisma.maintenanceLog.update({
            where: { id, userId: user.id },
            data: { action, note },
        });

        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ message: "Erreur de modification." }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "ID manquant." }, { status: 400 });

    try {
        await prisma.maintenanceLog.delete({
            where: { id, userId: user.id },
        });
        return NextResponse.json({ message: "Supprimé avec succès." });
    } catch (error) {
        return NextResponse.json({ message: "Erreur de suppression." }, { status: 500 });
    }
}
