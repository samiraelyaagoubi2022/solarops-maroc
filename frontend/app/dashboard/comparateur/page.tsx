"use client";
import { useState, useEffect } from "react";
import { useDashboard } from "../DashboardContext";
import { ArrowLeftRight, MapPin, AlertTriangle } from "lucide-react";
import { fmt } from "@/lib/format";
import { CitySearch } from "@/components/CitySearch";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { Card, PageHeader, StatCard, LoadingState } from "@/components/DashboardUI";

type City = { name: string; lat: number; lng: number };

type CompareData = {
    cityA: { name: string };
    cityB: { name: string };
    comparison: { date: string; productionA: number; productionB: number }[];
    totalA: number;
    totalB: number;
    ecartPct: number;
};

export default function ComparateurPage() {
    const { me } = useDashboard();
    const [cityA, setCityA] = useState<City>({ name: "Tanger", lat: 35.7595, lng: -5.8340 });
    const [cityB, setCityB] = useState<City>({ name: "Ouarzazate", lat: 30.9335, lng: -6.9370 });
    const [data, setData] = useState<CompareData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        setError(null);
        fetch(`/api/compare?cityA=${encodeURIComponent(cityA.name)}&cityB=${encodeURIComponent(cityB.name)}`)
            .then((res) => res.json())
            .then((json) => {
                if (json.comparison) setData(json);
                else setError(json.message || "Erreur de comparaison.");
            })
            .catch(() => setError("Impossible de comparer ces villes."))
            .finally(() => setLoading(false));
    }, [cityA, cityB]);

    const swapCities = () => {
        const temp = cityA;
        setCityA(cityB);
        setCityB(temp);
    };

    if (!me) return null;

    const capacity = me.plant.capacityKwc;
    const priceKwh = me.plant.priceKwh;

    const chartData =
        data?.comparison.map((c) => ({
            date: new Date(c.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
            [cityA.name]: Number(c.productionA.toFixed(1)),
            [cityB.name]: Number(c.productionB.toFixed(1)),
        })) || [];

    const totalA = data?.totalA || 0;
    const totalB = data?.totalB || 0;
    const gainKwh = totalB - totalA;
    const gainMad = gainKwh * priceKwh;
    const ecartPct = data?.ecartPct || 0;
    const isBGagnante = totalB > totalA;
    const bestCity = isBGagnante ? cityB.name : cityA.name;

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Comparateur"
                subtitle="Tapez le nom de deux villes pour comparer leur potentiel solaire."
                actions={
                    <div className="flex items-center gap-2">
                        <CitySearch
                            value={cityA.name}
                            onSelect={(city) => setCityA(city)}
                            placeholder="Ville A..."
                            color="bg-[#0F172A]"
                        />
                        <button
                            onClick={swapCities}
                            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:border-orange-200 hover:text-orange-600"
                            title="Inverser les villes"
                        >
                            <ArrowLeftRight size={17} />
                        </button>
                        <CitySearch
                            value={cityB.name}
                            onSelect={(city) => setCityB(city)}
                            placeholder="Ville B..."
                            color="bg-orange-500"
                        />
                    </div>
                }
            />

            <div className="mx-auto max-w-[1600px] px-6 py-6 lg:px-8">
                {loading ? (
                    <LoadingState label="Comparaison en cours..." />
                ) : error ? (
                    <Card className="mx-auto max-w-2xl border-red-200 bg-red-50 p-8 text-center">
                        <AlertTriangle className="mx-auto mb-2 text-red-500" size={32} />
                        <h2 className="text-lg font-bold text-red-800">Erreur</h2>
                        <p className="mt-1 text-sm text-red-700">{error}</p>
                    </Card>
                ) : data ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                label="Écart de production"
                                value={`${ecartPct > 0 ? "+" : ""}${fmt(ecartPct, 1)}`}
                                unit="%"
                                hint={`En faveur de ${bestCity}`}
                                tone={isBGagnante ? "orange" : "default"}
                            />
                            <StatCard
                                label={`${cityA.name} · ${capacity} kWc`}
                                value={fmt(totalA, 0)}
                                unit="kWh / 4j"
                                hint={`${fmt(totalA * priceKwh, 0)} MAD`}
                            />
                            <StatCard
                                label={`${cityB.name} · ${capacity} kWc`}
                                value={fmt(totalB, 0)}
                                unit="kWh / 4j"
                                hint={`${fmt(totalB * priceKwh, 0)} MAD`}
                                tone="orange"
                            />
                            <StatCard
                                label="Gain sur 4 jours"
                                value={`+${fmt(Math.abs(gainMad), 0)}`}
                                unit="MAD"
                                hint="À puissance égale"
                                tone="dark"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <Card className="overflow-hidden">
                                <div className="flex items-center gap-2 border-b border-slate-200/80 p-5">
                                    <MapPin size={18} className="text-orange-500" />
                                    <h2 className="font-bold text-slate-900">Production journalière (kWh)</h2>
                                </div>
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#0F172A] text-xs uppercase tracking-wide text-slate-200">
                                        <tr>
                                            <th className="px-5 py-3.5">Date</th>
                                            <th className="px-5 py-3.5 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <span className="h-2 w-2 rounded-full bg-orange-500" /> {cityA.name}
                                                </div>
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <span className="h-2 w-2 rounded-full bg-slate-300" /> {cityB.name}
                                                </div>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.comparison.map((c, i) => (
                                            <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/70">
                                                <td className="px-5 py-4 font-medium text-slate-900">
                                                    {new Date(c.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                                                </td>
                                                <td className="px-5 py-4 text-right text-slate-600">{fmt(c.productionA, 1)} kWh</td>
                                                <td className="px-5 py-4 text-right text-slate-600">{fmt(c.productionB, 1)} kWh</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </Card>

                            <Card className="p-6">
                                <div className="mb-6">
                                    <h2 className="font-bold text-slate-900">Prévision sur 4 jours</h2>
                                    <p className="text-xs text-slate-500">kWh produits par jour</p>
                                </div>
                                <div className="h-80 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                                formatter={(value: any, name: any) => [`${fmt(value, 1)} kWh`, name]}
                                            />
                                            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                            <Line type="monotone" name={cityA.name} dataKey={cityA.name} stroke="#0F172A" strokeWidth={2.5} dot={{ r: 4 }} />
                                            <Line type="monotone" name={cityB.name} dataKey={cityB.name} stroke="#F97316" strokeWidth={2.5} dot={{ r: 4 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}