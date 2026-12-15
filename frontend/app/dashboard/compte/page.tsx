"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDashboard } from "../DashboardContext";
import { PLANT_TYPES } from "@/lib/constants";
import { Save, LogOut, User, Building2 } from "lucide-react";
import {
    Card, PageHeader, btnPrimary, btnDanger, inputClass, LoadingState
} from "@/components/DashboardUI";

export default function ComptePage() {
    const router = useRouter();
    const { me, loadingMe, refreshMe } = useDashboard();

    const [name, setName] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

    useEffect(() => {
        if (me) setName(me.user.name);
    }, [me]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            const res = await fetch("/api/account", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, currentPassword, newPassword }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message ?? "Erreur inconnue.");
            setCurrentPassword("");
            setNewPassword("");
            await refreshMe();
            setMessage({ ok: true, text: "Compte mis à jour." });
        } catch (err) {
            setMessage({ ok: false, text: err instanceof Error ? err.message : "Erreur inconnue." });
        } finally {
            setSaving(false);
        }
    };

    const logout = async () => {
        await fetch("/api/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    };

    if (loadingMe || !me) {
        return <LoadingState label="Chargement de votre compte..." />;
    }

    const rawType = (me.plant as any)?.type as string | undefined;
    const typeLabel =
        rawType && rawType in PLANT_TYPES
            ? (PLANT_TYPES as any)[rawType]?.label ?? rawType
            : "Installation solaire";

    return (
        <div className="min-h-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Mon compte"
                subtitle="Gérez vos informations personnelles et votre mot de passe."
            />

            <div className="mx-auto max-w-3xl space-y-6 px-6 py-6 lg:px-8">
                <Card className="p-6 sm:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-orange-500 text-3xl font-bold text-white shadow-md">
                            {me.user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-bold text-slate-900">{me.user.name}</h2>
                            <p className="text-sm text-slate-500">{me.user.email}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-orange-700">
                                    <Building2 size={13} /> {typeLabel}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1">
                                    {me.plant.capacityKwc} kWc
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1">
                                    {me.plant.city}
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="p-6 sm:p-8">
                    <form onSubmit={handleSave} className="space-y-5">
                        <div className="flex items-center gap-2">
                            <User size={18} className="text-orange-500" />
                            <h3 className="font-bold text-slate-900">Modifier mes informations</h3>
                        </div>

                        {message && (
                            <p
                                role="status"
                                className={`rounded-xl border p-3 text-sm ${message.ok
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                        : "border-red-200 bg-red-50 text-red-700"
                                    }`}
                            >
                                {message.text}
                            </p>
                        )}

                        <div>
                            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                                Nom complet
                            </label>
                            <input
                                id="name"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="current" className="mb-1.5 block text-sm font-medium text-slate-700">
                                Mot de passe actuel
                            </label>
                            <input
                                id="current"
                                type="password"
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="new" className="mb-1.5 block text-sm font-medium text-slate-700">
                                Nouveau mot de passe
                            </label>
                            <input
                                id="new"
                                type="password"
                                autoComplete="new-password"
                                minLength={8}
                                placeholder="Laisser vide pour ne pas changer"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <button type="submit" disabled={saving} className={`${btnPrimary} w-full py-3`}>
                            <Save size={18} /> {saving ? "Enregistrement..." : "Enregistrer les modifications"}
                        </button>
                    </form>
                </Card>

                <button onClick={logout} className={`${btnDanger} w-full py-3`}>
                    <LogOut size={18} /> Déconnexion
                </button>
            </div>
        </div>
    );
}