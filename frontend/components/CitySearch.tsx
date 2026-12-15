"use client";
import { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";

type Props = {
    value: string;
    onSelect: (city: { name: string; lat: number; lng: number }) => void;
    placeholder?: string;
    color?: string;
};

export function CitySearch({ value, onSelect, placeholder = "Rechercher une ville...", color = "bg-orange-500" }: Props) {
    const [query, setQuery] = useState(value);
    const [results, setResults] = useState<any[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Recherche via Open-Meteo
    useEffect(() => {
        if (query.length < 2) {
            setResults([]);
            return;
        }

        const timer = setTimeout(() => {
            setLoading(true);
            fetch(`/api/geocode?q=${encodeURIComponent(query)}`)
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) setResults(data);
                })
                .finally(() => setLoading(false));
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    // Fermer si on clique ailleurs
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                if (!query) setQuery(value);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [query, value]);

    return (
        <div className="relative w-full" ref={wrapperRef}>
            {/* Le conteneur principal avec flex */}
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 hover:border-orange-300 transition">
                <div className={`w-2 h-2 rounded-full shrink-0 ${color}`}></div>

                {/* L'input prend tout l'espace disponible */}
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => {
                        setIsOpen(true);
                        setQuery("");
                    }}
                    placeholder={placeholder}
                    className="flex-1 bg-transparent border-none text-sm font-bold text-gray-800 focus:outline-none min-w-0"
                />

                {/* L'icône de recherche est poussée à droite */}
                <div className="shrink-0">
                    {loading ? <Loader2 size={14} className="text-gray-400 animate-spin" /> : <Search size={14} className="text-gray-400" />}
                </div>
            </div>

            {/* Menu déroulant */}
            {isOpen && (results.length > 0 || (query.length >= 2 && !loading)) && (
                <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-100 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
                    {results.length === 0 ? (
                        <div className="p-3 text-sm text-gray-500 text-center">
                            Aucune ville trouvée
                        </div>
                    ) : (
                        results.map((city) => (
                            <button
                                key={`${city.name}-${city.lat}`}
                                onClick={() => {
                                    onSelect(city);
                                    setQuery(city.name);
                                    setIsOpen(false);
                                }}
                                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition flex items-center gap-2"
                            >
                                <MapPin size={12} className="text-gray-400 shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <span className="font-semibold block truncate">{city.name}</span>
                                    {city.admin1 && <span className="text-xs text-gray-400 block truncate">({city.admin1})</span>}
                                </div>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}