"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sun, ArrowRight } from "lucide-react";
import { CopyrightYear } from "@/components/CopyrightYear";
export default function LoginPage() {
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
            const res = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                router.push("/dashboard");
                router.refresh();
            } else {
                setError(data.message ?? "Email ou mot de passe incorrect.");
            }
        } catch {
            setError("Impossible de joindre le serveur. Réessayez dans un instant.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
            {/* Panneau gauche : image solaire + overlay marque (façon Adobe) */}
            <div
                className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden"
                style={{
                    backgroundImage:
                        "linear-gradient(135deg, rgba(15,23,42,0.82), rgba(234,88,12,0.55)), url('https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=80')",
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
                        La production solaire de demain, connue aujourd'hui.
                    </h2>
                    <p className="mt-4 text-sm text-slate-200 leading-relaxed">
                        Connectez-vous pour suivre vos prévisions, vos économies et l'entretien de votre centrale.
                    </p>
                </div>

                <p className="relative z-10 text-xs text-slate-300">
                    © <CopyrightYear /> SolarOps Maroc
                </p>
            </div>

            {/* Panneau droit : formulaire blanc épuré */}
            <div className="flex items-center justify-center px-6 py-12 sm:px-12 bg-white">
                <div className="w-full max-w-md">
                    {/* Logo mobile */}
                    <Link href="/" className="lg:hidden mb-8 flex items-center gap-2 text-lg font-bold text-slate-900 w-fit">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                            <Sun size={16} />
                        </span>
                        SolarOps <span className="text-orange-500">Maroc</span>
                    </Link>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Se connecter</h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Vous êtes un nouvel utilisateur ?{" "}
                        <Link href="/register" className="font-semibold text-orange-600 hover:underline">
                            Créez un compte
                        </Link>
                    </p>

                    {error && (
                        <p role="alert" className="mt-6 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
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
                                autoComplete="current-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:bg-slate-300 disabled:text-slate-500"
                        >
                            {loading ? "Connexion en cours..." : "Se connecter"}
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>

                    <div className="my-7 flex items-center gap-3 text-xs text-slate-400">
                        <div className="h-px flex-1 bg-slate-200" />
                        <span>Ou</span>
                        <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <Link
                        href="/register"
                        className="w-full inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                        Créer un compte gratuitement
                    </Link>

                    <p className="mt-8 text-center text-xs text-slate-400">
                        En vous connectant, vous acceptez nos conditions d'utilisation.
                    </p>
                </div>
            </div>
        </main>
    );
}