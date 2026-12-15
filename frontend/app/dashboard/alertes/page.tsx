"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDashboard } from "../DashboardContext";
import {
    Bell, AlertTriangle, CheckCircle2, Lightbulb, Check, CheckCheck,
    Thermometer, Clock, Zap, TrendingDown, Settings2, EyeOff, RotateCcw
} from "lucide-react";
import {
    Card, PageHeader, Badge, btnSecondary, btnPrimary, LoadingState, EmptyState
} from "@/components/DashboardUI";

type AlertLevel = "warning" | "info" | "success";
type PrefKey =
    | "baisseProduction"
    | "creneauIdeal"
    | "forteChaleur"
    | "picProduction"
    | "resumeMatin";

type DbAlert = {
    id: string;
    userId: string;
    plantId: string;
    day: string;
    level: string;
    title: string;
    message: string;
    readAt: string | null;
    createdAt: string;
};

type DisplayAlert = {
    id: string;
    level: AlertLevel;
    title: string;
    message: string;
    time: string;
    source: "IA" | "Historique";
    prefKey: PrefKey | "general";
    read: boolean;
};

const DEFAULT_PREFS: Record<PrefKey, boolean> = {
    baisseProduction: true,
    creneauIdeal: true,
    forteChaleur: true,
    picProduction: false,
    resumeMatin: true,
};

const PREF_ITEMS: {
    key: PrefKey;
    title: string;
    desc: string;
    icon: any;
}[] = [
        { key: "baisseProduction", title: "Baisse de production", desc: "Demain -25 % vs aujourd'hui", icon: TrendingDown },
        { key: "forteChaleur", title: "Forte chaleur", desc: "Au-delà de 38 °C", icon: Thermometer },
        { key: "creneauIdeal", title: "Créneau idéal", desc: "Pour vos appareils", icon: Clock },
        { key: "picProduction", title: "Pic de production", desc: "La veille au soir", icon: Zap },
        { key: "resumeMatin", title: "Résumé du matin", desc: "Chaque jour à 07:30", icon: Bell },
    ];

function getPrefKey(title: string, message = ""): PrefKey | "general" {
    const text = `${title} ${message}`.toLowerCase();
    if (text.includes("baisse")) return "baisseProduction";
    if (text.includes("créneau") || text.includes("creneau") || text.includes("chauffe-eau")) {
        return "creneauIdeal";
    }
    if (text.includes("pic de production") || /\bpic\b/.test(text)) return "picProduction";
    if (text.includes("chaleur") || text.includes("°c")) return "forteChaleur";
    if (text.includes("ensoleill") || text.includes("matin")) return "resumeMatin";
    return "general";
}

function formatAlertTime(createdAt: string, day: string, todayStr: string, yesterdayStr: string) {
    const d = new Date(createdAt);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const time = `${hh}:${mm}`;
    if (todayStr && day === todayStr) return `Aujourd'hui ${time}`;
    if (yesterdayStr && day === yesterdayStr) return `Hier ${time}`;
    const date = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
    return `${date} · ${time}`;
}

export default function AlertesPage() {
    const { forecast, loadingForecast } = useDashboard();
    const [filter, setFilter] = useState<"all" | AlertLevel>("all");
    const [prefs, setPrefs] = useState<Record<PrefKey, boolean>>(DEFAULT_PREFS);
    const [dbAlerts, setDbAlerts] = useState<DbAlert[]>([]);
    const [loadingDb, setLoadingDb] = useState(true);
    const [hydrated, setHydrated] = useState(false);
    const [todayStr, setTodayStr] = useState("");
    const [yesterdayStr, setYesterdayStr] = useState("");

    // Préférences locales
    useEffect(() => {
        try {
            const savedPrefs = localStorage.getItem("solarops_alert_prefs");
            if (savedPrefs) setPrefs((prev) => ({ ...prev, ...JSON.parse(savedPrefs) }));
        } catch {
            // ignore
        } finally {
            setHydrated(true);
        }
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem("solarops_alert_prefs", JSON.stringify(prefs));
        } catch {
            // ignore
        }
    }, [prefs, hydrated]);

    // Dates "aujourd'hui / hier" côté client uniquement
    useEffect(() => {
        const now = new Date();
        const fmt = (d: Date) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            return `${y}-${m}-${day}`;
        };
        setTodayStr(fmt(now));
        const yest = new Date(now);
        yest.setDate(yest.getDate() - 1);
        setYesterdayStr(fmt(yest));
    }, []);

    const fetchAlerts = useCallback(async () => {
        try {
            const res = await fetch("/api/alerts", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                setDbAlerts(data.alerts ?? []);
            }
        } catch {
            // ignore
        } finally {
            setLoadingDb(false);
        }
    }, []);

    useEffect(() => {
        fetchAlerts();
    }, [fetchAlerts]);

    // Recharger quand le forecast est régénéré (nouvelles alertes persistées)
    useEffect(() => {
        if (forecast?.generatedAt) {
            fetchAlerts();
        }
    }, [forecast?.generatedAt, fetchAlerts]);

    const togglePref = (key: PrefKey) => {
        setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const enableAllPrefs = () => {
        setPrefs({
            baisseProduction: true,
            creneauIdeal: true,
            forteChaleur: true,
            picProduction: true,
            resumeMatin: true,
        });
    };

    const disableAllPrefs = () => {
        setPrefs({
            baisseProduction: false,
            creneauIdeal: false,
            forteChaleur: false,
            picProduction: false,
            resumeMatin: false,
        });
    };

    const markRead = async (id: string) => {
        setDbAlerts((prev) =>
            prev.map((a) => (a.id === id ? { ...a, readAt: new Date().toISOString() } : a))
        );
        try {
            await fetch("/api/alerts", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
        } catch {
            // ignore
        }
    };

    const markAllRead = async () => {
        const now = new Date().toISOString();
        setDbAlerts((prev) => prev.map((a) => ({ ...a, readAt: a.readAt ?? now })));
        try {
            await fetch("/api/alerts", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ all: true }),
            });
        } catch {
            // ignore
        }
    };

    const allAlerts: DisplayAlert[] = useMemo(() => {
        return dbAlerts.map((a) => ({
            id: a.id,
            level: (a.level as AlertLevel) ?? "info",
            title: a.title,
            message: a.message,
            time: formatAlertTime(a.createdAt, a.day, todayStr, yesterdayStr),
            source: todayStr && a.day === todayStr ? "IA" : "Historique",
            prefKey: getPrefKey(a.title, a.message),
            read: !!a.readAt,
        }));
    }, [dbAlerts, todayStr, yesterdayStr]);

    const activeAlerts = useMemo(() => {
        return allAlerts.filter(
            (a) => a.prefKey === "general" || prefs[a.prefKey as PrefKey]
        );
    }, [allAlerts, prefs]);

    if (loadingDb || (loadingForecast && dbAlerts.length === 0)) {
        return <LoadingState label="Chargement des alertes..." />;
    }

    const hiddenCount = allAlerts.length - activeAlerts.length;

    const counts = {
        all: activeAlerts.length,
        warning: activeAlerts.filter((a) => a.level === "warning").length,
        info: activeAlerts.filter((a) => a.level === "info").length,
        success: activeAlerts.filter((a) => a.level === "success").length,
    };

    const unreadCount = activeAlerts.filter((a) => !a.read).length;

    const filteredAlerts = activeAlerts.filter(
        (a) => filter === "all" || a.level === filter
    );

    const filters: { key: "all" | AlertLevel; label: string; count: number }[] = [
        { key: "all", label: "Toutes", count: counts.all },
        { key: "warning", label: "Avertissements", count: counts.warning },
        { key: "info", label: "Informations", count: counts.info },
        { key: "success", label: "Positif", count: counts.success },
    ];

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Alertes"
                subtitle="Suivez les recommandations de l'IA et choisissez les notifications à recevoir."
                actions={
                    <button
                        onClick={markAllRead}
                        disabled={unreadCount === 0}
                        className={btnSecondary}
                    >
                        <CheckCheck size={16} />
                        {unreadCount === 0 ? "Tout est lu" : `Tout marquer comme lu (${unreadCount})`}
                    </button>
                }
            />

            <div className="mx-auto max-w-[1400px] space-y-6 px-6 py-6 lg:px-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-2">
                        {filters.map((f) => (
                            <button
                                key={f.key}
                                onClick={() => setFilter(f.key)}
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${filter === f.key
                                        ? "bg-[#0F172A] text-white shadow-sm"
                                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                    }`}
                            >
                                {f.label}
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${filter === f.key
                                            ? "bg-white/15 text-white"
                                            : "bg-slate-100 text-slate-600"
                                        }`}
                                >
                                    {f.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {unreadCount > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600">
                            <span className="h-2 w-2 rounded-full bg-orange-500" />
                            {unreadCount} alerte{unreadCount > 1 ? "s" : ""} non lue{unreadCount > 1 ? "s" : ""}
                        </span>
                    )}
                </div>

                {hiddenCount > 0 && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-orange-200 bg-orange-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3 text-sm text-orange-900">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
                                <EyeOff size={18} />
                            </span>
                            <p>
                                <strong>{hiddenCount} alerte{hiddenCount > 1 ? "s" : ""}</strong> masquée{hiddenCount > 1 ? "s" : ""} car
                                certain{hiddenCount > 1 ? "es" : "e"} catégorie{hiddenCount > 1 ? "s" : ""} de notification
                                {hiddenCount > 1 ? " sont désactivées" : " est désactivée"} ci-dessous.
                            </p>
                        </div>
                        <button
                            onClick={enableAllPrefs}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-orange-300 bg-white px-3.5 py-2 text-xs font-bold text-orange-700 transition hover:bg-orange-100"
                        >
                            <RotateCcw size={14} /> Tout réactiver
                        </button>
                    </div>
                )}

                {filteredAlerts.length === 0 ? (
                    <EmptyState
                        icon={<Bell size={28} />}
                        title={
                            allAlerts.length === 0
                                ? "Aucune alerte pour le moment"
                                : activeAlerts.length === 0
                                    ? "Toutes les alertes sont désactivées"
                                    : "Aucune alerte dans cette catégorie"
                        }
                        description={
                            allAlerts.length === 0
                                ? "Les alertes sont générées automatiquement à partir de votre prévision météo. Revenez plus tard ou actualisez la vue d'ensemble."
                                : activeAlerts.length === 0
                                    ? "Activez au moins une catégorie dans « Alertes à recevoir » pour voir les notifications."
                                    : "Essayez un autre filtre ou réactivez certaines alertes ci-dessous."
                        }
                        action={
                            activeAlerts.length === 0 && allAlerts.length > 0 ? (
                                <button onClick={enableAllPrefs} className={btnPrimary}>
                                    <RotateCcw size={16} /> Tout réactiver
                                </button>
                            ) : undefined
                        }
                    />
                ) : (
                    <Card className="divide-y divide-slate-100 overflow-hidden">
                        {filteredAlerts.map((a) => {
                            const isRead = a.read;

                            const config =
                                a.level === "warning"
                                    ? {
                                        badge: "orange" as const,
                                        label: "Avertissement",
                                        icon: AlertTriangle,
                                        bar: "bg-orange-500",
                                        iconBox: "bg-orange-50 text-orange-600",
                                    }
                                    : a.level === "success"
                                        ? {
                                            badge: "success" as const,
                                            label: "Positif",
                                            icon: CheckCircle2,
                                            bar: "bg-emerald-500",
                                            iconBox: "bg-emerald-50 text-emerald-600",
                                        }
                                        : {
                                            badge: "neutral" as const,
                                            label: "Information",
                                            icon: Lightbulb,
                                            bar: "bg-slate-500",
                                            iconBox: "bg-slate-100 text-slate-700",
                                        };

                            const Icon = config.icon;

                            return (
                                <div
                                    key={a.id}
                                    className={`relative flex flex-col gap-3 p-5 pl-6 transition sm:flex-row sm:items-center sm:justify-between ${isRead ? "bg-white" : "bg-orange-50/20"
                                        }`}
                                >
                                    <span
                                        className={`absolute inset-y-0 left-0 w-1.5 ${config.bar} ${isRead ? "opacity-60" : ""
                                            }`}
                                    />

                                    <div className="flex flex-1 items-start gap-4">
                                        <span
                                            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.iconBox}`}
                                        >
                                            <Icon size={19} />
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {!isRead && (
                                                    <span
                                                        title="Non lue"
                                                        className="h-2 w-2 rounded-full bg-orange-500"
                                                    />
                                                )}
                                                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                                                    {a.title}
                                                </h3>
                                                <Badge variant={config.badge}>{config.label}</Badge>
                                                {a.source === "IA" && <Badge variant="orange">IA</Badge>}
                                            </div>
                                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                                {a.message}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center justify-between gap-3 pl-14 sm:flex-col sm:items-end sm:pl-0">
                                        <span className="whitespace-nowrap text-xs text-slate-400">
                                            {a.time}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => markRead(a.id)}
                                            disabled={isRead}
                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${isRead
                                                    ? "border-slate-200 bg-slate-50 text-slate-400"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                                                }`}
                                        >
                                            <Check size={13} />
                                            {isRead ? "Lue" : "Marquer lue"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </Card>
                )}

                <Card className="p-6">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="flex items-center gap-2 font-bold text-slate-900">
                                <Settings2 size={18} className="text-orange-500" />
                                Alertes à recevoir
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Désactiver une catégorie masque immédiatement les alertes correspondantes.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={enableAllPrefs}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Tout activer
                            </button>
                            <button
                                onClick={disableAllPrefs}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Tout désactiver
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                        {PREF_ITEMS.map((p) => {
                            const enabled = prefs[p.key];
                            const Icon = p.icon;
                            const categoryCount = allAlerts.filter(
                                (a) => a.prefKey === p.key
                            ).length;

                            return (
                                <div
                                    key={p.key}
                                    className={`flex flex-col justify-between rounded-xl border p-4 transition ${enabled
                                            ? "border-orange-200 bg-orange-50/50"
                                            : "border-slate-200/80 bg-slate-50/70 opacity-80"
                                        }`}
                                >
                                    <div className="mb-3 flex items-start justify-between gap-2">
                                        <span
                                            className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm ${enabled ? "text-orange-600" : "text-slate-400"
                                                }`}
                                        >
                                            <Icon size={16} />
                                        </span>

                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={enabled}
                                            aria-label={p.title}
                                            onClick={() => togglePref(p.key)}
                                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${enabled ? "bg-orange-500" : "bg-slate-300"
                                                }`}
                                        >
                                            <span
                                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"
                                                    }`}
                                            />
                                        </button>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-bold text-slate-800">{p.title}</p>
                                            <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-bold text-slate-500 shadow-sm">
                                                {categoryCount}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-slate-500">{p.desc}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            </div>
        </div>
    );
}