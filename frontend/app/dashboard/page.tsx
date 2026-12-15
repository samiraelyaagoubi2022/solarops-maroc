"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Area, AreaChart, CartesianGrid, ReferenceArea,
    ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
    Sun, Cloud, CloudSun, AlertTriangle, Info,
    ArrowDownRight, Zap, Wallet, RotateCw, Settings, ArrowRight, TrendingUp
} from "lucide-react";
import { useDashboard } from "./DashboardContext";
import { fmt, timeLabel } from "@/lib/format";
import { ConfigToast } from "@/components/Toast";
import {
    Card, PageHeader, StatCard as UIStatCard, Badge, LoadingState,
    btnSecondary, btnPrimary
} from "@/components/DashboardUI";

function ChartTooltip({ active, payload }: { active?: boolean; payload?: any[] }) {
    if (!active || !payload?.length) return null;
    const p = payload[0].payload;
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-xl">
            <p className="mb-1 font-bold text-slate-900">{String(p.hour).padStart(2, "0")}:00</p>
            <p className="font-semibold text-orange-600">{fmt(p.kw, 2)} kW</p>
            <p className="mt-1 text-xs text-slate-500">
                Fourchette : {fmt(p.low, 2)} – {fmt(p.high, 2)} kW
            </p>
        </div>
    );
}

function WeatherIcon({ cloudPercent, size = 20 }: { cloudPercent: number; size?: number }) {
    if (cloudPercent < 20) return <Sun size={size} className="text-orange-500" />;
    if (cloudPercent < 60) return <CloudSun size={size} className="text-amber-500" />;
    return <Cloud size={size} className="text-slate-400" />;
}

export default function OverviewPage() {
    const { me, forecast, loadingMe, loadingForecast, forecastError, refreshForecast } = useDashboard();
    const [selected, setSelected] = useState(0);

    if (loadingMe || (loadingForecast && !forecast)) {
        return <LoadingState label="Chargement de votre prévision solaire..." />;
    }

    if (forecastError || !forecast || !me) {
        return (
            <div className="min-h-full bg-[#F8FAFC] p-8">
                <Card className="mx-auto max-w-xl border-red-200 bg-red-50 p-6">
                    <h3 className="mb-2 flex items-center gap-2 font-bold text-red-700">
                        <AlertTriangle size={20} /> Erreur de prévision
                    </h3>
                    <p className="mb-4 text-sm text-red-600">{forecastError ?? "Données indisponibles."}</p>
                    <button onClick={refreshForecast} className={btnPrimary}>
                        <RotateCw size={16} /> Réessayer
                    </button>
                </Card>
            </div>
        );
    }

    const { plant, user } = me;
    const day = forecast.days[Math.min(selected, forecast.days.length - 1)];
    const isDefaultConfig =
        plant.name === "Ma centrale" && plant.capacityKwc === 3 && plant.city === "Tanger";

    const chartData = day.hours.map((h) => ({
        hour: h.hour,
        kw: Number(h.kw.toFixed(3)),
        low: Number(h.low.toFixed(3)),
        high: Number(h.high.toFixed(3)),
        band: [Number(h.low.toFixed(3)), Number(h.high.toFixed(3))],
        cloud: h.cloud,
    }));

    const peakHour = day.hours.reduce(
        (best, h) => (h.kw > best.kw ? h : best),
        day.hours[0] ?? { hour: 12, kw: 0, cloud: 0 }
    );
    const peakKw = peakHour?.kw ?? 0;

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Vue d'ensemble"
                subtitle={`Prévision de ${plant.name} · ${plant.city} · Mise à jour à ${timeLabel(forecast.generatedAt)}`}
                actions={
                    <>
                        <button onClick={refreshForecast} disabled={loadingForecast} className={btnSecondary}>
                            <RotateCw size={16} className={loadingForecast ? "animate-spin" : ""} />
                            {loadingForecast ? "Actualisation..." : "Actualiser"}
                        </button>
                        <Link href="/dashboard/configuration" className={btnPrimary}>
                            <Settings size={16} /> Configuration
                        </Link>
                    </>
                }
            />

            {isDefaultConfig && <ConfigToast />}

            <div className="mx-auto max-w-[1600px] space-y-6 px-6 py-6 lg:px-8">
                {/* Sélecteur de jours */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {forecast.days.map((d, i) => {
                        const active = i === selected;
                        return (
                            <button
                                key={d.date}
                                onClick={() => setSelected(i)}
                                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${active
                                        ? "border-orange-500 bg-orange-50/60 shadow-sm ring-1 ring-orange-500"
                                        : "border-slate-200/80 bg-white hover:border-orange-200 hover:bg-slate-50"
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                                        <WeatherIcon cloudPercent={d.avgCloud} size={22} />
                                    </span>
                                    <div>
                                        <p className={`text-sm font-bold ${active ? "text-slate-900" : "text-slate-700"}`}>
                                            {d.label}
                                        </p>
                                        <p className="text-xs text-slate-500">{d.shortLabel}</p>
                                    </div>
                                </div>
                                <span className="text-right font-bold text-slate-900">
                                    {fmt(d.energyKwh, 1)}
                                    <span className="ml-1 text-xs font-normal text-slate-500">kWh</span>
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* 4 Cartes stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <UIStatCard
                        label="Énergie prévue"
                        value={fmt(day.energyKwh, 1)}
                        unit="kWh"
                        hint={`${day.label} · ${fmt(day.savingsMad ?? day.energyKwh * plant.priceKwh, 0)} MAD`}
                        icon={<Zap size={18} />}
                        tone="orange"
                    />
                    <UIStatCard
                        label="Puissance de pointe"
                        value={fmt(peakKw, 2)}
                        unit="kW"
                        hint={`Vers ${String(peakHour?.hour ?? 12).padStart(2, "0")}:00`}
                        icon={<TrendingUp size={18} />}
                    />
                    <UIStatCard
                        label="Économies estimées"
                        value={fmt(day.savingsMad ?? day.energyKwh * plant.priceKwh, 1)}
                        unit="MAD"
                        hint={`${fmt(plant.priceKwh, 2)} MAD / kWh`}
                        icon={<Wallet size={18} />}
                    />
                    <UIStatCard
                        label="Couverture nuageuse"
                        value={fmt(day.avgCloud ?? 0, 0)}
                        unit="%"
                        hint={day.avgCloud < 30 ? "Très ensoleillé" : day.avgCloud < 70 ? "Partiellement nuageux" : "Couvert"}
                        icon={<CloudSun size={18} />}
                        tone="dark"
                    />
                </div>

                {/* Graphique horaire + Résumé */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <Card className="p-6 xl:col-span-2">
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="font-bold text-slate-900">Production horaire</h2>
                                <p className="text-xs text-slate-500">
                                    {day.label} · kW produits heure par heure avec intervalle de confiance
                                </p>
                            </div>
                            <Badge variant="orange">
                                <Sun size={12} /> {fmt(day.energyKwh, 1)} kWh au total
                            </Badge>
                        </div>

                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorKw" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#F97316" stopOpacity={0.35} />
                                            <stop offset="95%" stopColor="#F97316" stopOpacity={0.02} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis
                                        dataKey="hour"
                                        tickFormatter={(h) => `${String(h).padStart(2, "0")}h`}
                                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                                        axisLine={false}
                                        tickLine={false}
                                        unit=" kW"
                                    />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="band"
                                        stroke="none"
                                        fill="#F97316"
                                        fillOpacity={0.12}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="kw"
                                        stroke="#F97316"
                                        strokeWidth={2.5}
                                        fill="url(#colorKw)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <div className="space-y-6">
                        {/* Météo du jour */}
                        <Card className="p-6">
                            <h2 className="mb-4 font-bold text-slate-900">Conditions météo</h2>
                            <div className="flex items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
                                    <WeatherIcon cloudPercent={day.avgCloud} size={28} />
                                </span>
                                <div>
                                    <p className="font-bold text-slate-900">
                                        {day.avgCloud < 20
                                            ? "Ciel dégagé"
                                            : day.avgCloud < 60
                                                ? "Éclaircies"
                                                : "Nuageux"}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Nuages moyens : {fmt(day.avgCloud, 0)} %
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-xl border border-slate-200/80 p-3">
                                    <p className="text-xs text-slate-500">Meilleure heure</p>
                                    <p className="font-bold text-slate-900">
                                        {String(peakHour?.hour ?? 12).padStart(2, "0")}:00
                                    </p>
                                </div>
                                <div className="rounded-xl border border-slate-200/80 p-3">
                                    <p className="text-xs text-slate-500">Puissance max</p>
                                    <p className="font-bold text-orange-600">{fmt(peakKw, 2)} kW</p>
                                </div>
                            </div>
                        </Card>

                        {/* Alertes & conseils */}
                        <Card className="p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="font-bold text-slate-900">Alertes & conseils</h2>
                                <Link href="/dashboard/alertes" className="text-xs font-bold text-orange-600 hover:underline">
                                    Tout voir
                                </Link>
                            </div>
                            {forecast.alerts.length === 0 ? (
                                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                                    Aucune alerte particulière pour aujourd'hui.
                                </p>
                            ) : (
                                <ul className="space-y-3">
                                    {forecast.alerts.slice(0, 3).map((a, i) => (
                                        <li key={i} className="rounded-xl border border-orange-200 bg-orange-50/70 p-3">
                                            <p className="text-sm font-bold text-orange-800">{a.title}</p>
                                            <p className="mt-1 text-xs leading-relaxed text-orange-700">{a.message}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </div>
                </div>

                {/* Accès rapides */}
                <Card className="p-6">
                    <h2 className="mb-4 font-bold text-slate-900">Aller plus loin</h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            { href: "/dashboard/economies", label: "Économies & amortissement", desc: "Simulez vos gains en MAD" },
                            { href: "/dashboard/planificateur", label: "Planificateur", desc: "Placez vos appareils au bon moment" },
                            { href: "/dashboard/entretien", label: "Entretien", desc: "Suivez la poussière et le rendement" },
                            { href: "/dashboard/comparateur", label: "Comparateur", desc: "Comparez deux villes du Maroc" },
                        ].map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="group rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-orange-200 hover:bg-orange-50"
                            >
                                <p className="flex items-center justify-between text-sm font-bold text-slate-800 group-hover:text-orange-700">
                                    {item.label}
                                    <ArrowRight size={15} className="text-orange-500" />
                                </p>
                                <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
                            </Link>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
}