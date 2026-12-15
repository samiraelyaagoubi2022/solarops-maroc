import { getSession } from "./session";
import { prisma } from "./prisma";

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { plant: true }
  });

  return user;
}

export function toPlantInfo(plant: any) {
  return {
    name: plant.name,
    city: plant.city,
    latitude: plant.latitude,
    longitude: plant.longitude,
    capacityKwc: plant.capacityKwc,
    priceKwh: plant.priceKwh,
    dailyConsumptionKwh: plant.dailyConsumptionKwh,
    installCost: plant.installCost,
  };
}