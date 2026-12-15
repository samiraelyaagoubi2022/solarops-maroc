"use client";
import { useState, useMemo } from "react";
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ReferenceLine
} from "recharts";
import { Wallet, Calculator, Info, Leaf, TrendingUp, PiggyBank } from "lucide-react";
import { useDashboard } from "../DashboardContext";
import { fmt } from "@/lib/format";
import { ANNUAL_YIELD_KWH_PER_KWC, CO2_KG_PER_KWH } from "@/lib/constants";
import { getMonthlyProjection } from "@/lib/forecast";
import {
    Card, PageHeader, StatCard, Badge, LoadingState, inputClass
} from "@/components/DashboardUI";

export default function EconomiesPage() {
    const { me, forecast, loadingForecast } = useDashboard();

    const [simCapacity, setSimCapacity] = useState(me?.plant?.capacityKwc || 3);
    const [simPrice, setSimPrice] = useState(me?.plant?.priceKwh || 1.2);

    const currentCapacity = me?.plant?.capacityKwc || 3;
    const currentPrice = me?.plant?.priceKwh || 1.2;
    const installCost = me?.plant?.installCost || 36000;

    const annualYield = currentCapacity * ANNUAL_YIELD_KWH_PER_KWC;
    const annualSavings = annualYield * currentPrice;
    const paybackYears = annualSavings > 0 ? installCost / annualSavings : 0;

    const simAnnualYield = simCapacity * ANNUAL_YIELD_KWH_PER_KWC;
    const simAnnualSavings = simAnnualYield * simPrice;
    const simPaybackYears = simAnnualSavings > 0 ? installCost / simAnnualSavings : 0;

    const monthlyData = me
        ? getMonthlyProjection(me.plant, forecast?.days[0]?.energyKwh || 0)
        : [];

    const paybackData = useMemo(() => {
        const data = [];
        const step = Math.max(1, Math.ceil(paybackYears / 5));
        for (let year = 0; year <= Math.ceil(paybackYears) + 2; year += step) {
            data.push({
                year: `An ${year}`,
                balance: year * annualSavings - installCost,
            });
        }
        return data;
    }, [paybackYears, annualSavings, installCost]);

    if (loadingForecast || !forecast || !me) {
        return <LoadingState label="Chargement des données d'économies..." />;
    }

    const todaySavings = forecast.days[0]?.savingsMad ?? 0;
    const todayEnergy = forecast.days[0]?.energyKwh ?? 0;
    const currentMonthIdx = Math.min(11, new Date().getMonth());
    const currentMonthData = monthlyData[currentMonthIdx] ?? monthlyData[11] ?? { savings: 0, energy: 0 };

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Économies"
                subtitle="Gains de votre centrale, retour sur investissement et simulateur."
            />

            <div className="mx-auto max-w-[1600px] space-y-6 px-6 py-6 lg:px-8">
                {/* 4 cartes stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Aujourd'hui"
                        value={fmt(todaySavings, 1)}
                        unit="MAD"
                        hint={`${fmt(todayEnergy, 1)} kWh produits`}
                        icon={<Wallet size={18} />}
                        tone="orange"
                    />
                    <StatCard
                        label="Mois en cours (estimation)"
                        value={fmt(currentMonthData.savings || 0, 0)}
                        unit="MAD"
                        hint={`${fmt(currentMonthData.energy || 0, 0)} kWh sur le mois`}
                        icon={<TrendingUp size={18} />}
                    />
                    <StatCard
                        label="Année (estimation)"
                        value={fmt(annualSavings, 0)}
                        unit="MAD"
                        hint={`${fmt(annualYield, 0)} kWh · ${ANNUAL_YIELD_KWH_PER_KWC} kWh/kWc`}
                        icon={<Info size={16} />}
                    />
                    <StatCard
                        label="CO₂ évité par an"
                        value={fmt((annualYield * CO2_KG_PER_KWH) / 1000, 2)}
                        unit="t"
                        hint={`${CO2_KG_PER_KWH} kg de CO₂ par kWh`}
                        icon={<Leaf size={18} />}
                        tone="success"
                    />
                </div>

                {/* Graphique mensuel + Simulateur : même hauteur */}
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
                    <Card className="flex flex-col p-6 lg:col-span-2">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="font-bold text-slate-900">Économies mensuelles</h2>
                                <p className="text-xs text-slate-500">
                                    MAD · estimation basée sur la production d'aujourd'hui
                                </p>
                            </div>
                            <Badge variant="orange">
                                <PiggyBank size={12} /> {fmt(annualSavings, 0)} MAD / an
                            </Badge>
                        </div>

                        <div className="min-h-[300px] w-full flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: "#F1F5F9" }}
                                        contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                        formatter={(value: any) => [`${fmt(value, 0)} MAD`, "Économies"]}
                                    />
                                    <Bar
                                        dataKey="savings"
                                        radius={[6, 6, 0, 0]}
                                        shape={(props: any) => (
                                            <rect
                                                x={props.x}
                                                y={props.y}
                                                width={props.width}
                                                height={props.height}
                                                fill={props.payload.isCurrent ? "#0F172A" : "#F97316"}
                                                rx={6}
                                            />
                                        )}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card className="flex h-full flex-col p-6">
                        <div className="mb-1 flex items-center gap-2">
                            <Calculator size={20} className="text-orange-500" />
                            <h2 className="font-bold text-slate-900">Simulateur</h2>
                        </div>
                        <p className="mb-6 text-sm text-slate-500">Comparez avec un autre scénario</p>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Puissance installée
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={simCapacity}
                                        onChange={(e) => setSimCapacity(Number(e.target.value))}
                                        className={`${inputClass} pr-14`}
                                    />
                                    <span className="absolute right-3.5 top-2.5 text-sm text-slate-400">kWc</span>
                                </div>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Prix du kWh
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={simPrice}
                                        onChange={(e) => setSimPrice(Number(e.target.value))}
                                        className={`${inputClass} pr-14`}
                                    />
                                    <span className="absolute right-3.5 top-2.5 text-sm text-slate-400">MAD</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto border-t border-slate-100 pt-4">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-xs text-slate-500">
                                        <th className="pb-2 text-left font-medium">Scénario simulé</th>
                                        <th className="pb-2 text-right font-medium">Valeur</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <tr>
                                        <td className="py-2.5 text-slate-500">Puissance</td>
                                        <td className="py-2.5 text-right font-semibold text-slate-900">{simCapacity} kWc</td>
                                    </tr>
                                    <tr>
                                        <td className="py-2.5 text-slate-500">Économies / an</td>
                                        <td className="py-2.5 text-right font-semibold text-orange-600">
                                            {fmt(simAnnualSavings, 0)} MAD
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="py-2.5 text-slate-500">Amortissement</td>
                                        <td className="py-2.5 text-right font-semibold text-slate-900">
                                            {fmt(simPaybackYears, 1)} ans
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Retour sur investissement */}
                <Card className="p-6">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-bold text-slate-900">Retour sur investissement</h2>
                            <p className="text-xs text-slate-500">
                                Investissement de {fmt(installCost, 0)} MAD · gains cumulés
                            </p>
                        </div>
                        <Badge variant="success">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Amorti en {fmt(paybackYears, 1)} ans
                        </Badge>
                    </div>

                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={paybackData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                <YAxis
                                    tick={{ fontSize: 12, fill: "#94A3B8" }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(val) => `${val / 1000}k`}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                    formatter={(value: any) => [`${fmt(value, 0)} MAD`, "Économies"]}
                                />
                                <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="4 4" />
                                <Line
                                    type="linear"
                                    dataKey="balance"
                                    stroke="#F97316"
                                    strokeWidth={2.5}
                                    dot={{ r: 3, fill: "#0F172A" }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}