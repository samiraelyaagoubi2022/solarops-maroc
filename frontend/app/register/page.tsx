"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sun, ArrowRight, CheckCircle2 } from "lucide-react";
import { CopyrightYear } from "@/components/CopyrightYear";
export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                router.push("/dashboard/configuration");
                router.refresh();
            } else {
                setError(data.message ?? "Une erreur est survenue.");
            }
        } catch {
            setError("Impossible de joindre le serveur. Réessayez dans un instant.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20";

    return (
        <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
            {/* Gauche : visuel + arguments */}
            <div
                className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden"
                style={{
                    backgroundImage:
                        "linear-gradient(135deg, rgba(15,23,42,0.85), rgba(234,88,12,0.5)), url('https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1600&q=80')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                <Link href="/" className="relative z-10 flex items-center gap-2.5 text-lg font-bold w-fit">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white">
                        <Sun size={20} />
                    </span>
                    SolarOps <span className="text-orange-300">Maroc</span>
                </Link>

                <div className="relative z-10 max-w-md">
                    <h2 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight">
                        Créez votre compte et découvrez votre potentiel solaire.
                    </h2>
                    <ul className="mt-6 space-y-3 text-sm text-slate-200">
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 size={18} className="text-orange-400 shrink-0" />
                            Prévision heure par heure sur 4 jours
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 size={18} className="text-orange-400 shrink-0" />
                            Économies estimées en dirhams
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 size={18} className="text-orange-400 shrink-0" />
                            Alertes météo et suivi d'entretien
                        </li>
                    </ul>
                </div>

                <p className="relative z-10 text-xs text-slate-300">
                    © <CopyrightYear /> SolarOps Maroc
                </p>
            </div>

            {/* Droite : formulaire */}
            <div className="flex items-center justify-center px-6 py-12 sm:px-12 bg-white">
                <div className="w-full max-w-md">
                    <Link href="/" className="lg:hidden mb-8 flex items-center gap-2 text-lg font-bold text-slate-900 w-fit">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                            <Sun size={16} />
                        </span>
                        SolarOps <span className="text-orange-500">Maroc</span>
                    </Link>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Créer un compte</h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Déjà un compte ?{" "}
                        <Link href="/login" className="font-semibold text-orange-600 hover:underline">
                            Se connecter
                        </Link>
                    </p>

                    {error && (
                        <p role="alert" className="mt-6 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        <div>
                            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                                Nom complet
                            </label>
                            <input
                                id="name"
                                type="text"
                                required
                                autoComplete="name"
                                placeholder="Ex : Youssef El Amrani"
                                value={name}
                                className={inputClass}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                                Adresse e-mail
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                autoComplete="email"
                                placeholder="vous@exemple.com"
                                value={email}
                                className={inputClass}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                                Mot de passe
                            </label>
                            <input
                                id="password"
                                type="password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                                placeholder="8 caractères minimum"
                                value={password}
                                className={inputClass}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <p className="mt-1.5 text-xs text-slate-400">8 caractères minimum.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:bg-slate-300 disabled:text-slate-500"
                        >
                            {loading ? "Création en cours..." : "Créer mon compte"}
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
}