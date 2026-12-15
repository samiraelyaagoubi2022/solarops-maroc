import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
export async function PUT(req: Request) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ message: "Non connecté." }, { status: 401 });

    try {
        const body = await req.json();
        const name = String(body.name ?? "").trim();
        const currentPassword = String(body.currentPassword ?? "");
        const newPassword = String(body.newPassword ?? "");

        if (!name) return NextResponse.json({ message: "Le nom est obligatoire." }, { status: 400 });

        const data: { name: string; password?: string } = { name };

        if (newPassword) {
            if (newPassword.length < 8) {
                return NextResponse.json({ message: "Le nouveau mot de passe doit contenir au moins 8 caractères." }, { status: 400 });
            }
            const ok = await bcrypt.compare(currentPassword, user.password);
            if (!ok) return NextResponse.json({ message: "Mot de passe actuel incorrect." }, { status: 400 });
            data.password = await bcrypt.hash(newPassword, 10);
        }

        await prisma.user.update({ where: { id: user.id }, data });
        return NextResponse.json({ message: "Compte mis à jour." });
    } catch (error) {
        console.error("account:", error);
        return NextResponse.json({ message: "Impossible de mettre à jour le compte." }, { status: 500 });
    }
}
