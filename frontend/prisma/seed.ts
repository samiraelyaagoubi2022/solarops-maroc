import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    const demoEmail = "demo@solarops.ma";

    // Supprimer l'ancien compte démo s'il existe (cascade sur plant, forecasts, alerts…)
    const existing = await prisma.user.findUnique({ where: { email: demoEmail } });
    if (existing) {
        await prisma.user.delete({ where: { email: demoEmail } });
        console.log("🗑  Ancien compte démo supprimé");
    }

    // 1. Utilisateur
    const user = await prisma.user.create({
        data: {
            name: "Démo SolarOps",
            email: demoEmail,
            password: await bcrypt.hash("Demo12345678", 10),
        },
    });

    // 2. Centrale (Casablanca, 3 kWc)
    const plant = await prisma.plant.create({
        data: {
            userId: user.id,
            name: "Centrale Casablanca",
            type: "maison",
            city: "Casablanca",
            latitude: 33.5731,
            longitude: -7.5898,
            capacityKwc: 3,
            priceKwh: 1.2,
            dailyConsumptionKwh: 12,
            installCost: 36000,
            remindersEnabled: true,
        },
    });

    // 3. Appareils (3 actifs, 1 désactivé)
    await prisma.appliance.createMany({
        data: [
            { userId: user.id, name: "Chauffe-eau", power: 1.5, duration: 2, enabled: true },
            { userId: user.id, name: "Lave-linge", power: 1.0, duration: 1.5, enabled: true },
            { userId: user.id, name: "Pompe à eau", power: 0.8, duration: 3, enabled: true },
            { userId: user.id, name: "Climatiseur", power: 1.2, duration: 4, enabled: false },
        ],
    });

    // 4. Entretiens (dernier nettoyage il y a 3 jours → rendement 99 %)
    const daysAgo = (n: number) => {
        const d = new Date();
        d.setDate(d.getDate() - n);
        return d;
    };

    await prisma.maintenanceLog.createMany({
        data: [
            { userId: user.id, date: daysAgo(3), action: "Nettoyage", note: "Nettoyage complet après épisode de sable" },
            { userId: user.id, date: daysAgo(12), action: "Contrôle visuel", note: "RAS, quelques traces de poussière" },
            { userId: user.id, date: daysAgo(45), action: "Nettoyage", note: "Premier nettoyage après installation" },
        ],
    });

    // 5. Prévisions passées (14 jours pour l'historique)
    const dayStr = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
    };

    // [jours en arrière, kWh/kWc prévu, kWh/kWc réel]
    const forecastData: [number, number, number][] = [
        [14, 4.2, 4.0],
        [13, 4.5, 4.7],
        [12, 4.0, 3.8],
        [11, 3.8, 4.1],
        [10, 4.3, 4.2],
        [9, 4.6, 4.8],
        [8, 4.1, 3.9],
        [7, 3.9, 3.7],
        [6, 4.4, 4.6],
        [5, 4.2, 4.3],
        [4, 4.5, 4.4],
        [3, 4.8, 4.9],
        [2, 4.3, 4.5],
        [1, 4.1, 4.0],
    ];

    for (const [daysBack, predicted, actual] of forecastData) {
        await prisma.forecast.create({
            data: {
                plantId: plant.id,
                day: dayStr(daysAgo(daysBack)),
                predictedPerKwc: predicted,
                actualPerKwc: actual,
            },
        });
    }

    // 6. Alertes passées (aujourd'hui sera généré automatiquement par /api/forecast)
    const alertDefs: {
        daysBack: number;
        level: string;
        title: string;
        message: string;
        read: boolean;
    }[] = [
            { daysBack: 1, level: "success", title: "Journée plus ensoleillée", message: "Hier : +15 % de production par rapport à avant-hier.", read: true },
            { daysBack: 1, level: "warning", title: "Forte chaleur annoncée", message: "37 °C prévus : les panneaux chauds perdent un peu de rendement.", read: true },
            { daysBack: 2, level: "warning", title: "Baisse de production", message: "-18 % par rapport à la veille (nuages à 65 %). Décalez les gros appareils.", read: false },
            { daysBack: 2, level: "info", title: "Meilleur créneau", message: "12h – 15h pour lancer chauffe-eau, pompe ou lave-linge.", read: true },
        ];

    for (const a of alertDefs) {
        const createdAt = daysAgo(a.daysBack);
        createdAt.setHours(8, 0, 0, 0);
        await prisma.alert.create({
            data: {
                userId: user.id,
                plantId: plant.id,
                day: dayStr(daysAgo(a.daysBack)),
                level: a.level,
                title: a.title,
                message: a.message,
                createdAt,
                readAt: a.read ? createdAt : null,
            },
        });
    }

    console.log("\n✅ Seed terminé !");
    console.log("─────────────────────────────────────");
    console.log("Email        : demo@solarops.ma");
    console.log("Mot de passe : Demo12345678");
    console.log("─────────────────────────────────────");
    console.log("• 1 centrale (Casablanca, 3 kWc, 1,20 MAD/kWh)");
    console.log("• 4 appareils (Chauffe-eau, Lave-linge, Pompe, Climatiseur)");
    console.log("• 3 entretiens (dernier nettoyage il y a 3 jours)");
    console.log("• 14 jours d'historique prévu/réel");
    console.log("• 4 alertes historiques (dont 1 non lue)");
    console.log("→ Les alertes du jour seront créées automatiquement à l'ouverture du dashboard.\n");
}

main()
    .catch((e) => {
        console.error("❌ Erreur seed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });