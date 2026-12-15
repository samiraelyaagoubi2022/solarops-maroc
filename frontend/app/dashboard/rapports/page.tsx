"use client";
import { useState, useEffect } from "react";
import { useDashboard } from "../DashboardContext";
import {
    FileText, Download, FileSpreadsheet, Calendar, Info, Loader2, AlertCircle
} from "lucide-react";
import { fmt } from "@/lib/format";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import {
    Card, PageHeader, StatCard, Badge, LoadingState, EmptyState,
    btnPrimary, btnDark, btnSecondary, inputClass
} from "@/components/DashboardUI";

type ReportData = {
    dailyData: { day: string; predictedKwh: number; actualKwh: number | null }[];
    totalEnergy: number;
    totalSavings: number;
    bestDay: { day: string; predictedKwh: number } | null;
    meanAbsError: number;
    comparedDays: number;
};

export default function RapportsPage() {
    const { me, loadingForecast } = useDashboard();
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState("");

    useEffect(() => {
        if (!selectedMonth) {
            const d = new Date();
            setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
            return;
        }

        setLoading(true);
        fetch(`/api/reports?month=${selectedMonth}`)
            .then((res) => res.json())
            .then((data) => {
                if (data.dailyData) setReportData(data);
                else setReportData(null);
            })
            .finally(() => setLoading(false));
    }, [selectedMonth]);

    const downloadCSV = () => {
        if (!reportData || !me) return;
        const headers = ["Date", "Ville", "Prévision (kWh)", "Réel (kWh)", "Écart (kWh)"];
        const rows = reportData.dailyData.map((d) => [
            d.day,
            me.plant.city,
            d.predictedKwh.toFixed(2),
            d.actualKwh ? d.actualKwh.toFixed(2) : "—",
            d.actualKwh ? (d.predictedKwh - d.actualKwh).toFixed(2) : "—",
        ]);
        const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `rapport_solarops_${selectedMonth}.csv`);
        link.click();
    };

    const downloadPDF = () => {
        if (!reportData || !me) return;
        const content = `
========================================
RAPPORT SOLAROPS MAROC
========================================
Période : ${selectedMonth}
Centrale : ${me.plant.name} · ${me.plant.city}
Puissance : ${me.plant.capacityKwc} kWc

----------------------------------------
RÉSUMÉ
----------------------------------------
Énergie totale prévue : ${reportData.totalEnergy.toFixed(1)} kWh
Économies totales : ${reportData.totalSavings.toFixed(1)} MAD
Précision moyenne : ${(100 - reportData.meanAbsError * 100).toFixed(1)} %

----------------------------------------
DÉTAIL PAR JOUR
----------------------------------------
${reportData.dailyData.map((d) => `${d.day} : ${d.predictedKwh.toFixed(1)} kWh`).join("\n")}

========================================
Généré le ${new Date().toLocaleString("fr-FR")}
        `;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `rapport_solarops_${selectedMonth}.txt`);
        link.click();
    };

    if (loadingForecast || loading) {
        return <LoadingState label="Chargement du rapport..." />;
    }

    if (!reportData || reportData.dailyData.length === 0) {
        return (
            <div className="min-h-full bg-[#F8FAFC] pb-16">
                <PageHeader title="Rapports" subtitle="Bilan mensuel réel de votre centrale." />
                <div className="mx-auto max-w-2xl px-6 py-8">
                    <EmptyState
                        icon={<AlertCircle size={32} />}
                        title="Aucun rapport disponible"
                        description="L'historique se construit jour après jour. Revenez demain pour voir votre premier rapport."
                    />
                </div>
            </div>
        );
    }

    const chartData = reportData.dailyData.map((d) => ({
        day: new Date(d.day).getDate(),
        kwh: Number(d.predictedKwh.toFixed(1)),
    }));

    const accuracy = Math.max(0, 100 - reportData.meanAbsError * 100);

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Rapports"
                subtitle="Bilan mensuel réel de votre centrale."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <Calendar
                                size={15}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className={`${inputClass} w-auto pl-9`}
                            >
                                {Array.from({ length: 6 }, (_, i) => {
                                    const d = new Date();
                                    d.setMonth(d.getMonth() - i);
                                    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
                                    return (
                                        <option key={val} value={val}>
                                            {d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                        <button onClick={downloadCSV} className={btnSecondary}>
                            <FileSpreadsheet size={16} className="text-emerald-600" /> CSV
                        </button>
                        <button onClick={downloadPDF} className={btnDark}>
                            <Download size={16} /> Exporter
                        </button>
                    </div>
                }
            />

            <div className="mx-auto max-w-[1600px] space-y-6 px-6 py-6 lg:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Énergie produite"
                        value={fmt(reportData.totalEnergy, 0)}
                        unit="kWh"
                        hint={`sur ${reportData.dailyData.length} jours`}
                        tone="orange"
                    />
                    <StatCard
                        label="Économies"
                        value={fmt(reportData.totalSavings, 0)}
                        unit="MAD"
                        hint={`à ${fmt(me?.plant.priceKwh || 1.2, 2)} MAD/kWh`}
                    />
                    <StatCard
                        label="Meilleur jour"
                        value={reportData.bestDay ? fmt(reportData.bestDay.predictedKwh, 1) : "—"}
                        unit="kWh"
                        hint={
                            reportData.bestDay
                                ? `le ${new Date(reportData.bestDay.day).toLocaleDateString("fr-FR", {
                                    day: "2-digit",
                                    month: "short",
                                })}`
                                : "—"
                        }
                    />
                    <StatCard
                        label="Précision du modèle"
                        value={fmt(accuracy, 0)}
                        unit="%"
                        hint={`${reportData.comparedDays} jours comparés`}
                        icon={<Info size={14} />}
                        tone="success"
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="p-6 lg:col-span-2">
                        <div className="mb-6">
                            <h2 className="font-bold text-slate-900">Production quotidienne</h2>
                            <p className="text-xs text-slate-500">kWh prévus par jour</p>
                        </div>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: "#F1F5F9" }}
                                        contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                        formatter={(value: any) => [`${fmt(value, 1)} kWh`, "Production"]}
                                    />
                                    <Bar dataKey="kwh" fill="#F97316" radius={[5, 5, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card className="h-fit p-6">
                        <h2 className="mb-4 font-bold text-slate-900">Téléchargements</h2>
                        <div className="space-y-3">
                            <button
                                onClick={downloadPDF}
                                className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-orange-200 hover:bg-orange-50/50"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-orange-50 p-2.5">
                                        <FileText size={20} className="text-orange-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-bold text-slate-800">Rapport complet</p>
                                        <p className="text-xs text-slate-500">Format TXT</p>
                                    </div>
                                </div>
                                <Download size={18} className="text-slate-400 group-hover:text-orange-500" />
                            </button>

                            <button
                                onClick={downloadCSV}
                                className="group flex w-full items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-orange-200 hover:bg-orange-50/50"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-emerald-50 p-2.5">
                                        <FileSpreadsheet size={20} className="text-emerald-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-bold text-slate-800">Données brutes</p>
                                        <p className="text-xs text-slate-500">Format CSV (Excel)</p>
                                    </div>
                                </div>
                                <Download size={18} className="text-slate-400 group-hover:text-orange-500" />
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}