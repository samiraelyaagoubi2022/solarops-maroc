"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2, Info, MapPin } from "lucide-react";
import { Card, PageHeader } from "@/components/DashboardUI";
import { useDashboard } from "../DashboardContext";

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });
const Circle = dynamic(() => import("react-leaflet").then((m) => m.Circle), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false });

const CITIES = [
    { name: "Ouarzazate", lat: 30.9335, lng: -6.9370, potential: "high" },
    { name: "Laayoune", lat: 27.1253, lng: -13.1625, potential: "high" },
    { name: "Dakhla", lat: 23.6848, lng: -15.9580, potential: "high" },
    { name: "Tanger", lat: 35.7595, lng: -5.8340, potential: "low" },
    { name: "Al Hoceima", lat: 35.2517, lng: -3.9372, potential: "low" },
    { name: "Rabat", lat: 34.0209, lng: -6.8416, potential: "low" },
    { name: "Casablanca", lat: 33.5731, lng: -7.5898, potential: "low" },
    { name: "Marrakech", lat: 31.6295, lng: -7.9811, potential: "medium" },
    { name: "Agadir", lat: 30.4278, lng: -9.5981, potential: "high" },
    { name: "Fes", lat: 34.0331, lng: -5.0003, potential: "low" },
    { name: "Meknes", lat: 33.8935, lng: -5.5473, potential: "low" },
    { name: "Oujda", lat: 34.6814, lng: -1.9086, potential: "low" },
    { name: "Tetouan", lat: 35.5889, lng: -5.3626, potential: "low" },
    { name: "Safi", lat: 32.2994, lng: -9.2372, potential: "medium" },
    { name: "El Jadida", lat: 33.2316, lng: -8.5007, potential: "low" },
    { name: "Beni Mellal", lat: 32.3373, lng: -6.3498, potential: "medium" },
    { name: "Nador", lat: 35.1681, lng: -2.9287, potential: "low" },
    { name: "Khouribga", lat: 32.8811, lng: -6.9063, potential: "medium" },
    { name: "Settat", lat: 33.0018, lng: -7.6166, potential: "low" },
    { name: "Larache", lat: 35.1932, lng: -6.1557, potential: "low" },
    { name: "Guelmim", lat: 28.9870, lng: -10.0574, potential: "high" },
    { name: "Essaouira", lat: 31.5085, lng: -9.7595, potential: "medium" },
    { name: "Errachidia", lat: 31.9314, lng: -4.4245, potential: "high" },
    { name: "Taza", lat: 34.2133, lng: -4.0103, potential: "low" },
    { name: "Tan-Tan", lat: 28.4380, lng: -11.1026, potential: "high" },
    { name: "Berkane", lat: 34.9199, lng: -2.3199, potential: "low" },
    { name: "Sidi Slimane", lat: 34.2260, lng: -5.7069, potential: "low" },
    { name: "Tiznit", lat: 29.6974, lng: -9.7316, potential: "high" },
    { name: "Taroudant", lat: 30.4703, lng: -8.8765, potential: "high" },
    { name: "Khenifra", lat: 32.9394, lng: -5.6675, potential: "medium" },
    { name: "Azrou", lat: 33.4342, lng: -5.2215, potential: "medium" },
    { name: "Midelt", lat: 32.6852, lng: -4.7447, potential: "high" },
    { name: "Figuig", lat: 32.1090, lng: -1.2286, potential: "high" },
    { name: "Zagora", lat: 30.3324, lng: -5.8372, potential: "high" },
    { name: "Tata", lat: 29.7484, lng: -7.9753, potential: "high" },
    { name: "Assa", lat: 28.6086, lng: -9.4298, potential: "high" },
    { name: "Sidi Ifni", lat: 29.3797, lng: -10.1730, potential: "high" },
];

export default function CartePage() {
    const { me } = useDashboard();
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [mapReady, setMapReady] = useState(false);
    const [customIcon, setCustomIcon] = useState<any>(null);
    const [plantIcon, setPlantIcon] = useState<any>(null);

    useEffect(() => {
        import("leaflet/dist/leaflet.css");
        setMapReady(true);

        const L = require("leaflet");
        setCustomIcon(
            new L.Icon({
                iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
            })
        );

        // Petit marqueur orange pour la centrale de l'utilisateur
        setPlantIcon(
            L.divIcon({
                className: "",
                html: `<div style="width:18px;height:18px;border-radius:50%;background:#F97316;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
                iconSize: [18, 18],
                iconAnchor: [9, 9],
            })
        );

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => console.log("GPS refusé")
            );
        }
    }, []);

    const getColor = (potential: string) => {
        if (potential === "high") return "#F97316";
        if (potential === "medium") return "#F59E0B";
        return "#0F172A";
    };

    const plantCenter =
        me?.plant && Number.isFinite(me.plant.latitude) && Number.isFinite(me.plant.longitude)
            ? { lat: me.plant.latitude, lng: me.plant.longitude, name: me.plant.city }
            : null;

    const center = plantCenter || location || { lat: 31.7917, lng: -7.0926 };

    return (
        <div className="min-h-full w-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Carte du potentiel solaire"
                subtitle="Zones les plus productives du Maroc. Survolez un cercle pour le détail."
            />

            <div className="w-full space-y-4 px-6 py-6 lg:px-8">
                <Card className="relative z-0 h-[600px] overflow-hidden">
                    {mapReady && customIcon ? (
                        <MapContainer
                            center={[center.lat, center.lng]}
                            zoom={6}
                            style={{ height: "100%", width: "100%" }}
                        >
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            />

                            {/* Centrale configurée (orange) */}
                            {plantCenter && plantIcon && (
                                <Marker position={[plantCenter.lat, plantCenter.lng]} icon={plantIcon} />
                            )}

                            {/* Position GPS de l'utilisateur (marqueur bleu) */}
                            {location && <Marker position={[location.lat, location.lng]} icon={customIcon} />}

                            {/* Cercles de potentiel par ville */}
                            {CITIES.map((city, index) => (
                                <Circle
                                    key={index}
                                    center={[city.lat, city.lng]}
                                    radius={25000}
                                    pathOptions={{
                                        color: getColor(city.potential),
                                        fillColor: getColor(city.potential),
                                        fillOpacity: 0.28,
                                        weight: 1.5,
                                    }}
                                />
                            ))}
                        </MapContainer>
                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-400">
                            <Loader2 className="mr-2 animate-spin text-orange-500" /> Chargement de la carte...
                        </div>
                    )}
                </Card>

                {/* Légende + note */}
                <div className="w-full rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-slate-600">
                        <span className="flex items-center gap-2">
                            <span className="h-3.5 w-3.5 rounded-full bg-[#F97316]" /> Fort (Sud)
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="h-3.5 w-3.5 rounded-full bg-[#F59E0B]" /> Moyen (Centre)
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="h-3.5 w-3.5 rounded-full bg-[#0F172A]" /> Faible (Nord)
                        </span>

                        <span className="flex items-center gap-2 border-l border-slate-200 pl-5">
                            <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white bg-orange-500 shadow" />
                            Votre centrale
                            {plantCenter && (
                                <span className="font-normal text-slate-500">· {plantCenter.name}</span>
                            )}
                        </span>

                        {location && (
                            <span className="flex items-center gap-2">
                                <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#3B82F6]" />
                                Votre position GPS
                            </span>
                        )}
                    </div>

                    <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
                        <Info size={12} className="mt-0.5 shrink-0" />
                        Le marqueur bleu correspond à votre position actuelle et n’affecte pas la ville
                        de la centrale. La prévision est toujours calculée pour la ville enregistrée
                        dans la configuration{plantCenter ? ` (${plantCenter.name})` : ""}.
                    </p>
                </div>
            </div>
        </div>
    );
}