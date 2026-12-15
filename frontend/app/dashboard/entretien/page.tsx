"use client";
import { useState, useEffect } from "react";
import { useDashboard } from "../DashboardContext";
import {
    AlertTriangle, Check, Plus, TrendingDown, Calendar, Info, Droplets,
    Loader2, Pencil, Trash2, X, Save
} from "lucide-react";
import { fmt } from "@/lib/format";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ReferenceLine
} from "recharts";
import {
    Card, PageHeader, StatCard, LoadingState, btnPrimary, btnSecondary, inputClass
} from "@/components/DashboardUI";

type MaintenanceLog = {
    id: string;
    date: string;
    action: string;
    note: string | null;
};

type MaintenanceData = {
    logs: MaintenanceLog[];
    daysSinceLastClean: number;
    rendement: number;
    needsCleaning: boolean;
    perteKwh: number;
    dailyProduction: number;
    lastCleanDate: string | null;
};

const ACTIONS = ["Nettoyage", "Contrôle visuel", "Réparation", "Autre"];

export default function EntretienPage() {
    const { me } = useDashboard();
    const [data, setData] = useState<MaintenanceData | null>(null);
    const [loading, setLoading] = useState(true);

    const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [formAction, setFormAction] = useState("Nettoyage");
    const [formNote, setFormNote] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const loadData = () => {
        setLoading(true);
        fetch("/api/maintenance")
            .then((res) => res.json())
            .then((json) => {
                if (json.logs) setData(json);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadData();
    }, []);

    const openAddModal = (defaultAction = "Nettoyage") => {
        setModalMode("add");
        setEditingId(null);
        setFormAction(defaultAction);
        setFormNote("");
        setFormError(null);
    };

    const openEditModal = (log: MaintenanceLog) => {
        setModalMode("edit");
        setEditingId(log.id);
        setFormAction(log.action || "Nettoyage");
        setFormNote(log.note ?? "");
        setFormError(null);
    };

    const closeModal = () => {
        if (isSaving) return;
        setModalMode(null);
        setEditingId(null);
        setFormError(null);
    };

    const handleSubmit = async () => {
        setFormError(null);
        const action = formAction.trim();
        if (!action) {
            setFormError("Veuillez choisir une action.");
            return;
        }

        setIsSaving(true);
        try {
            if (modalMode === "add") {
                const res = await fetch("/api/maintenance", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action, note: formNote }),
                });
                if (!res.ok) {
                    const d = await res.json().catch(() => ({}));
                    setFormError(d.message ?? "Erreur lors de l'ajout.");
                    return;
                }
            } else if (modalMode === "edit" && editingId) {
                const res = await fetch("/api/maintenance", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: editingId, action, note: formNote }),
                });
                if (!res.ok) {
                    const d = await res.json().catch(() => ({}));
                    setFormError(d.message ?? "Erreur lors de la modification.");
                    return;
                }
            }

            setModalMode(null);
            setEditingId(null);
            loadData();
        } catch {
            setFormError("Impossible de joindre le serveur.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Voulez-vous vraiment supprimer cette intervention ?")) return;
        await fetch(`/api/maintenance?id=${id}`, { method: "DELETE" });
        loadData();
    };

    if (loading || !data) {
        return <LoadingState label="Chargement du suivi d'entretien..." />;
    }

    const neverCleaned = data.daysSinceLastClean === 999;

    const chartData = Array.from({ length: 30 }, (_, i) => {
        const day = 30 - i;
        let perte = 0;
        if (!neverCleaned && day > data.daysSinceLastClean) {
            perte = (day - data.daysSinceLastClean) * 0.25;
        }
        return {
            day: day === 0 ? "Aujourd'hui" : `-${day}j`,
            ecart: -Math.min(8, perte),
        };
    }).reverse();

    const currentLoss = Math.abs(chartData[chartData.length - 1]?.ecart ?? 0);

    const bestPractices = [
        { n: 1, t: "Nettoyer tôt le matin", d: "Le verre froid évite les traces et les chocs thermiques." },
        { n: 2, t: "Eau claire et brosse douce", d: "Évitez les produits abrasifs et les jets haute pression." },
        { n: 3, t: "Après une tempête de sable", d: "Un nettoyage s'impose, même si le dernier est récent." },
    ];

    return (
        <div className="min-h-full w-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Entretien"
                subtitle="Repérez la perte de rendement due à la poussière avant qu'elle ne coûte cher."
                actions={
                    <button onClick={() => openAddModal("Nettoyage")} className={btnPrimary}>
                        <Check size={18} /> J'ai nettoyé mes panneaux
                    </button>
                }
            />

            <div className="w-full space-y-6 px-6 py-6 lg:px-8">
                {data.needsCleaning && !neverCleaned && (
                    <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-orange-800">
                        <AlertTriangle size={20} className="shrink-0" />
                        <p className="text-sm">
                            <strong>Nettoyage conseillé.</strong> Votre rendement a baissé de {fmt(currentLoss, 0)} % depuis le dernier nettoyage il y a {data.daysSinceLastClean} jours.
                        </p>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Rendement vs attendu"
                        value={neverCleaned ? "—" : fmt(data.rendement, 0)}
                        unit={neverCleaned ? "" : "%"}
                        tone={neverCleaned ? "default" : data.rendement < 100 ? "orange" : "success"}
                        footer={
                            neverCleaned ? (
                                <p className="text-xs font-medium text-slate-500">
                                    Enregistrez un nettoyage pour démarrer le suivi
                                </p>
                            ) : data.rendement < 100 ? (
                                <p className="flex items-center gap-1 text-xs font-medium text-orange-600">
                                    <TrendingDown size={12} /> -{fmt(currentLoss, 0)} pts sur 30 jours
                                </p>
                            ) : (
                                <p className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                                    <Check size={12} /> Panneaux propres
                                </p>
                            )
                        }
                    />
                    <StatCard
                        label="Dernier nettoyage"
                        value={neverCleaned ? "—" : data.daysSinceLastClean}
                        unit="jours"
                        hint={
                            data.lastCleanDate
                                ? `Le ${new Date(data.lastCleanDate).toLocaleDateString("fr-FR")}`
                                : "Jamais"
                        }
                        icon={<Calendar size={18} />}
                    />
                    <StatCard
                        label="Perte estimée"
                        value={fmt(data.perteKwh, 2)}
                        unit="kWh / jour"
                        hint={`≈ ${fmt(data.perteKwh * (me?.plant.priceKwh || 1.2), 1)} MAD par jour`}
                        icon={<Info size={14} />}
                    />
                    <Card className="flex flex-col justify-between p-5">
                        <div>
                            <p className="mb-1 text-sm font-medium text-slate-500">Prochain rappel</p>
                            <p className="text-lg font-bold text-slate-900">Si poussière annoncée</p>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                            <div className="relative h-6 w-11 rounded-full bg-orange-500">
                                <div className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white shadow" />
                            </div>
                            <span className="text-xs text-slate-500">activé</span>
                        </div>
                    </Card>
                </div>

                {/* Graphique */}
                <Card className="p-6">
                    <div className="mb-6">
                        <h2 className="font-bold text-slate-900">Écart réel / prévu</h2>
                        <p className="text-xs text-slate-500">
                            {neverCleaned
                                ? "Enregistrez un premier nettoyage pour suivre l'évolution du rendement."
                                : data.daysSinceLastClean < 5
                                    ? "Panneaux récemment nettoyés. L'écart devrait rester faible."
                                    : "Une pente descendante sans cause météo suggère des panneaux encrassés."}
                        </p>
                    </div>

                    {neverCleaned ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
                            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-sm">
                                <Droplets size={24} />
                            </span>
                            <h3 className="font-bold text-slate-800">Aucun nettoyage enregistré</h3>
                            <p className="mt-1 max-w-md text-sm text-slate-500">
                                Cliquez sur « J'ai nettoyé mes panneaux » pour démarrer le suivi et voir la courbe de rendement.
                            </p>
                            <button onClick={() => openAddModal("Nettoyage")} className={`${btnPrimary} mt-4`}>
                                <Check size={16} /> Enregistrer un nettoyage
                            </button>
                        </div>
                    ) : (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: "#94A3B8" }}
                                        axisLine={false}
                                        tickLine={false}
                                        unit="%"
                                        domain={[-9, 1]}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
                                        formatter={(value: any) => [`${fmt(value, 1)} %`, "Écart"]}
                                    />
                                    <ReferenceLine
                                        y={-8}
                                        stroke="#EF4444"
                                        strokeDasharray="4 4"
                                        label={{
                                            value: "Seuil de nettoyage (-8 %)",
                                            position: "insideBottomLeft",
                                            fontSize: 10,
                                            fill: "#EF4444",
                                        }}
                                    />
                                    <Line type="monotone" dataKey="ecart" stroke="#F97316" strokeWidth={2.5} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </Card>

                {/* Bonnes pratiques */}
                <Card className="p-6">
                    <h2 className="mb-4 font-bold text-slate-900">Bonnes pratiques</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {bestPractices.map((b) => (
                            <div key={b.n} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                                <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                    {b.n}
                                </div>
                                <h3 className="text-sm font-semibold text-slate-800">{b.t}</h3>
                                <p className="mt-1 text-xs leading-relaxed text-slate-500">{b.d}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <Droplets className="mt-0.5 shrink-0 text-orange-500" size={18} />
                        <p className="text-xs text-slate-700">
                            <strong>Astuce :</strong> Si vous avez une centrale de plus de 10 kWc, envisagez un contrat de nettoyage professionnel.
                        </p>
                    </div>
                </Card>

                {/* Journal d'entretien */}
                <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-200/80 p-5">
                        <div>
                            <h2 className="font-bold text-slate-900">Journal d'entretien</h2>
                            <p className="text-xs text-slate-500">
                                {data.logs.length} intervention{data.logs.length > 1 ? "s" : ""} enregistrée{data.logs.length > 1 ? "s" : ""}
                            </p>
                        </div>
                        <button onClick={() => openAddModal("Nettoyage")} className={btnSecondary}>
                            <Plus size={16} /> Ajouter
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#0F172A] text-xs uppercase tracking-wide text-slate-200">
                                <tr>
                                    <th className="w-40 px-5 py-3.5">Date</th>
                                    <th className="px-5 py-3.5">Intervention</th>
                                    <th className="px-5 py-3.5">Remarque</th>
                                    <th className="w-24 px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-10 text-center italic text-slate-500">
                                            Aucun entretien enregistré. Cliquez sur « J'ai nettoyé mes panneaux » pour commencer.
                                        </td>
                                    </tr>
                                ) : (
                                    data.logs.map((log) => (
                                        <tr key={log.id} className="border-t border-slate-100 transition hover:bg-slate-50/70">
                                            <td className="flex items-center gap-2 px-5 py-4 font-medium text-slate-900">
                                                <Calendar size={14} className="text-slate-400" />
                                                {new Date(log.date).toLocaleDateString("fr-FR", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </td>
                                            <td className="px-5 py-4 text-slate-700">{log.action}</td>
                                            <td className="px-5 py-4 text-slate-500">{log.note || "—"}</td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        onClick={() => openEditModal(log)}
                                                        className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                                                        title="Modifier cette intervention"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(log.id)}
                                                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                        title="Supprimer cette intervention"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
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
                        <h2 className="text-xl font-bold text-slate-900">
                            {modalMode === "edit" ? "Modifier l'entretien" : "Enregistrer un entretien"}
                        </h2>
                        <p className="mb-4 mt-1 text-sm text-slate-500">
                            {modalMode === "edit"
                                ? "Corrigez l'action ou la remarque."
                                : "Notez ce que vous avez fait aujourd'hui."}
                        </p>

                        {formError && (
                            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                {formError}
                            </p>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Action effectuée
                                </label>
                                <select
                                    value={formAction}
                                    onChange={(e) => setFormAction(e.target.value)}
                                    className={inputClass}
                                >
                                    {ACTIONS.map((a) => (
                                        <option key={a} value={a}>{a}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Remarque (optionnel)
                                </label>
                                <input
                                    type="text"
                                    value={formNote}
                                    onChange={(e) => setFormNote(e.target.value)}
                                    placeholder="Ex : Après épisode de sable"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button onClick={closeModal} className={`${btnSecondary} flex-1`}>
                                Annuler
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSaving}
                                className={`${btnPrimary} flex-1`}
                            >
                                {isSaving ? (
                                    <Loader2 className="animate-spin" size={16} />
                                ) : modalMode === "edit" ? (
                                    <Save size={16} />
                                ) : (
                                    <Check size={16} />
                                )}
                                {isSaving
                                    ? "Enregistrement..."
                                    : modalMode === "edit"
                                        ? "Enregistrer"
                                        : "Confirmer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}