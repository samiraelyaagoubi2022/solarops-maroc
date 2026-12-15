"use client";
import { useEffect, useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import Link from "next/link";

export function ConfigToast() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // On vérifie si l'utilisateur a déjà vu le message dans cette session
        const hasSeenToast = sessionStorage.getItem("solarops_config_toast_seen");

        // Si c'est la première fois, on l'affiche
        if (!hasSeenToast) {
            setIsVisible(true);

            // On enregistre qu'il l'a vu (pour ne plus l'afficher)
            sessionStorage.setItem("solarops_config_toast_seen", "true");

            // On le cache automatiquement après 6 secondes
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 6000);

            return () => clearTimeout(timer);
        }
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div className="bg-orange-50 border border-orange-200 shadow-xl rounded-xl p-4 flex items-start gap-3 max-w-md">
                <AlertTriangle className="text-orange-500 shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                    <h4 className="font-bold text-orange-900 text-sm">Configuration incomplète</h4>
                    <p className="text-orange-700 text-xs mt-1">
                        La prévision utilise les valeurs par défaut (Tanger, 3 kWc).
                    </p>
                    <Link href="/dashboard/configuration" className="text-orange-700 font-bold text-xs mt-2 inline-block hover:underline">
                        Configurer la centrale &rarr;
                    </Link>
                </div>
                <button onClick={() => setIsVisible(false)} className="text-orange-400 hover:text-orange-700 transition p-1">
                    <X size={18} />
                </button>
            </div>
        </div>
    );
}