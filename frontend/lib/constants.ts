export const TIMEZONE = "Africa/Casablanca";

// Le modèle a été entraîné pour une centrale de référence de 1000 kWc (PR 0,85)
export const MODEL_REFERENCE_KWC = 1000;
export const PERFORMANCE_RATIO = 0.85;

// Hypothèses utilisées pour les estimations (à afficher comme telles dans l'interface)
export const CO2_KG_PER_KWH = 0.7;
export const ANNUAL_YIELD_KWH_PER_KWC = 1700;

// Résultats du notebook 02_modelisation (test sur 2024, 38 villes pvlib)
export const MODEL_STATS = {
  skillScore: 0.4528,
  maeKwPer1000Kwc: 13.12,
  baselineMaeKwPer1000Kwc: 23.98,
  testYear: 2024,
};

export const PLANT_TYPES = {
  maison: { label: "Maison", capacityKwc: 3, dailyConsumptionKwh: 12 },
  entreprise: { label: "Petite entreprise", capacityKwc: 50, dailyConsumptionKwh: 150 },
  usine: { label: "Usine", capacityKwc: 500, dailyConsumptionKwh: 1800 },
} as const;

export type PlantTypeKey = keyof typeof PLANT_TYPES;