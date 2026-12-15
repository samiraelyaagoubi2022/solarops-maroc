export const instant = false;
import Link from "next/link";
import { getSession } from "@/lib/session";
import {
  Sun, CloudSun, Bell, Wallet, ArrowRight, BarChart3, Zap,
  Brain, Gauge, Activity, GitBranch, CheckCircle2
} from "lucide-react";
import { MODEL_STATS } from "@/lib/constants";

const FEATURES = [
  {
    icon: CloudSun,
    title: "Prévision sur 4 jours",
    text: "La météo réelle de votre ville, convertie en kWh par notre modèle d'IA, heure par heure.",
  },
  {
    icon: Bell,
    title: "Alertes utiles",
    text: "Baisse de production demain, meilleur créneau pour lancer le chauffe-eau, forte chaleur.",
  },
  {
    icon: Wallet,
    title: "Économies en dirhams",
    text: "Ce que votre centrale vous fait gagner chaque jour, et en combien d'années elle sera amortie.",
  },
  {
    icon: BarChart3,
    title: "Prévu contre réel",
    text: "Chaque jour, on compare la prévision à ce qui s'est passé. Vous voyez si le modèle est fiable.",
  },
];

export default async function Home() {
  const session = await getSession();

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top info bar */}
      <div className="bg-[#0F172A] text-slate-300 text-xs">
        <div className="mx-auto max-w-6xl px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Prévision solaire par IA au Maroc
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Zap size={12} className="text-orange-400" />
              Modèle entraîné sur 10 ans de météo
            </span>
          </div>
          <span className="text-slate-400">contact@solarops.ma</span>
        </div>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
              <Sun size={20} />
            </span>
            <span>
              SolarOps <span className="text-orange-500">Maroc</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link href="#fonctionnalites" className="hover:text-slate-900 transition">
              Fonctionnalités
            </Link>
            <Link href="#comment" className="hover:text-slate-900 transition">
              Comment ça marche
            </Link>
            <Link href="#modele" className="hover:text-slate-900 transition">
              Le modèle
            </Link>
          </nav>

          <div className="flex items-center gap-3 text-sm font-semibold">
            {session ? (
              <Link
                href="/dashboard"
                className="rounded-xl bg-orange-500 px-4 py-2.5 text-white shadow-sm hover:bg-orange-600 transition"
              >
                Ouvrir mon tableau de bord
              </Link>
            ) : (
              <>
                <Link href="/login" className="px-3 py-2 text-slate-600 hover:text-slate-900 transition">
                  Connexion
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-orange-500 px-4 py-2.5 text-white shadow-sm hover:bg-orange-600 transition"
                >
                  Obtenir une prévision
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-500 to-amber-600 text-white">
        <div className="absolute inset-0 opacity-10 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
        <div className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm">
            <CloudSun size={14} /> Prévisions photovoltaïques
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Sachez demain combien votre centrale solaire produira
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-orange-50">
            SolarOps prévoit la production de votre installation photovoltaïque à partir de la météo
            de votre ville, et vous dit quand consommer pour économiser le plus.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={session ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-orange-600 shadow-lg hover:bg-orange-50 transition"
            >
              {session ? "Voir ma prévision" : "Commencer gratuitement"}
              <ArrowRight size={18} />
            </Link>
            {!session && (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                J'ai déjà un compte
              </Link>
            )}
          </div>

          {/* Stats Hero — CORRIGÉES */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { value: "Tout le Maroc", label: "Toutes les villes via Open-Meteo" },
              { value: `+${Math.round(MODEL_STATS.skillScore * 100)} %`, label: "Plus précis que la persistance" },
              { value: "4 jours", label: "Prévision heure par heure" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 px-5 py-4 backdrop-blur-sm border border-white/15">
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-orange-100 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section id="fonctionnalites" className="scroll-mt-24 bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Tout ce qu'il faut pour piloter votre solaire
            </h2>
            <p className="mt-3 text-slate-500 max-w-xl mx-auto">
              Une interface simple, des chiffres clairs en kWh et en dirhams.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Icon size={22} />
                  </div>
                  <h3 className="mb-2 font-bold text-slate-900">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{f.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section id="comment" className="scroll-mt-24 bg-white py-20 border-t border-slate-100">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-10 text-center text-3xl font-bold tracking-tight text-slate-900">
            Comment ça marche
          </h2>
          <ol className="space-y-6">
            {[
              { t: "Décrivez votre centrale", d: "Ville, puissance en kWc, prix de votre kWh et consommation quotidienne." },
              { t: "On récupère la météo", d: "On calcule la position du soleil et l'irradiation pour chaque heure." },
              { t: "Vous recevez la prévision", d: "Production en kWh, économies en MAD et conseils pour consommer au bon moment." },
            ].map((step, i) => (
              <li key={step.t} className="flex gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-orange-500 font-bold text-white shadow-sm">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold text-slate-900">{step.t}</h3>
                  <p className="text-sm text-slate-600 mt-1">{step.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Le modèle */}
      <section id="modele" className="scroll-mt-24 bg-[#F8FAFC] py-20 border-t border-slate-100">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
              <Brain size={13} /> Intelligence artificielle & MLOps
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Un modèle mesuré et transparent
            </h2>
            <p className="mt-3 text-slate-500 max-w-2xl mx-auto">
              Random Forest entraîné sur 38 villes de référence au Maroc (Open-Meteo).
              La prévision fonctionne ensuite pour n'importe quelle ville marocaine.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Algorithme</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Random Forest</p>
              <p className="mt-1 text-xs text-slate-500">100 arbres · profondeur 10</p>
            </div>
            <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">Erreur moyenne (MAE)</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {MODEL_STATS.maeKwPer1000Kwc.toFixed(1)} <span className="text-sm font-normal text-slate-500">kW</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">pour 1 000 kWc · test {MODEL_STATS.testYear}</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Référence « comme hier »</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {MODEL_STATS.baselineMaeKwPer1000Kwc.toFixed(1)} <span className="text-sm font-normal text-slate-500">kW</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">méthode naïve de comparaison</p>
            </div>
            <div className="rounded-2xl bg-[#0F172A] p-5 text-white shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Skill Score</p>
              <p className="mt-2 text-2xl font-bold">
                {(MODEL_STATS.skillScore * 100).toFixed(1)} <span className="text-sm font-normal text-slate-400">%</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">gain par rapport à la persistance</p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              { icon: GitBranch, title: "Pipeline reproductible", desc: "Collecte Open-Meteo, nettoyage dbt/Parquet, entraînement suivi dans MLflow." },
              { icon: Activity, title: "Monitoring de dérive", desc: "Détection Evidently des changements de distribution météo pour réentraîner si besoin." },
              { icon: CheckCircle2, title: "Validation honnête", desc: "Évaluation sur l'année de test sans fuite de données, comparée à la méthode naïve." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href={session ? "/dashboard/modele" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
            >
              <Gauge size={16} className="text-orange-500" />
              Voir les métriques détaillées dans le tableau de bord
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA sombre */}
      <section className="bg-[#0F172A] text-white py-16">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Vous avez un projet solaire résidentiel ou professionnel ?
          </h2>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-300">
            Estimez gratuitement le rendement de votre installation et vos économies en dirhams.
          </p>
          <div className="mt-7">
            <Link
              href={session ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white hover:bg-orange-600 transition"
            >
              {session ? "Accéder au tableau de bord" : "Demander une analyse de production"}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B1220] text-slate-400 text-sm">
        <div className="mx-auto max-w-6xl px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-base mb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                <Sun size={16} />
              </span>
              SolarOps <span className="text-orange-400">Maroc</span>
            </div>
            <p className="text-xs leading-relaxed">
              Prévision de production solaire par intelligence artificielle pour les foyers et entreprises au Maroc.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Produit</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="#fonctionnalites" className="hover:text-white transition">Fonctionnalités</Link></li>
              <li><Link href="#comment" className="hover:text-white transition">Comment ça marche</Link></li>
              <li><Link href="#modele" className="hover:text-white transition">Le modèle IA</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Entreprise</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/login" className="hover:text-white transition">Connexion</Link></li>
              <li><Link href="/register" className="hover:text-white transition">Créer un compte</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Contact</h3>
            <ul className="space-y-2 text-xs">
              <li>Maroc</li>
              <li>contact@solarops.ma</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-5 text-center text-xs">
          © 2026 SolarOps Maroc · Projet de prévision solaire par IA
        </div>
      </footer>
    </div>
  );
}