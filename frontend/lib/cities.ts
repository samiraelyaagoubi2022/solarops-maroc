export type Potential = "high" | "medium" | "low";

export type City = { name: string; lat: number; lng: number; potential: Potential };

export const CITIES: City[] = [
  { name: "Ouarzazate", lat: 30.9335, lng: -6.937, potential: "high" },
  { name: "Laayoune", lat: 27.1253, lng: -13.1625, potential: "high" },
  { name: "Dakhla", lat: 23.6848, lng: -15.958, potential: "high" },
  { name: "Tanger", lat: 35.7595, lng: -5.834, potential: "low" },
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
  { name: "Guelmim", lat: 28.987, lng: -10.0574, potential: "high" },
  { name: "Essaouira", lat: 31.5085, lng: -9.7595, potential: "medium" },
  { name: "Errachidia", lat: 31.9314, lng: -4.4245, potential: "high" },
  { name: "Taza", lat: 34.2133, lng: -4.0103, potential: "low" },
  { name: "Tan-Tan", lat: 28.438, lng: -11.1026, potential: "high" },
  { name: "Berkane", lat: 34.9199, lng: -2.3199, potential: "low" },
  { name: "Sidi Slimane", lat: 34.226, lng: -5.7069, potential: "low" },
  { name: "Tiznit", lat: 29.6974, lng: -9.7316, potential: "high" },
  { name: "Taroudant", lat: 30.4703, lng: -8.8765, potential: "high" },
  { name: "Khenifra", lat: 32.9394, lng: -5.6675, potential: "medium" },
  { name: "Azrou", lat: 33.4342, lng: -5.2215, potential: "medium" },
  { name: "Midelt", lat: 32.6852, lng: -4.7447, potential: "high" },
  { name: "Figuig", lat: 32.109, lng: -1.2286, potential: "high" },
  { name: "Zagora", lat: 30.3324, lng: -5.8372, potential: "high" },
  { name: "Tata", lat: 29.7484, lng: -7.9753, potential: "high" },
  { name: "Assa", lat: 28.6086, lng: -9.4298, potential: "high" },
  { name: "Sidi Ifni", lat: 29.3797, lng: -10.173, potential: "high" },
];

export function findCity(name: string): City | undefined {
  return CITIES.find((c) => c.name === name);
}
