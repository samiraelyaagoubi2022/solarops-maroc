"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DashboardProvider, useDashboard } from "./DashboardContext";
import {
    LayoutDashboard, Bell, Map, ArrowLeftRight, Wallet, History,
    Droplets, CalendarClock, FileText, Cpu, Settings, User, LifeBuoy,
    Sun, Menu, X, LogOut, ChevronRight
} from "lucide-react";

const NAV = [
    { href: "/dashboard", label: "Vue d'ensemble", icon: LayoutDashboard },
    { href: "/dashboard/alertes", label: "Alertes", icon: Bell },
    { href: "/dashboard/carte", label: "Carte du Maroc", icon: Map },
    { href: "/dashboard/comparateur", label: "Comparateur", icon: ArrowLeftRight },
    { href: "/dashboard/economies", label: "Économies", icon: Wallet },
    { href: "/dashboard/historique", label: "Historique", icon: History },
    { href: "/dashboard/entretien", label: "Entretien", icon: Droplets },
    { href: "/dashboard/planificateur", label: "Planificateur", icon: CalendarClock },
    { href: "/dashboard/rapports", label: "Rapports", icon: FileText },
    { href: "/dashboard/modele", label: "Le modèle IA", icon: Cpu },
];

const NAV_BOTTOM = [
    { href: "/dashboard/configuration", label: "Configuration", icon: Settings },
    { href: "/dashboard/compte", label: "Mon compte", icon: User },
    { href: "/dashboard/aide", label: "Aide", icon: LifeBuoy },
];

function DashboardShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { me } = useDashboard();
    const [open, setOpen] = useState(false);

    const logout = async () => {
        await fetch("/api/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    };

    const NavLink = ({ item }: { item: (typeof NAV)[number] }) => {
        const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
            <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active
                        ? "bg-orange-50 text-orange-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
            >
                <Icon size={18} className={active ? "text-orange-600" : "text-slate-400"} />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight size={14} className="text-orange-500" />}
            </Link>
        );
    };

    return (
        /* h-screen + overflow-hidden : la page racine ne défile jamais */
        <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC] text-slate-900">
            {/* Overlay mobile */}
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            {/* Sidebar : fixe en hauteur, ne défile pas avec le contenu */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r border-slate-200/80 bg-white transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-5 py-4">
                    <Link href="/dashboard" className="flex items-center gap-2.5 font-bold tracking-tight">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
                            <Sun size={19} />
                        </span>
                        <span>
                            SolarOps <span className="text-orange-500">Maroc</span>
                        </span>
                    </Link>
                    <button
                        onClick={() => setOpen(false)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
                    >
                        <X size={18} />
                    </button>
                </div>

                <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
                    <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Pilotage
                    </p>
                    {NAV.map((item) => (
                        <NavLink key={item.href} item={item} />
                    ))}

                    <p className="mb-2 mt-6 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Compte
                    </p>
                    {NAV_BOTTOM.map((item) => (
                        <NavLink key={item.href} item={item} />
                    ))}
                </nav>

                <div className="shrink-0 border-t border-slate-200/80 p-4">
                    {me && (
                        <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white">
                                {me.user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-slate-800">{me.user.name}</p>
                                <p className="truncate text-xs text-slate-500">
                                    {me.plant.city} · {me.plant.capacityKwc} kWc
                                </p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={16} /> Déconnexion
                    </button>
                </div>
            </aside>

            {/* Colonne principale : seule cette zone défile */}
            <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
                <header className="flex shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
                    <button
                        onClick={() => setOpen(true)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                    >
                        <Menu size={20} />
                    </button>
                    <span className="flex items-center gap-2 text-sm font-bold">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500 text-white">
                            <Sun size={14} />
                        </span>
                        SolarOps Maroc
                    </span>
                    <Link href="/dashboard/compte" className="rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                        {me?.user.name?.charAt(0).toUpperCase() ?? "?"}
                    </Link>
                </header>

                {/* overflow-y-auto + overflow-x-hidden : scroll vertical dans main,
                    et aucun débordement horizontal ne peut pousser la sidebar */}
                <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <DashboardProvider>
            <DashboardShell>{children}</DashboardShell>
        </DashboardProvider>
    );
}