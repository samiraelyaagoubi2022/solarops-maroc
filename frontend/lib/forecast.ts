import {
  ANNUAL_YIELD_KWH_PER_KWC,
  CO2_KG_PER_KWH,
  MODEL_REFERENCE_KWC,
  PERFORMANCE_RATIO,
  TIMEZONE,
} from "./constants";
import { fmt } from "./format";
import { solarZenith } from "./solar";
import type { Alert, DayForecast, HourPoint, PlantInfo } from "./types";

const FASTAPI_URL = process.env.FASTAPI_URL ?? "http://localhost:8000";

const HOURLY_VARS = [
  "shortwave_radiation",
  "temperature_2m",
  "relative_humidity_2m",
  "surface_pressure",
  "cloud_cover",
  "cloud_cover_low",
  "cloud_cover_mid",
  "cloud_cover_high",
  "wind_speed_10m",
  "wind_direction_10m",
];

export class ForecastError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

// ---------------------------------------------------------------------------
// Dates locales (Maroc)
// ---------------------------------------------------------------------------
const localFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

export function localParts(d: Date): { date: string; hour: number } {
  const parts: Record<string, string> = {};
  for (const p of localFormatter.formatToParts(d)) parts[p.type] = p.value;
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

const weekdayLong = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "UTC" });
const weekdayShort = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
});

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ---------------------------------------------------------------------------
// Open-Meteo
// ---------------------------------------------------------------------------
type Hourly = Record<string, (number | null)[] | string[]>;

async function fetchHourly(
  lat: number,
  lon: number,
  pastDays: number,
  forecastDays: number,
  variables: string[] = HOURLY_VARS
): Promise<Hourly> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("hourly", variables.join(","));
  url.searchParams.set("timezone", "GMT");
  url.searchParams.set("past_days", String(pastDays));
  url.searchParams.set("forecast_days", String(forecastDays));

  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store" });
  } catch {
    throw new ForecastError("Le service météo (Open-Meteo) est injoignable.");
  }
  if (!res.ok) throw new ForecastError("Le service météo (Open-Meteo) a renvoyé une erreur.");
  const json = await res.json();
  if (!json.hourly) throw new ForecastError("Réponse météo inattendue.");
  return json.hourly as Hourly;
}

function num(series: Hourly, name: string, i: number, fallback = 0): number {
  const v = (series[name] as (number | null)[] | undefined)?.[i];
  return typeof v === "number" ? v : fallback;
}

// ---------------------------------------------------------------------------
// Prévision de base (pour une centrale de référence de 1000 kWc)
// ---------------------------------------------------------------------------
export type BaseHour = {
  time: string;
  date: string;
  hour: number;
  kw: number;
  low: number;
  high: number;
  cloud: number;
  temp: number;
};

type Prediction = { kw: number; low: number; high: number };

async function predictBatch(rows: Record<string, number>[]): Promise<Prediction[]> {
  if (rows.length === 0) return [];
  let res: Response;
  try {
    res = await fetch(`${FASTAPI_URL}/predict_batch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows }),
      cache: "no-store",
    });
  } catch {
    throw new ForecastError(
      "Le service de prévision est injoignable. Vérifiez que l'API FastAPI tourne sur le port 8000."
    );
  }
  if (!res.ok) {
    throw new ForecastError(
      "Le service de prévision a renvoyé une erreur. Avez-vous mis à jour api.py (route /predict_batch) ?"
    );
  }
  const data = await res.json();
  return data.predictions as Prediction[];
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; hours: BaseHour[] }>();

export async function getBaseForecast(lat: number, lon: number): Promise<BaseHour[]> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.hours;

  const h = await fetchHourly(lat, lon, 2, 5);
  const times = h.time as string[];
  const today = localParts(new Date()).date;

  type Candidate = { i: number; time: Date; date: string; hour: number };
  const candidates: Candidate[] = [];
  for (let i = 24; i < times.length; i++) {
    const time = new Date(`${times[i]}:00Z`);
    const { date, hour } = localParts(time);
    if (date >= today) candidates.push({ i, time, date, hour });
  }
  const allowedDates = [...new Set(candidates.map((c) => c.date))].slice(0, 4);
  const selected = candidates.filter((c) => allowedDates.includes(c.date));

  const features: Record<string, number>[] = [];
  const dayIndexes: number[] = [];
  selected.forEach((c, k) => {
    const center = new Date(c.time.getTime() - 30 * 60 * 1000);
    const zenith = solarZenith(center, lat, lon);
    const clearSky = Math.max(0, Math.cos((zenith * Math.PI) / 180));
    if (clearSky <= 0) return;

    const utcHour = c.time.getUTCHours();
    const month = c.time.getUTCMonth() + 1;
    features.push({
      hour_sin: Math.sin((2 * Math.PI * utcHour) / 24),
      hour_cos: Math.cos((2 * Math.PI * utcHour) / 24),
      month_sin: Math.sin((2 * Math.PI * month) / 12),
      month_cos: Math.cos((2 * Math.PI * month) / 12),
      radiation_lag_24h: num(h, "shortwave_radiation", c.i - 24),
      solar_zenith: zenith,
      clear_sky_proxy: clearSky,
      temperature_2m: num(h, "temperature_2m", c.i),
      relative_humidity_2m: num(h, "relative_humidity_2m", c.i),
      surface_pressure: num(h, "surface_pressure", c.i, 1010),
      cloud_cover: num(h, "cloud_cover", c.i),
      cloud_cover_low: num(h, "cloud_cover_low", c.i),
      cloud_cover_mid: num(h, "cloud_cover_mid", c.i),
      cloud_cover_high: num(h, "cloud_cover_high", c.i),
      wind_speed_10m: num(h, "wind_speed_10m", c.i),
      wind_direction_10m: num(h, "wind_direction_10m", c.i),
    });
    dayIndexes.push(k);
  });

  const predictions = await predictBatch(features);
  const byIndex = new Map<number, Prediction>();
  dayIndexes.forEach((k, n) => byIndex.set(k, predictions[n]));

  const hours: BaseHour[] = selected.map((c, k) => {
    const p = byIndex.get(k);
    return {
      time: c.time.toISOString(),
      date: c.date,
      hour: c.hour,
      kw: p ? Math.max(0, p.kw) : 0,
      low: p ? Math.max(0, p.low) : 0,
      high: p ? Math.max(0, p.high) : 0,
      cloud: num(h, "cloud_cover", c.i),
      temp: num(h, "temperature_2m", c.i),
    };
  });

  cache.set(key, { at: Date.now(), hours });
  return hours;
}

// ---------------------------------------------------------------------------
// Production "réelle" estimée (rayonnement observé) pour comparer aux prévisions
// ---------------------------------------------------------------------------
export async function getActualsPerKwc(lat: number, lon: number): Promise<Map<string, number>> {
  const h = await fetchHourly(lat, lon, 7, 1, ["shortwave_radiation"]);
  const times = h.time as string[];
  const sums = new Map<string, { total: number; count: number }>();
  for (let i = 0; i < times.length; i++) {
    const { date } = localParts(new Date(`${times[i]}:00Z`));
    const entry = sums.get(date) ?? { total: 0, count: 0 };
    entry.total += (num(h, "shortwave_radiation", i) / 1000) * PERFORMANCE_RATIO;
    entry.count += 1;
    sums.set(date, entry);
  }
  const result = new Map<string, number>();
  for (const [date, { total, count }] of sums) {
    if (count === 24) result.set(date, total);
  }
  return result;
}

// ---------------------------------------------------------------------------
// Construction des jours, alertes, rentabilité
// ---------------------------------------------------------------------------
function bestWindow(hours: HourPoint[]): DayForecast["bestWindow"] {
  let best = -1;
  let bestSum = 0;
  for (let i = 0; i <= hours.length - 3; i++) {
    const s = hours[i].kw + hours[i + 1].kw + hours[i + 2].kw;
    if (s > bestSum) {
      bestSum = s;
      best = i;
    }
  }
  if (best < 0) return null;
  return { startHour: hours[best].hour, endHour: hours[best + 2].hour + 1, kwh: bestSum };
}

export function buildDays(base: BaseHour[], plant: PlantInfo): DayForecast[] {
  const scale = plant.capacityKwc / MODEL_REFERENCE_KWC;
  const dates = [...new Set(base.map((b) => b.date))];

  return dates.map((date, index) => {
    const hours: HourPoint[] = base
      .filter((b) => b.date === date)
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((b) => ({
        hour: b.hour,
        time: b.time,
        kw: b.kw * scale,
        low: b.low * scale,
        high: b.high * scale,
        cloud: b.cloud,
        temp: b.temp,
      }));

    const energyKwh = hours.reduce((s, x) => s + x.kw, 0);
    const energyLowKwh = hours.reduce((s, x) => s + x.low, 0);
    const energyHighKwh = hours.reduce((s, x) => s + x.high, 0);

    let peak = hours[0];
    for (const x of hours) if (x.kw > peak.kw) peak = x;

    const daylight = hours.filter((x) => x.kw > 0);
    const avgCloud = daylight.length
      ? daylight.reduce((s, x) => s + x.cloud, 0) / daylight.length
      : 0;

    const d = new Date(`${date}T12:00:00Z`);
    return {
      date,
      label: index === 0 ? "Aujourd'hui" : index === 1 ? "Demain" : capitalize(weekdayLong.format(d)),
      shortLabel: capitalize(weekdayShort.format(d)),
      hours,
      energyKwh,
      energyLowKwh,
      energyHighKwh,
      peakKw: peak.kw,
      peakHour: peak.hour,
      peakPctOfCapacity: (peak.kw / plant.capacityKwc) * 100,
      bestWindow: bestWindow(hours),
      avgCloud,
      maxTemp: Math.max(...hours.map((x) => x.temp)),
      savingsMad: energyKwh * plant.priceKwh,
      co2Kg: energyKwh * CO2_KG_PER_KWH,
      coveragePct: Math.min(100, (energyKwh / plant.dailyConsumptionKwh) * 100),
    };
  });
}

export function buildAlerts(days: DayForecast[]): Alert[] {
  const alerts: Alert[] = [];
  const [today, tomorrow] = days;

  if (today && tomorrow && today.energyKwh > 0.5) {
    const change = ((tomorrow.energyKwh - today.energyKwh) / today.energyKwh) * 100;
    if (change <= -25) {
      alerts.push({
        id: "drop",
        level: "warning",
        title: "Production en baisse demain",
        message: `Demain : ${fmt(Math.abs(change), 0)} % de moins qu'aujourd'hui (nuages en moyenne à ${fmt(tomorrow.avgCloud, 0)} %). Prévoyez de décaler les gros consommateurs à aujourd'hui.`,
      });
    } else if (change >= 20) {
      alerts.push({
        id: "rise",
        level: "success",
        title: "Journée plus ensoleillée demain",
        message: `Demain : ${fmt(change, 0)} % de production en plus qu'aujourd'hui.`,
      });
    }
  }

  if (tomorrow?.bestWindow && tomorrow.energyKwh > 0.5) {
    const w = tomorrow.bestWindow;
    alerts.push({
      id: "window",
      level: "info",
      title: "Meilleur créneau demain",
      message: `Lancez chauffe-eau, pompe ou lave-linge entre ${w.startHour}h et ${w.endHour}h : c'est là que la production est la plus forte.`,
    });
  }

  if (tomorrow && tomorrow.energyKwh > 0.5) {
    alerts.push({
      id: "peak",
      level: "info",
      title: "Pic de production demain",
      message: `${fmt(tomorrow.peakKw)} kW vers ${tomorrow.peakHour}h, soit ${fmt(tomorrow.peakPctOfCapacity, 0)} % de la puissance installée.`,
    });
  }

  const hot = days.slice(0, 2).find((d) => d.maxTemp >= 38);
  if (hot) {
    alerts.push({
      id: "heat",
      level: "warning",
      title: "Forte chaleur annoncée",
      message: `${fmt(hot.maxTemp, 0)} °C prévus ${hot.label.toLowerCase()} : les panneaux chauds perdent un peu de rendement.`,
    });
  }

  return alerts.slice(0, 4);
}

export function annualSavings(plant: PlantInfo): number {
  return plant.capacityKwc * ANNUAL_YIELD_KWH_PER_KWC * plant.priceKwh;
}

export function paybackYears(plant: PlantInfo): number | null {
  if (!plant.installCost || plant.installCost <= 0) return null;
  const yearly = annualSavings(plant);
  return yearly > 0 ? plant.installCost / yearly : null;
}

// ---------------------------------------------------------------------------
// NOUVELLE FONCTION : Projection des économies mensuelles
// ---------------------------------------------------------------------------
export function getMonthlyProjection(plant: PlantInfo, todayEnergyKwh: number) {
  // Coefficients saisonniers pour le Maroc (basés sur l'irradiation moyenne)
  // 1.0 = mois moyen, >1 = mois ensoleillé, <1 = mois nuageux
  const monthlyCoefficients = [
    { month: "Jan", coef: 0.75, days: 31 },
    { month: "Fév", coef: 0.85, days: 28 },
    { month: "Mar", coef: 1.00, days: 31 },
    { month: "Avr", coef: 1.10, days: 30 },
    { month: "Mai", coef: 1.20, days: 31 },
    { month: "Juin", coef: 1.25, days: 30 },
    { month: "Juil", coef: 1.30, days: 31 },
    { month: "Août", coef: 1.25, days: 31 },
    { month: "Sep", coef: 1.15, days: 30 },
    { month: "Oct", coef: 1.00, days: 31 },
    { month: "Nov", coef: 0.85, days: 30 },
    { month: "Déc", coef: 0.70, days: 31 },
  ];

  const currentMonth = new Date().getMonth();

  return monthlyCoefficients.map((m, index) => {
    // On extrapole l'énergie mensuelle à partir de l'énergie d'aujourd'hui
    // On suppose que l'énergie d'aujourd'hui est représentative du mois en cours
    const dailyAverage = todayEnergyKwh;
    const monthlyEnergy = dailyAverage * m.days * m.coef;

    return {
      month: m.month,
      savings: monthlyEnergy * plant.priceKwh,
      energy: monthlyEnergy,
      isCurrent: index === currentMonth,
    };
  });
}