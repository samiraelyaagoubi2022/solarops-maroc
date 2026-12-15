"use client";
import { useState, useMemo, useEffect } from "react";
import {
    Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceArea
} from "recharts";
import {
    Plus, Bell, CheckCircle2, Zap, Droplets, WashingMachine, AirVent, Car,
    X, Save, Trash2, CalendarClock, AlertTriangle, Loader2, Pencil
} from "lucide-react";
import { useDashboard } from "../DashboardContext";
import { fmt } from "@/lib/format";
import {
    Card, PageHeader, StatCard, Badge, LoadingState, btnPrimary, btnSecondary, inputClass
} from "@/components/DashboardUI";

type Appliance = {
    id: string;
    name: string;
    icon: any;
    power: number;
    duration: number;
    enabled: boolean;
    color: string;
    hex: string;
};

const getIconAndColor = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("vaisselle") || n.includes("pompe"))
        return { icon: Droplets, color: "bg-orange-500", hex: "#F97316" };
    if (n.includes("eau"))
        return { icon: Zap, color: "bg-amber-500", hex: "#F59E0B" };
    if (n.includes("linge"))
        return { icon: WashingMachine, color: "bg-slate-700", hex: "#334155" };
    if (n.includes("clim"))
        return { icon: AirVent, color: "bg-sky-500", hex: "#0EA5E9" };
    if (n.includes("voiture"))
        return { icon: Car, color: "bg-emerald-600", hex: "#059669" };
    return { icon: Zap, color: "bg-slate-500", hex: "#64748B" };
};

const PRESETS = [
    { name: "Chauffe-eau", power: 1.5, duration: 2 },
    { name: "Lave-linge", power: 1.0, duration: 1.5 },
    { name: "Pompe à eau", power: 0.8, duration: 3 },
    { name: "Climatiseur", power: 1.2, duration: 4 },
];

export default function PlanificateurPage() {
    const { forecast, loadingForecast, me, refreshMe } = useDashboard();
    const [selectedDay, setSelectedDay] = useState(0);
    const [appliances, setAppliances] = useState<Appliance[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    // Modale unifiée : "add" | "edit" | null
    const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [formName, setFormName] = useState("");
    const [formPower, setFormPower] = useState(1.5);
    const [formDuration, setFormDuration] = useState(2);
    const [savingForm, setSavingForm] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const [remindersEnabled, setRemindersEnabled] = useState<boolean>(
        me?.plant?.remindersEnabled ?? true
    );
    const [savingPref, setSavingPref] = useState(false);

    useEffect(() => {
        if (typeof me?.plant?.remindersEnabled === "boolean") {
            setRemindersEnabled(me.plant.remindersEnabled);
        }
    }, [me?.plant?.remindersEnabled]);

    useEffect(() => {
        fetch("/api/appliances")
            .then((res) => res.json())
            .then((data) => {
                if (Array.isArray(data)) {
                    const formatted = data.map((a: any) => {
                        const { icon, color, hex } = getIconAndColor(a.name);
                        return { ...a, icon, color, hex };
                    });
                    setAppliances(formatted);
                }
            })
            .catch(() => setAppliances([]))
            .finally(() => setLoadingData(false));
    }, []);

    const toggleReminders = async () => {
        if (savingPref) return;
        const next = !remindersEnabled;
        setRemindersEnabled(next);
        setSavingPref(true);

        try {
            const res = await fetch("/api/preferences", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ remindersEnabled: next }),
            });

            if (!res.ok) {
                setRemindersEnabled(!next);
            } else if (refreshMe) {
                await refreshMe();
            }
        } catch {
            setRemindersEnabled(!next);
        } finally {
            setSavingPref(false);
        }
    };

    const toggleAppliance = async (id: string, currentStatus: boolean) => {
        setAppliances((prev) =>
            prev.map((a) => (a.id === id ? { ...a, enabled: !currentStatus } : a))
        );
        await fetch("/api/appliances", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, enabled: !currentStatus }),
        });
    };

    const removeAppliance = async (id: string) => {
        if (!confirm("Voulez-vous vraiment supprimer cet appareil ?")) return;
        setAppliances((prev) => prev.filter((a) => a.id !== id));
        await fetch(`/api/appliances?id=${id}`, { method: "DELETE" });
    };

    const openAddModal = () => {
        setModalMode("add");
        setEditingId(null);
        setFormName("");
        setFormPower(1.5);
        setFormDuration(2);
        setFormError(null);
    };

    const openEditModal = (app: Appliance) => {
        setModalMode("edit");
        setEditingId(app.id);
        setFormName(app.name);
        setFormPower(app.power);
        setFormDuration(app.duration);
        setFormError(null);
    };

    const closeModal = () => {
        if (savingForm) return;
        setModalMode(null);
        setEditingId(null);
        setFormError(null);
    };

    const submitForm = async () => {
        setFormError(null);

        const cleanName = formName.trim();
        if (!cleanName) return setFormError("Veuillez donner un nom à l'appareil.");
        if (!Number.isFinite(formPower) || formPower <= 0) {
            return setFormError("La puissance doit être supérieure à 0.");
        }
        if (!Number.isFinite(formDuration) || formDuration <= 0) {
            return setFormError("La durée doit être supérieure à 0.");
        }

        setSavingForm(true);

        try {
            if (modalMode === "add") {
                const res = await fetch("/api/appliances", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: cleanName,
                        power: formPower,
                        duration: formDuration,
                        enabled: true,
                    }),
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    setFormError(data.message ?? "Erreur lors de l'ajout.");
                    return;
                }

                const { icon, color, hex } = getIconAndColor(data.name);
                setAppliances((prev) => [...prev, { ...data, icon, color, hex }]);
                setModalMode(null);
            } else if (modalMode === "edit" && editingId) {
                const res = await fetch("/api/appliances", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id: editingId,
                        name: cleanName,
                        power: formPower,
                        duration: formDuration,
                    }),
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    setFormError(data.message ?? "Erreur lors de la modification.");
                    return;
                }

                setAppliances((prev) =>
                    prev.map((a) => {
                        if (a.id !== editingId) return a;
                        const { icon, color, hex } = getIconAndColor(data.name);
                        return {
                            ...a,
                            name: data.name,
                            power: data.power,
                            duration: data.duration,
                            icon,
                            color,
                            hex,
                        };
                    })
                );
                setModalMode(null);
                setEditingId(null);
            }
        } catch {
            setFormError("Impossible de joindre le serveur.");
        } finally {
            setSavingForm(false);
        }
    };

    const handleQuickAdd = async (preset: { name: string; power: number; duration: number }) => {
        const res = await fetch("/api/appliances", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: preset.name,
                power: preset.power,
                duration: preset.duration,
                enabled: true,
            }),
        });

        if (!res.ok) {
            alert("Erreur lors de l'ajout.");
            return;
        }

        const data = await res.json();
        const { icon, color, hex } = getIconAndColor(data.name);
        setAppliances((prev) => [...prev, { ...data, icon, color, hex }]);
    };

    const planning = useMemo(() => {
        if (!forecast || appliances.length === 0) return [];
        const day = forecast.days[selectedDay];
        const result = [];
        const usedHours = new Set<number>();
        const enabledAppliances = appliances.filter((a) => a.enabled);

        for (const app of enabledAppliances) {
            let bestStart = -1;
            let bestScore = -1;
            for (let start = 6; start <= 18 - app.duration; start++) {
                let score = 0;
                let isFree = true;
                for (let h = start; h < start + app.duration; h++) {
                    if (usedHours.has(h)) isFree = false;
                    score += day.hours[h]?.kw || 0;
                }
                if (isFree && score > bestScore) {
                    bestScore = score;
                    bestStart = start;
                }
            }
            if (bestStart !== -1) {
                for (let h = bestStart; h < bestStart + app.duration; h++) usedHours.add(h);
                result.push({
                    ...app,
                    startHour: bestStart,
                    endHour: bestStart + app.duration,
                    energyKwh: app.power * app.duration,
                });
            }
        }
        return result;
    }, [forecast, selectedDay, appliances]);

    const totalEnergy = planning.reduce((sum, p) => sum + p.energyKwh, 0);
    const totalSavings = totalEnergy * (me?.plant?.priceKwh || 1.2);
    const coverage = forecast
        ? Math.min(100, (totalEnergy / (forecast.days[selectedDay].energyKwh || 1)) * 100)
        : 0;

    const enabledCount = appliances.filter((a) => a.enabled).length;
    const unscheduledCount = Math.max(0, enabledCount - planning.length);

    if (loadingForecast || !forecast || loadingData) {
        return <LoadingState label="Chargement du planificateur..." />;
    }

    const day = forecast.days[selectedDay];
    const chartData = day.hours.map((h) => ({ hour: h.hour, kw: Number(h.kw.toFixed(3)) }));

    return (
        <div className="min-h-full w-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Planificateur"
                subtitle="Placez vos appareils aux heures où le soleil produit assez."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                            {[
                                { idx: 0, label: "Aujourd'hui" },
                                { idx: 1, label: `Demain · ${forecast.days[1]?.shortLabel ?? ""}` },
                            ].map((d) => (
                                <button
                                    key={d.idx}
                                    onClick={() => setSelectedDay(d.idx)}
                                    className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${selectedDay === d.idx
                                        ? "bg-[#0F172A] text-white shadow-sm"
                                        : "text-slate-500 hover:text-slate-900"
                                        }`}
                                >
                                    {d.label}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={toggleReminders}
                            disabled={savingPref}
                            className={remindersEnabled ? btnPrimary : btnSecondary}
                        >
                            <Bell size={16} />
                            {savingPref
                                ? "Enregistrement..."
                                : remindersEnabled
                                    ? "Rappels activés"
                                    : "Activer les rappels"}
                        </button>
                    </div>
                }
            />

            <div className="w-full space-y-6 px-6 py-6 lg:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Énergie planifiée"
                        value={fmt(totalEnergy, 1)}
                        unit="kWh"
                        hint={`sur ${fmt(day.energyKwh, 1)} kWh produits`}
                        icon={<Zap size={18} />}
                        tone="orange"
                    />
                    <StatCard
                        label="Couverture solaire"
                        value={fmt(coverage, 0)}
                        unit="%"
                        hint={totalEnergy > 0 ? "aucun appel au réseau" : "en attente d'appareils actifs"}
                        tone={totalEnergy > 0 ? "success" : "default"}
                    />
                    <StatCard
                        label="Économie estimée"
                        value={fmt(totalSavings, 1)}
                        unit="MAD"
                        hint={`à ${fmt(me?.plant?.priceKwh || 1.2, 2)} MAD/kWh`}
                    />
                    <StatCard
                        label="Rappels"
                        value={remindersEnabled ? "10" : "—"}
                        unit={remindersEnabled ? "min avant" : ""}
                        hint={
                            remindersEnabled
                                ? "notification dans l'application"
                                : "rappels désactivés"
                        }
                        icon={<Bell size={18} />}
                    />
                </div>

                {/* Planning proposé */}
                <Card className="p-6">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="font-bold text-slate-900">Planning proposé</h2>
                            <p className="text-xs text-slate-500">
                                Courbe orange : production solaire prévue {selectedDay === 0 ? "aujourd'hui" : "demain"}
                            </p>
                        </div>

                        {enabledCount === 0 ? (
                            <Badge variant="neutral">
                                <CalendarClock size={13} /> Aucun appareil actif
                            </Badge>
                        ) : unscheduledCount > 0 ? (
                            <Badge variant="orange">
                                <AlertTriangle size={13} /> {unscheduledCount} appareil{unscheduledCount > 1 ? "s" : ""} non placé{unscheduledCount > 1 ? "s" : ""}
                            </Badge>
                        ) : (
                            <Badge variant="success">
                                <CheckCircle2 size={13} /> Tous les créneaux couverts
                            </Badge>
                        )}
                    </div>

                    {planning.length === 0 && (
                        <div className="mb-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-5">
                            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                                        <CalendarClock size={20} />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">
                                            {appliances.length === 0
                                                ? "Aucun appareil enregistré"
                                                : enabledCount === 0
                                                    ? "Aucun appareil actif"
                                                    : "Impossible de placer vos appareils sur 06h–18h"}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {appliances.length === 0
                                                ? "Ajoutez un appareil ci-dessous (ou cliquez sur un préréglage) pour voir le meilleur créneau."
                                                : enabledCount === 0
                                                    ? "Cochez au moins un appareil dans le tableau pour calculer le planning optimal."
                                                    : "Réduisez la durée d'un appareil ou désactivez-en un pour libérer un créneau."}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={openAddModal} className={`${btnPrimary} shrink-0`}>
                                    <Plus size={16} /> Ajouter un appareil
                                </button>
                            </div>

                            {appliances.length === 0 && (
                                <div className="mt-4 border-t border-slate-200/80 pt-4">
                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                        Ajout rapide (1 clic)
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {PRESETS.map((preset) => {
                                            const { icon: Icon } = getIconAndColor(preset.name);
                                            return (
                                                <button
                                                    key={preset.name}
                                                    onClick={() => handleQuickAdd(preset)}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                                                >
                                                    <Icon size={14} className="text-orange-500" />
                                                    {preset.name}
                                                    <span className="text-slate-400">
                                                        {preset.power} kW · {preset.duration} h
                                                    </span>
                                                    <Plus size={13} className="text-orange-500" />
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex flex-col gap-6 md:flex-row">
                        <div className="w-full shrink-0 space-y-3 md:w-52">
                            {planning.map((p) => (
                                <div key={p.id} className="flex items-start gap-2.5">
                                    <div className={`mt-1.5 h-2.5 w-2.5 rounded-full ${p.color}`} />
                                    <div>
                                        <p className="text-sm font-semibold leading-tight text-slate-800">{p.name}</p>
                                        <p className="text-xs text-slate-500">{p.power} kW · {p.duration} h</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="h-[300px] flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorPlan" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#F97316" stopOpacity={0.28} />
                                            <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis
                                        dataKey="hour"
                                        tickFormatter={(h) => `${String(h).padStart(2, "0")}h`}
                                        interval={1}
                                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                                        tickMargin={10}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                        formatter={(value: any) => [`${fmt(value, 2)} kW`, "Production"]}
                                    />
                                    <Area type="monotone" dataKey="kw" stroke="#F97316" strokeWidth={2.5} fill="url(#colorPlan)" />
                                    {planning.map((p) => (
                                        <ReferenceArea
                                            key={p.id}
                                            x1={p.startHour}
                                            x2={p.endHour}
                                            y1={0}
                                            y2={p.power}
                                            fill={p.hex}
                                            fillOpacity={0.75}
                                            label={{
                                                value: `${p.startHour}h-${p.endHour}h`,
                                                position: "insideTop",
                                                fill: "white",
                                                fontSize: 10,
                                                fontWeight: "bold",
                                            }}
                                        />
                                    ))}
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </Card>

                {/* Table appareils */}
                <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-200/80 p-5">
                        <div>
                            <h2 className="font-bold text-slate-900">Appareils</h2>
                            <p className="text-xs text-slate-500">
                                {appliances.length} appareil{appliances.length > 1 ? "s" : ""} enregistré{appliances.length > 1 ? "s" : ""} · {enabledCount} actif{enabledCount > 1 ? "s" : ""}
                            </p>
                        </div>
                        <button onClick={openAddModal} className={btnPrimary}>
                            <Plus size={16} /> Ajouter un appareil
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#0F172A] text-xs uppercase tracking-wide text-slate-200">
                                <tr>
                                    <th className="w-10 px-5 py-3.5" />
                                    <th className="px-5 py-3.5">Appareil</th>
                                    <th className="px-5 py-3.5">Puissance</th>
                                    <th className="px-5 py-3.5">Durée</th>
                                    <th className="px-5 py-3.5">Créneau proposé</th>
                                    <th className="px-5 py-3.5">Couverture</th>
                                    <th className="px-5 py-3.5 text-right">Énergie</th>
                                    <th className="w-24 px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appliances.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-10 text-center">
                                            <p className="text-sm font-semibold text-slate-700">
                                                Aucun appareil pour le moment
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Cliquez sur un préréglage ci-dessus ou ajoutez votre propre appareil.
                                            </p>
                                            <button onClick={openAddModal} className={`${btnSecondary} mt-4`}>
                                                <Plus size={15} /> Ajouter mon premier appareil
                                            </button>
                                        </td>
                                    </tr>
                                ) : (
                                    appliances.map((app) => {
                                        const plan = planning.find((p) => p.id === app.id);
                                        const Icon = app.icon;
                                        return (
                                            <tr
                                                key={app.id}
                                                className={`border-t border-slate-100 transition hover:bg-slate-50/70 ${!app.enabled ? "opacity-50" : ""
                                                    }`}
                                            >
                                                <td className="px-5 py-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={app.enabled}
                                                        onChange={() => toggleAppliance(app.id, app.enabled)}
                                                        className="h-4 w-4 rounded border-slate-300 accent-orange-500"
                                                    />
                                                </td>
                                                <td className="flex items-center gap-2 px-5 py-4 font-semibold text-slate-900">
                                                    <Icon size={16} className="text-slate-400" /> {app.name}
                                                </td>
                                                <td className="px-5 py-4 text-slate-600">{app.power} kW</td>
                                                <td className="px-5 py-4 text-slate-600">{app.duration} h</td>
                                                <td className="px-5 py-4 font-medium text-slate-900">
                                                    {plan
                                                        ? `${String(plan.startHour).padStart(2, "0")}h00 – ${String(
                                                            plan.endHour
                                                        ).padStart(2, "0")}h00`
                                                        : "—"}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {plan ? (
                                                        <Badge variant="success">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> 100 %
                                                        </Badge>
                                                    ) : (
                                                        "—"
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-right font-medium text-slate-900">
                                                    {plan ? `${fmt(plan.energyKwh, 1)} kWh` : "—"}
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            onClick={() => openEditModal(app)}
                                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                                                            title="Modifier cet appareil"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => removeAppliance(app.id)}
                                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                            title="Supprimer cet appareil"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            {/* Modale Ajouter / Modifier */}
            {modalMode && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
                    <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <button
                            onClick={closeModal}
                            className="absolute right-4 top-4 text-slate-400 hover:text-slate-800"
                        >
                            <X size={20} />
                        </button>
                        <h2 className="mb-4 text-xl font-bold text-slate-900">
                            {modalMode === "edit" ? "Modifier l'appareil" : "Ajouter un appareil"}
                        </h2>

                        {formError && (
                            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                {formError}
                            </p>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Nom de l'appareil
                                </label>
                                <input
                                    type="text"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    placeholder="Ex : Four électrique"
                                    className={inputClass}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Puissance (kW)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0.1"
                                        value={formPower}
                                        onChange={(e) => setFormPower(Number(e.target.value))}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Durée (h)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0.5"
                                        value={formDuration}
                                        onChange={(e) => setFormDuration(Number(e.target.value))}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button onClick={closeModal} className={`${btnSecondary} flex-1`}>
                                Annuler
                            </button>
                            <button
                                onClick={submitForm}
                                disabled={savingForm}
                                className={`${btnPrimary} flex-1`}
                            >
                                {savingForm ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : modalMode === "edit" ? (
                                    <Save size={16} />
                                ) : (
                                    <Plus size={16} />
                                )}
                                {savingForm
                                    ? "Enregistrement..."
                                    : modalMode === "edit"
                                        ? "Enregistrer"
                                        : "Ajouter"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}