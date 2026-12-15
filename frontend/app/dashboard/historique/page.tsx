"use client";
import { useState, useEffect } from "react";
import { useDashboard } from "../DashboardContext";
import {
    TrendingUp, CheckCircle2, AlertTriangle
} from "lucide-react";
import { fmt } from "@/lib/format";
import {
    ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend
} from "recharts";
import {
    Card, PageHeader, StatCard, Badge, LoadingState, EmptyState
} from "@/components/DashboardUI";

type HistoryRow = { day: string; predictedKwh: number; actualKwh: number | null; errorPct: number | null };

export default function HistoriquePage() {
    const { loadingForecast } = useDashboard();
    const [period, setPeriod] = useState("14j");
    const [historyData, setHistoryData] = useState<HistoryRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ meanAbsErrorPct: 0, compared: 0 });

    useEffect(() => {
        setLoading(true);
        fetch("/api/history")
            .then((res) => res.json())
            .then((data) => {
                if (data.rows) {
                    const sorted = [...data.rows].reverse();
                    setHistoryData(sorted);
                    setStats({
                        meanAbsErrorPct: data.meanAbsErrorPct || 0,
                        compared: data.compared || 0,
                    });
                }
            })
            .finally(() => setLoading(false));
    }, []);

    if (loadingForecast || loading) {
        return <LoadingState label="Chargement de l'historique..." />;
    }

    const days = period === "7j" ? 7 : period === "14j" ? 14 : 30;
    const filteredData = historyData.slice(0, days);

    const chartData = filteredData
        .map((row) => ({
            date: new Date(row.day).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
            predicted: Number(row.predictedKwh.toFixed(1)),
            actual: row.actualKwh !== null ? Number(row.actualKwh.toFixed(1)) : null,
        }))
        .reverse();

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Historique"
                subtitle="Comparez les prévisions passées avec la production réelle."
                actions={
                    <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                        {[
                            { key: "7j", label: "7 jours" },
                            { key: "14j", label: "14 jours" },
                            { key: "30j", label: "30 jours" },
                        ].map((p) => (
                            <button
                                key={p.key}
                                onClick={() => setPeriod(p.key)}
                                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${period === p.key
                                    ? "bg-[#0F172A] text-white shadow-sm"
                                    : "text-slate-500 hover:text-slate-900"
                                    }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                }
            />

            <div className="mx-auto max-w-[1600px] space-y-6 px-6 py-6 lg:px-8">
                {chartData.length === 0 ? (
                    <EmptyState
                        title="L'historique se construit jour après jour."
                        description="Chaque fois que vous ouvrez la vue d'ensemble, la prévision du jour est enregistrée. Revenez demain pour la comparer à ce qui s'est réellement passé."
                    />
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <StatCard
                                label="Précision du modèle"
                                value={fmt(100 - stats.meanAbsErrorPct, 1)}
                                unit="%"
                                icon={<TrendingUp size={18} />}
                                tone="success"
                                footer={
                                    <p className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                                        <TrendingUp size={12} /> Basé sur l'historique réel
                                    </p>
                                }
                            />
                            <StatCard
                                label="Erreur moyenne (MAE)"
                                value={fmt(stats.meanAbsErrorPct, 1)}
                                unit="%"
                                hint={`sur ${stats.compared} jours comparés`}
                                tone="orange"
                            />
                            <StatCard
                                label="Jours analysés"
                                value={stats.compared}
                                unit="jours"
                                hint="Données validées par Open-Meteo"
                            />
                        </div>

                        <Card className="p-6">
                            <div className="mb-6">
                                <h2 className="font-bold text-slate-900">Prévu vs Réel</h2>
                                <p className="text-xs text-slate-500">Production journalière en kWh</p>
                            </div>
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                            formatter={(value: any, name: any) => [`${fmt(value, 1)} kWh`, name]}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                                        <Bar name="Production réelle" dataKey="actual" fill="#CBD5E1" radius={[4, 4, 0, 0]} barSize={20} />
                                        <Line
                                            name="Prévision IA"
                                            type="monotone"
                                            dataKey="predicted"
                                            stroke="#F97316"
                                            strokeWidth={2.5}
                                            dot={{ r: 3, fill: "#F97316" }}
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>

                        <Card className="overflow-hidden">
                            <div className="border-b border-slate-200/80 p-5">
                                <h2 className="font-bold text-slate-900">Détail jour par jour</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#0F172A] text-xs uppercase tracking-wide text-slate-200">
                                        <tr>
                                            <th className="px-5 py-3.5">Date</th>
                                            <th className="px-5 py-3.5 text-right">Prévision (kWh)</th>
                                            <th className="px-5 py-3.5 text-right">Réel (kWh)</th>
                                            <th className="px-5 py-3.5 text-right">Écart</th>
                                            <th className="px-5 py-3.5 text-center">Statut</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredData.map((row, i) => {
                                            const errorPct = row.errorPct || 0;
                                            const isAccurate = Math.abs(errorPct) < 5;
                                            const isWarning = Math.abs(errorPct) >= 5 && Math.abs(errorPct) < 10;
                                            return (
                                                <tr key={i} className="border-t border-slate-100 transition hover:bg-slate-50/70">
                                                    <td className="px-5 py-4 font-medium text-slate-900">
                                                        {new Date(row.day).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                                                    </td>
                                                    <td className="px-5 py-4 text-right text-slate-600">{fmt(row.predictedKwh, 1)}</td>
                                                    <td className="px-5 py-4 text-right text-slate-600">
                                                        {row.actualKwh !== null ? fmt(row.actualKwh, 1) : "—"}
                                                    </td>
                                                    <td className={`px-5 py-4 text-right font-semibold ${errorPct > 0 ? "text-orange-600" : "text-slate-600"}`}>
                                                        {row.actualKwh !== null ? `${errorPct > 0 ? "+" : ""}${fmt(errorPct, 1)} %` : "—"}
                                                    </td>
                                                    <td className="px-5 py-4 text-center">
                                                        {row.actualKwh === null ? (
                                                            <span className="text-xs italic text-slate-400">En attente</span>
                                                        ) : isAccurate ? (
                                                            <Badge variant="success">
                                                                <CheckCircle2 size={12} /> Fiable
                                                            </Badge>
                                                        ) : isWarning ? (
                                                            <Badge variant="orange">
                                                                <AlertTriangle size={12} /> À surveiller
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="danger">
                                                                <AlertTriangle size={12} /> Écart élevé
                                                            </Badge>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}