import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const email = String(body.email ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");

        const user = await prisma.user.findUnique({ where: { email } });
        const valid = user ? await bcrypt.compare(password, user.password) : false;

        if (!user || !valid) {
            return NextResponse.json({ message: "Email ou mot de passe incorrect." }, { status: 401 });
        }

        await createSession(user.id);
        return NextResponse.json({ message: "Connexion réussie", user: { name: user.name, email: user.email } });
    } catch (error) {
        console.error("login:", error);
        return NextResponse.json({ message: "Erreur lors de la connexion." }, { status: 500 });
    }
}
