export type AlertLevel = "info" | "warning" | "success";

export type Alert = {
  id: string;
  level: AlertLevel;
  title: string;
  message: string;
};

export type HourPoint = {
  hour: number; // heure locale (Maroc)
  time: string; // ISO UTC
  kw: number;
  low: number;
  high: number;
  cloud: number;
  temp: number;
};

export type DayForecast = {
  date: string;
  label: string;
  shortLabel: string;
  hours: HourPoint[];
  energyKwh: number;
  energyLowKwh: number;
  energyHighKwh: number;
  peakKw: number;
  peakHour: number;
  peakPctOfCapacity: number;
  bestWindow: { startHour: number; endHour: number; kwh: number } | null;
  avgCloud: number;
  maxTemp: number;
  savingsMad: number;
  co2Kg: number;
  coveragePct: number;
};

export type PlantInfo = {
  name: string;
  type: string;
  city: string;
  latitude: number;
  longitude: number;
  capacityKwc: number;
  priceKwh: number;
  dailyConsumptionKwh: number;
  installCost: number | null;
  remindersEnabled?: boolean;
};

export type MeResponse = {
  user: { name: string; email: string };
  plant: PlantInfo;
};

export type ForecastResponse = {
  generatedAt: string;
  currentHour: number;
  days: DayForecast[];
  alerts: Alert[];
  annualSavingsMad: number;
  paybackYears: number | null;
};

export type HistoryRow = {
  day: string;
  predictedKwh: number;
  actualKwh: number | null;
  errorPct: number | null;
};

export type HistoryResponse = {
  rows: HistoryRow[];
  meanAbsErrorPct: number | null;
  compared: number;
};