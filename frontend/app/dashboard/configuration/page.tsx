"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboard } from "../DashboardContext";
import { CitySearch } from "@/components/CitySearch";
import {
    Save, Loader2, Building2, MapPin, Zap, Wallet, Home,
    Navigation, AlertCircle, CheckCircle2
} from "lucide-react";
import {
    Card, PageHeader, btnPrimary, btnSecondary, inputClass, LoadingState
} from "@/components/DashboardUI";
import { PLANT_TYPES, type PlantTypeKey } from "@/lib/constants";

type City = { name: string; lat: number; lng: number };

export default function ConfigurationPage() {
    const { me, refreshMe, refreshForecast } = useDashboard();
    const router = useRouter();

    const [name, setName] = useState("");
    const [type, setType] = useState<PlantTypeKey>("maison");
    const [city, setCity] = useState<City | null>(null);
    const [capacity, setCapacity] = useState(3);
    const [priceKwh, setPriceKwh] = useState(1.2);
    const [dailyConsumption, setDailyConsumption] = useState(12);
    const [installCost, setInstallCost] = useState<number | "">("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [savedOk, setSavedOk] = useState(false);

    const [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [locationSource, setLocationSource] = useState<"manual" | "gps" | null>(null);

    useEffect(() => {
        if (me?.plant) {
            setName(me.plant.name);
            const rawType = (me.plant as any).type as string | undefined;
            const safeType: PlantTypeKey =
                rawType && rawType in PLANT_TYPES ? (rawType as PlantTypeKey) : "maison";
            setType(safeType);
            setCity({
                name: me.plant.city,
                lat: me.plant.latitude,
                lng: me.plant.longitude,
            });
            setCapacity(me.plant.capacityKwc);
            setPriceKwh(me.plant.priceKwh);
            setDailyConsumption(me.plant.dailyConsumptionKwh);
            setInstallCost(me.plant.installCost ?? "");
            setLoading(false);
        }
    }, [me]);

    const isDefaultConfig =
        name.trim() === "Ma centrale" &&
        city?.name === "Tanger" &&
        capacity === 3 &&
        priceKwh === 1.2 &&
        dailyConsumption === 12;

    const handleTypeChange = (newType: PlantTypeKey) => {
        setType(newType);
        const cfg = PLANT_TYPES[newType];
        if (cfg) {
            setCapacity(cfg.capacityKwc);
            setDailyConsumption(cfg.dailyConsumptionKwh);
        }
    };

    const handleSelectCity = (newCity: City) => {
        setCity(newCity);
        setLocationSource("manual");
        setLocationError(null);
    };

    const handleUseLocation = () => {
        setLocationError(null);
        if (typeof navigator === "undefined" || !navigator.geolocation) {
            setLocationError("La géolocalisation n'est pas disponible sur cet appareil.");
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const { latitude, longitude } = pos.coords;
                    const res = await fetch(
                        `/api/geocode-reverse?lat=${latitude}&lng=${longitude}`,
                        { cache: "no-store" }
                    );
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok || !data.name) {
                        setLocationError(
                            data.message ?? "Impossible de déterminer votre ville."
                        );
                        return;
                    }
                    setCity({ name: data.name, lat: latitude, lng: longitude });
                    setLocationSource("gps");
                } catch {
                    setLocationError("Impossible de joindre le service de localisation.");
                } finally {
                    setLocating(false);
                }
            },
            (err) => {
                setLocating(false);
                if (err.code === err.PERMISSION_DENIED) {
                    setLocationError(
                        "Vous avez refusé l'accès à votre position. Choisissez la ville manuellement."
                    );
                } else if (err.code === err.POSITION_UNAVAILABLE) {
                    setLocationError("Position indisponible. Choisissez la ville manuellement.");
                } else {
                    setLocationError(
                        "La localisation a expiré. Réessayez ou choisissez la ville manuellement."
                    );
                }
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
        );
    };

    const handleSave = async () => {
        setSaveError(null);
        setSavedOk(false);
        if (!city) {
            setSaveError("Veuillez sélectionner une ville pour votre centrale.");
            return;
        }
        setSaving(true);

        try {
            const res = await fetch("/api/plant", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    type,
                    city: city.name,
                    latitude: city.lat,
                    longitude: city.lng,
                    capacityKwc: capacity,
                    priceKwh,
                    dailyConsumptionKwh: dailyConsumption,
                    installCost: installCost === "" ? null : Number(installCost),
                }),
            });
            const data = await res.json().catch(() => ({}));

            if (res.ok) {
                await refreshMe();
                await refreshForecast();
                setSavedOk(true);
                setTimeout(() => router.push("/dashboard"), 800);
            } else {
                setSaveError(data.message ?? "Erreur lors de l'enregistrement.");
            }
        } catch {
            setSaveError("Impossible de joindre le serveur.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingState label="Chargement de la configuration..." />;

    return (
        <div className="min-h-full w-full bg-[#F8FAFC] pb-16">
            <PageHeader
                title="Configuration de ma centrale"
                subtitle="Ces informations servent à calculer vos prévisions et vos économies."
            />

            <div className="mx-auto max-w-4xl px-6 py-6 lg:px-8">
                {isDefaultConfig && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-orange-600 shadow-sm">
                            <MapPin size={16} />
                        </span>
                        <div>
                            <p className="font-bold">Configuration par défaut (Tanger · 3 kWc)</p>
                            <p className="mt-0.5 leading-relaxed">
                                Indiquez la <strong>ville réelle</strong> et la <strong>puissance</strong> de
                                votre centrale. La prévision est calculée à partir de ces informations — pas
                                de la position GPS de votre téléphone.
                            </p>
                        </div>
                    </div>
                )}

                <Card className="space-y-6 p-6 sm:p-8">
                    {/* Nom */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <Building2 size={16} className="text-orange-500" /> Nom de la centrale
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex : Centrale Casablanca"
                            className={inputClass}
                        />
                    </div>

                    {/* Type */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <Home size={16} className="text-orange-500" /> Type d'installation
                        </label>
                        <select
                            value={type}
                            onChange={(e) => handleTypeChange(e.target.value as PlantTypeKey)}
                            className={inputClass}
                        >
                            <option value="maison">
                                Maison ({PLANT_TYPES.maison.capacityKwc} kWc par défaut)
                            </option>
                            <option value="entreprise">
                                Petite entreprise ({PLANT_TYPES.entreprise.capacityKwc} kWc)
                            </option>
                            <option value="usine">
                                Usine ({PLANT_TYPES.usine.capacityKwc} kWc)
                            </option>
                        </select>
                    </div>

                    {/* Ville : liste + bouton GPS optionnel */}
                    <div>
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                <MapPin size={16} className="text-orange-500" /> Ville de la centrale
                            </label>
                            <button
                                type="button"
                                onClick={handleUseLocation}
                                disabled={locating}
                                className={`${btnSecondary} !px-3 !py-1.5 !text-xs`}
                            >
                                {locating ? (
                                    <Loader2 size={14} className="animate-spin" />
                                ) : (
                                    <Navigation size={14} />
                                )}
                                {locating ? "Localisation..." : "Utiliser ma position"}
                            </button>
                        </div>

                        {city && (
                            <CitySearch
                                value={city.name}
                                onSelect={handleSelectCity}
                                placeholder="Rechercher une ville du Maroc..."
                                color="bg-orange-500"
                            />
                        )}

                        {locationError && (
                            <p className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                                {locationError}
                            </p>
                        )}

                        {locationSource === "gps" && !locationError && (
                            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                                <CheckCircle2 size={14} />
                                Position GPS utilisée : {city?.name}
                            </p>
                        )}

                        <p className="mt-2 text-xs text-slate-500">
                            La prévision est calculée pour cette ville. Vous pouvez la choisir dans la liste
                            ou utiliser votre position GPS comme raccourci — mais la centrale reste liée à une ville fixe.
                        </p>
                    </div>

                    {/* Puissance et Prix */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                                <Zap size={16} className="text-orange-500" /> Puissance installée (kWc)
                            </label>
                            <input
                                type="number"
                                step="0.5"
                                min="0.5"
                                value={capacity}
                                onChange={(e) => setCapacity(Number(e.target.value))}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                                <Wallet size={16} className="text-orange-500" /> Prix du kWh (MAD)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.1"
                                value={priceKwh}
                                onChange={(e) => setPriceKwh(Number(e.target.value))}
                                className={inputClass}
                            />
                            <p className="mt-1.5 text-xs text-slate-500">
                                Utilisé pour calculer vos économies.
                            </p>
                        </div>
                    </div>

                    {/* Consommation et Coût */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Consommation par jour (kWh)
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={dailyConsumption}
                                onChange={(e) => setDailyConsumption(Number(e.target.value))}
                                className={inputClass}
                            />
                            <p className="mt-1.5 text-xs text-slate-500">
                                Visible sur votre facture.
                            </p>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Coût d'installation (MAD, facultatif)
                            </label>
                            <input
                                type="number"
                                value={installCost}
                                onChange={(e) =>
                                    setInstallCost(e.target.value === "" ? "" : Number(e.target.value))
                                }
                                className={inputClass}
                                placeholder="Ex : 36000"
                            />
                            <p className="mt-1.5 text-xs text-slate-500">
                                Sert à estimer la durée d'amortissement.
                            </p>
                        </div>
                    </div>

                    {/* Messages de sauvegarde */}
                    {saveError && (
                        <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            {saveError}
                        </p>
                    )}
                    {savedOk && (
                        <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                            <CheckCircle2 size={16} />
                            Configuration enregistrée. Redirection vers le tableau de bord…
                        </p>
                    )}

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`${btnPrimary} w-full py-3.5`}
                    >
                        {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                        {saving ? "Enregistrement..." : "Enregistrer la configuration"}
                    </button>
                </Card>
            </div>
        </div>
    );
}