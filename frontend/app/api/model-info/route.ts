import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
export async function GET() {
    try {
        const filePath = path.join(process.cwd(), "public", "model_metrics.json");
        const fileContent = fs.readFileSync(filePath, "utf-8");
        const data = JSON.parse(fileContent);
        return NextResponse.json(data);
    } catch (error) {
        console.error("Erreur de lecture du fichier model_metrics.json", error);
        return NextResponse.json({ message: "Impossible de charger les métriques." }, { status: 500 });
    }
}
