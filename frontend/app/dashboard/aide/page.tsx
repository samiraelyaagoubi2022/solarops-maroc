"use client";
import Link from "next/link";
import {
    LifeBuoy, Rocket, HelpCircle, BookOpen, ArrowRight,
    Settings, Cpu, FileText, CalendarClock, Droplets, Sun, CheckCircle2, Gauge
} from "lucide-react";
import {
    Card, PageHeader, Badge, btnSecondary
} from "@/components/DashboardUI";

const STEPS = [
    {
        n: 1,
        title: "Configurez votre centrale",
        desc: "Renseignez la ville, la puissance (kWc), le prix du kWh et la consommation quotidienne.",
        href: "/dashboard/configuration",
        cta: "Ouvrir la configuration",
    },
    {
        n: 2,
        title: "Consultez la prévision",
        desc: "La vue d'ensemble affiche la production heure par heure sur 4 jours et les alertes utiles.",
        href: "/dashboard",
        cta: "Voir la vue d'ensemble",
    },
    {
        n: 3,
        title: "Optimisez et suivez",
        desc: "Planifiez vos appareils, suivez vos économies, l'entretien et l'historique prévu/réel.",
        href: "/dashboard/planificateur",
        cta: "Ouvrir le planificateur",
    },
];

const FAQ = [
    {
        q: "D'où viennent les données météo ?",
        a: "SolarOps utilise Open-Meteo en temps réel pour la ville de votre centrale, puis convertit l'irradiation solaire en kWh grâce au modèle IA.",
    },
    {
        q: "Est-ce que SolarOps fonctionne pour toutes les villes du Maroc ?",
        a: "Oui. La recherche de ville interroge Open-Meteo pour n'importe quelle ville du Maroc. Les 38 villes mentionnées dans la page « Le modèle IA » sont uniquement celles du jeu d'entraînement et de test du modèle.",
    },
    {
        q: "Comment sont calculées mes économies ?",
        a: "La production estimée (kWh) est multipliée par le prix du kWh renseigné dans la configuration de votre centrale.",
    },
    {
        q: "Pourquoi l'historique est vide au début ?",
        a: "Chaque jour, la prévision du jour est enregistrée automatiquement. L'onglet Historique se remplit au fur et à mesure et compare prévu vs réel.",
    },
    {
        q: "Comment fonctionne l'entretien ?",
        a: "Vous enregistrez vos nettoyages. SolarOps estime la perte de rendement liée à la poussière et vous alerte si un nettoyage est conseillé.",
    },
    {
        q: "Que signifient MAE et RMSE dans Le modèle IA ?",
        a: "Ce sont deux mesures d'erreur : plus elles sont basses, plus la prévision est précise. Le Skill Score compare le modèle à une méthode simple (« comme hier »).",
    },
    {
        q: "Puis-je comparer deux villes ?",
        a: "Oui, l'onglet Comparateur utilise la même puissance installée pour comparer le potentiel solaire de deux villes du Maroc sur 4 jours.",
    },
];

const QUICK_LINKS = [
    { href: "/dashboard/configuration", label: "Configuration de la centrale", icon: Settings },
    { href: "/dashboard/modele", label: "Comprendre le modèle IA", icon: Cpu },
    { href: "/dashboard/planificateur", label: "Planificateur d'appareils", icon: CalendarClock },
    { href: "/dashboard/entretien", label: "Suivi d'entretien", icon: Droplets },
    { href: "/dashboard/historique", label: "Historique prévu / réel", icon: BookOpen },
    { href: "/dashboard/rapports", label: "Rapports & export", icon: FileText },
];

export default function AidePage() {
    return (
        <div className="min-h-full w-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Centre d'aide"
                subtitle="Guide rapide, questions fréquentes et raccourcis vers les pages clés de SolarOps."
            />

            <div className="w-full space-y-6 px-6 py-6 lg:px-8">
                {/* Bannière */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 p-6 text-white shadow-sm sm:p-8">
                    <div className="absolute inset-0 opacity-10 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
                    <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="max-w-2xl">
                            <Badge className="!border-white/30 !bg-white/15 !text-white">
                                <LifeBuoy size={13} /> SolarOps Maroc
                            </Badge>
                            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                                Besoin d'aide pour piloter votre centrale ?
                            </h2>
                            <p className="mt-2 text-sm text-orange-50">
                                Suivez les 3 étapes ci-dessous ou parcourez la FAQ. Tout est pensé pour que vous sachiez quoi faire en moins de 2 minutes.
                            </p>
                        </div>
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                            <Sun size={32} />
                        </div>
                    </div>
                </div>

                {/* Démarrage rapide */}
                <div>
                    <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
                        <Rocket size={20} className="text-orange-500" /> Démarrage rapide
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {STEPS.map((s) => (
                            <Card key={s.n} className="flex flex-col p-5">
                                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-sm font-bold text-white shadow-sm">
                                    {s.n}
                                </div>
                                <h3 className="font-bold text-slate-900">{s.title}</h3>
                                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                                <Link
                                    href={s.href}
                                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:underline"
                                >
                                    {s.cta} <ArrowRight size={15} />
                                </Link>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* FAQ */}
                <Card className="p-6">
                    <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
                        <HelpCircle size={20} className="text-orange-500" /> Questions fréquentes
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {FAQ.map((item) => (
                            <div
                                key={item.q}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                            >
                                <h3 className="flex items-start gap-2 text-sm font-bold text-slate-800">
                                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-orange-500" />
                                    {item.q}
                                </h3>
                                <p className="mt-2 pl-6 text-sm leading-relaxed text-slate-600">
                                    {item.a}
                                </p>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Accès rapides */}
                <Card className="p-6">
                    <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                        <BookOpen size={18} className="text-orange-500" /> Accès rapides
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {QUICK_LINKS.map((l) => {
                            const Icon = l.icon;
                            return (
                                <Link
                                    key={l.href}
                                    href={l.href}
                                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Icon size={16} className="text-orange-500" />
                                        {l.label}
                                    </span>
                                    <ArrowRight size={15} className="text-slate-400 group-hover:text-orange-500" />
                                </Link>
                            );
                        })}
                    </div>
                </Card>

                {/* Transparence du modèle */}
                <Card className="flex flex-col gap-4 border-orange-200 bg-orange-50/60 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
                            <Gauge size={18} />
                        </span>
                        <div>
                            <h2 className="font-bold text-slate-900">Transparence du modèle</h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Consultez les métriques d'erreur (MAE, RMSE), le score de compétence et le suivi de dérive utilisés pour calculer vos prévisions.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/dashboard/modele"
                        className={`${btnSecondary} shrink-0`}
                    >
                        Voir la méthodologie du modèle IA <ArrowRight size={15} />
                    </Link>
                </Card>
            </div>
        </div>
    );
}