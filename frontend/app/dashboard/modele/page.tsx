"use client";
import { useState, useEffect, useCallback } from "react";
import {
    Brain, ArrowRight, Database, Server, Activity, GitBranch,
    ShieldCheck, AlertTriangle, Cpu, Gauge, TrendingDown, RefreshCw, ExternalLink
} from "lucide-react";
import {
    Card, PageHeader, StatCard, Badge, LoadingState, EmptyState,
    btnPrimary, btnSecondary
} from "@/components/DashboardUI";

type ModelMetrics = {
    champion: {
        version: string;
        alias: string;
        maeKw: number;
        rmseKw: number;
        skillScore: number;
        date: string;
    };
    baseline: { name: string; maeKw: number };
    training: {
        algorithm: string;
        trees: number;
        depth: number;
        features: number;
        trainPeriod: string;
        testPeriod: string;
        cities: number;
    };
    drift: {
        status: string;
        variablesDrifted: number;
        totalVariables: number;
        threshold: number;
    };
};

const PIPELINE = [
    { icon: Database, label: "Open-Meteo", sub: "Météo réelle", color: "text-orange-500" },
    { icon: Server, label: "dbt + Parquet", sub: "Données nettoyées", color: "text-slate-600" },
    { icon: Brain, label: "Random Forest", sub: "Modèle IA", color: "text-orange-600" },
    { icon: GitBranch, label: "MLflow", sub: "Suivi versions", color: "text-slate-600" },
    { icon: Activity, label: "API FastAPI", sub: "Inférence", color: "text-emerald-600" },
];

export default function ModelePage() {
    const [data, setData] = useState<ModelMetrics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(() => {
        setLoading(true);
        setError(null);
        fetch("/api/model-info", { cache: "no-store" })
            .then(async (res) => {
                if (!res.ok) throw new Error("Impossible de charger les métriques.");
                return res.json();
            })
            .then((json) => setData(json))
            .catch((err) =>
                setError(err instanceof Error ? err.message : "Erreur de chargement.")
            )
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    if (loading) {
        return <LoadingState label="Chargement des métriques du modèle..." />;
    }

    if (error || !data) {
        return (
            <div className="min-h-full bg-[#F8FAFC] pb-16">
                <PageHeader
                    title="Le modèle IA"
                    subtitle="Comment SolarOps calcule vos prévisions et à quel point elles sont fiables."
                    breadcrumb="Le modèle IA"
                />
                <div className="mx-auto max-w-2xl px-6 py-10">
                    <EmptyState
                        icon={<AlertTriangle size={30} />}
                        title="Impossible de charger les métriques"
                        description={error ?? "Les données du modèle sont indisponibles pour le moment."}
                        action={
                            <button onClick={loadData} className={btnPrimary}>
                                <RefreshCw size={16} /> Réessayer
                            </button>
                        }
                    />
                </div>
            </div>
        );
    }

    const { champion, baseline, training, drift } = data;

    const gainPct =
        baseline.maeKw > 0
            ? Math.max(0, ((baseline.maeKw - champion.maeKw) / baseline.maeKw) * 100)
            : champion.skillScore * 100;

    const championRatio =
        baseline.maeKw > 0
            ? Math.min(100, Math.max(0, (champion.maeKw / baseline.maeKw) * 100))
            : 0;

    const driftRatio =
        drift.totalVariables > 0
            ? Math.min(100, (drift.variablesDrifted / drift.totalVariables) * 100)
            : 0;

    const hasDrift = drift.variablesDrifted > 0;

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Le modèle IA"
                breadcrumb="Le modèle IA"
                subtitle="Comment SolarOps calcule vos prévisions et à quel point elles sont fiables."
                actions={
                    <>
                        <button onClick={loadData} className={btnSecondary}>
                            <RefreshCw size={15} /> Actualiser
                        </button>
                        <Badge variant="success">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                            {champion.alias} en service
                        </Badge>
                    </>
                }
            />

            <div className="w-full space-y-6 px-6 py-6 lg:px-8">
                {/* Pipeline MLOps */}
                <Card className="p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Pipeline de données & MLOps
                            </p>
                            <p className="mt-0.5 text-sm text-slate-500">
                                De la météo brute jusqu'à l'API consommée par l'application.
                            </p>
                        </div>
                        <Badge variant="orange">
                            <Activity size={12} /> Temps réel
                        </Badge>
                    </div>

                    <div className="overflow-x-auto pb-2">
                        <div className="flex min-w-max items-stretch gap-3">
                            {PIPELINE.map((step) => {
                                const Icon = step.icon;
                                return (
                                    <div key={step.label} className="flex items-center gap-3">
                                        <div className="flex w-40 flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-4 text-center shadow-sm">
                                            <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                                                <Icon className={step.color} size={20} />
                                            </span>
                                            <p className="text-xs font-bold text-slate-800">{step.label}</p>
                                            <p className="mt-0.5 text-[11px] text-slate-500">{step.sub}</p>
                                        </div>
                                        <ArrowRight size={18} className="shrink-0 text-slate-300" />
                                    </div>
                                );
                            })}

                            <div className="flex w-40 flex-col items-center justify-center rounded-2xl bg-[#0F172A] px-4 py-4 text-center text-white shadow-md">
                                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                                    <Cpu size={20} />
                                </span>
                                <p className="text-xs font-bold">SolarOps App</p>
                                <p className="mt-0.5 text-[11px] text-slate-400">Dashboard utilisateur</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* 4 stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Version en production"
                        value={champion.version}
                        hint={`SolarOps_Predictor · alias ${champion.alias}`}
                        icon={<GitBranch size={18} />}
                        tone="orange"
                    />
                    <StatCard
                        label="Erreur moyenne (MAE)"
                        value={champion.maeKw.toFixed(1)}
                        unit="kW"
                        hint={`pour 1 000 kWc · test ${training.testPeriod}`}
                        icon={<TrendingDown size={18} />}
                    />
                    <StatCard
                        label="Erreur quadratique (RMSE)"
                        value={champion.rmseKw.toFixed(1)}
                        unit="kW"
                        hint="pénalise les grosses erreurs"
                        icon={<Activity size={18} />}
                    />
                    <StatCard
                        label="Skill Score"
                        value={(champion.skillScore * 100).toFixed(1)}
                        unit="%"
                        hint="meilleur que « comme hier »"
                        icon={<Gauge size={18} />}
                        tone="dark"
                    />
                </div>

                {/* Modèle contre référence */}
                <Card className="p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="font-bold text-slate-900">Modèle contre référence</h2>
                        <Badge variant="success">-{gainPct.toFixed(1)} % d'erreur</Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-5">
                            <div>
                                <div className="mb-1.5 flex justify-between text-sm">
                                    <span className="font-medium text-slate-600">{baseline.name}</span>
                                    <span className="font-bold text-slate-800">
                                        {baseline.maeKw.toFixed(1)} kW
                                    </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div className="h-full rounded-full bg-slate-300" style={{ width: "100%" }} />
                                </div>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Référence naïve : « demain = aujourd'hui »
                                </p>
                            </div>

                            <div>
                                <div className="mb-1.5 flex justify-between text-sm">
                                    <span className="font-bold text-slate-900">
                                        Random Forest ({champion.version})
                                    </span>
                                    <span className="font-bold text-orange-600">
                                        {champion.maeKw.toFixed(1)} kW
                                    </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className="h-full rounded-full bg-orange-500 transition-all"
                                        style={{ width: `${championRatio}%` }}
                                    />
                                </div>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    {championRatio.toFixed(0)} % de l'erreur de la référence
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-orange-900">
                            <p className="font-bold">Lecture rapide</p>
                            <p className="mt-1 leading-relaxed text-orange-800">
                                Le modèle IA réduit l'erreur moyenne de{" "}
                                <strong>{(baseline.maeKw - champion.maeKw).toFixed(1)} kW</strong> par rapport
                                à la méthode « comme hier », soit <strong>{gainPct.toFixed(1)} %</strong> de mieux.
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Entraînement + Dérive */}
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
                    <Card className="flex flex-col justify-between p-6">
                        <div>
                            <h2 className="mb-4 font-bold text-slate-900">Entraînement</h2>
                            <ul className="divide-y divide-slate-100 text-sm">
                                {[
                                    ["Algorithme", training.algorithm],
                                    ["Arbres / profondeur", `${training.trees} / ${training.depth}`],
                                    ["Variables d'entrée", String(training.features)],
                                    ["Période d'entraînement", training.trainPeriod],
                                    ["Période de test", training.testPeriod],
                                    ["Villes d'entraînement", `${training.cities} villes de référence`],
                                ].map(([k, v]) => (
                                    <li key={String(k)} className="flex items-center justify-between py-3">
                                        <span className="text-slate-500">{k}</span>
                                        <span className="font-semibold text-slate-800">{v}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-600">
                            <p className="font-bold text-slate-800">Validation hors échantillon</p>
                            <p className="mt-1 leading-relaxed">
                                Le modèle n'a jamais vu les données de {training.testPeriod} durant
                                l'entraînement, ce qui garantit une évaluation honnête de sa précision.
                                Les {training.cities} villes ci-dessus sont celles du jeu d'entraînement :
                                dans l'application, vous pouvez choisir n'importe quelle ville du Maroc.
                            </p>
                        </div>
                    </Card>

                    <Card className="flex flex-col justify-between p-6">
                        <div>
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="font-bold text-slate-900">Dérive des données</h2>
                                <Badge variant={hasDrift ? "orange" : "success"}>
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${hasDrift ? "bg-orange-500" : "bg-emerald-500"
                                            }`}
                                    />
                                    {drift.status}
                                </Badge>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <div className="mb-1.5 flex justify-between text-sm">
                                        <span className="text-slate-600">Variables en dérive</span>
                                        <span className="font-bold text-slate-800">
                                            {drift.variablesDrifted} sur {drift.totalVariables}
                                        </span>
                                    </div>

                                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={`h-full rounded-full transition-all ${hasDrift ? "bg-orange-500" : "bg-emerald-500"
                                                }`}
                                            style={{ width: `${driftRatio}%` }}
                                        />
                                    </div>

                                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                                        <span>0 %</span>
                                        <span className="font-semibold text-slate-500">
                                            Seuil de réentraînement : {drift.threshold} %
                                        </span>
                                        <span>100 %</span>
                                    </div>
                                </div>

                                <div className="flex justify-between border-t border-slate-100 pt-3 text-sm">
                                    <span className="text-slate-600">État du monitoring</span>
                                    <span
                                        className={`font-bold ${hasDrift ? "text-orange-600" : "text-emerald-600"
                                            }`}
                                    >
                                        {hasDrift ? "À surveiller" : "Stable"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            <p className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600">
                                {hasDrift
                                    ? `${drift.variablesDrifted} variable(s) montrent une dérive légère. Le modèle reste fiable tant que le seuil de ${drift.threshold} % n'est pas franchi.`
                                    : `Aucune dérive significative détectée. Le modèle reste aligné sur les données météo actuelles.`}
                            </p>

                            <a
                                href="/rapport_derive.html"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${btnSecondary} w-full`}
                            >
                                <ShieldCheck size={16} /> Ouvrir le rapport Evidently
                                <ExternalLink size={14} className="text-slate-400" />
                            </a>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}