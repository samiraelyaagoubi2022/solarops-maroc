import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
// LIRE LES APPAREILS DE L'UTILISATEUR
export async function GET() {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    const appliances = await prisma.appliance.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(appliances);
}

// AJOUTER UN APPAREIL
export async function POST(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    try {
        const body = await req.json();
        const name = String(body.name ?? "").trim();
        const power = Number(body.power);
        const duration = Number(body.duration);

        if (!name) return NextResponse.json({ message: "Le nom est obligatoire." }, { status: 400 });
        if (!Number.isFinite(power) || power <= 0) {
            return NextResponse.json({ message: "Puissance invalide." }, { status: 400 });
        }
        if (!Number.isFinite(duration) || duration <= 0) {
            return NextResponse.json({ message: "Durée invalide." }, { status: 400 });
        }

        const appliance = await prisma.appliance.create({
            data: {
                userId: user.id,
                name,
                power,
                duration,
                enabled: body.enabled ?? true,
            },
        });
        return NextResponse.json(appliance);
    } catch (error) {
        return NextResponse.json({ message: "Erreur d'ajout." }, { status: 500 });
    }
}

// SUPPRIMER UN APPAREIL
export async function DELETE(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "ID manquant." }, { status: 400 });

    try {
        await prisma.appliance.delete({
            where: { id, userId: user.id },
        });
        return NextResponse.json({ message: "Supprimé avec succès." });
    } catch (error) {
        return NextResponse.json({ message: "Erreur de suppression." }, { status: 500 });
    }
}

// MODIFIER UN APPAREIL (activer/désactiver OU éditer nom/puissance/durée)
export async function PUT(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    try {
        const body = await req.json();
        if (!body.id) return NextResponse.json({ message: "ID manquant." }, { status: 400 });

        const data: {
            enabled?: boolean;
            name?: string;
            power?: number;
            duration?: number;
        } = {};

        if (typeof body.enabled === "boolean") {
            data.enabled = body.enabled;
        }

        if (body.name !== undefined) {
            const name = String(body.name).trim();
            if (!name) return NextResponse.json({ message: "Le nom est obligatoire." }, { status: 400 });
            data.name = name;
        }

        if (body.power !== undefined) {
            const power = Number(body.power);
            if (!Number.isFinite(power) || power <= 0) {
                return NextResponse.json({ message: "Puissance invalide." }, { status: 400 });
            }
            data.power = power;
        }

        if (body.duration !== undefined) {
            const duration = Number(body.duration);
            if (!Number.isFinite(duration) || duration <= 0) {
                return NextResponse.json({ message: "Durée invalide." }, { status: 400 });
            }
            data.duration = duration;
        }

        const updated = await prisma.appliance.update({
            where: { id: body.id, userId: user.id },
            data,
        });
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ message: "Erreur de modification." }, { status: 500 });
    }
}
