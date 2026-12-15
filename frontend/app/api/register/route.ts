import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { findCity } from "@/lib/cities";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const name = String(body.name ?? "").trim();
        const email = String(body.email ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");

        if (!name) return NextResponse.json({ message: "Le nom est obligatoire." }, { status: 400 });
        if (!EMAIL_RE.test(email)) return NextResponse.json({ message: "Email invalide." }, { status: 400 });
        if (password.length < 8) {
            return NextResponse.json({ message: "Le mot de passe doit contenir au moins 8 caractères." }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return NextResponse.json({ message: "Cet email est déjà utilisé." }, { status: 400 });

        const city = findCity("Tanger")!;
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: await bcrypt.hash(password, 10),
                // Une centrale par défaut, à personnaliser dans Configuration
                plant: { create: { city: city.name, latitude: city.lat, longitude: city.lng } },
            },
        });

        await createSession(user.id);
        return NextResponse.json({ message: "Compte créé avec succès." }, { status: 201 });
    } catch (error) {
        console.error("register:", error);
        return NextResponse.json({ message: "Erreur lors de l'inscription." }, { status: 500 });
    }
}
