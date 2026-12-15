"use client";
import { ReactNode, createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ForecastResponse, MeResponse } from "@/lib/types";

type DashboardState = {
  me: MeResponse | null;
  forecast: ForecastResponse | null;
  loadingMe: boolean;
  loadingForecast: boolean;
  forecastError: string | null;
  gps: { lat: number; lng: number } | null;
  refreshMe: () => Promise<void>;
  refreshForecast: () => Promise<void>;
  refreshAll: () => Promise<void>;
};

const DashboardContext = createContext<DashboardState | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);
  const [loadingForecast, setLoadingForecast] = useState(true);
  const [forecastError, setForecastError] = useState<string | null>(null);
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);

  // 1. Demande de GPS (au chargement du dashboard)
  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => {
          console.log("GPS refusé ou indisponible :", err);
        }
      );
    }
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) setMe(await res.json());
    } finally {
      setLoadingMe(false);
    }
  }, [router]);

  const refreshForecast = useCallback(async () => {
    setLoadingForecast(true);
    setForecastError(null);
    try {
      // On ajoute les coordonnées GPS à l'URL si on les a
      const url = new URL("/api/forecast", window.location.origin);
      if (gps) {
        url.searchParams.set("lat", String(gps.lat));
        url.searchParams.set("lng", String(gps.lng));
      }

      const res = await fetch(url.toString(), { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Erreur inconnue.");
      setForecast(json);
    } catch (e) {
      setForecastError(e instanceof Error ? e.message : "Erreur inconnue.");
    } finally {
      setLoadingForecast(false);
    }
  }, [router, gps]);

  const refreshAll = useCallback(async () => {
    await refreshMe();
    await refreshForecast();
  }, [refreshMe, refreshForecast]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  // On ne rafraîchit la prévision que quand le GPS change (et qu'il est prêt)
  useEffect(() => {
    if (gps) {
      refreshForecast();
    }
  }, [gps, refreshForecast]);

  return (
    <DashboardContext.Provider
      value={{ me, forecast, loadingMe, loadingForecast, forecastError, gps, refreshMe, refreshForecast, refreshAll }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardState {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard doit être utilisé dans DashboardProvider");
  return ctx;
}