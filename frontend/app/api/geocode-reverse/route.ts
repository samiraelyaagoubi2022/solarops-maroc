import { NextResponse } from "next/server";
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat"));
    const lng = Number(searchParams.get("lng"));

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return NextResponse.json({ message: "Coordonnées invalides." }, { status: 400 });
    }

    try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&accept-language=fr&zoom=10`;
        const res = await fetch(url, {
            headers: {
                "User-Agent": "SolarOpsMaroc/1.0 (contact@solarops.ma)",
                "Accept": "application/json",
            },
            cache: "no-store",
        });

        if (!res.ok) {
            return NextResponse.json(
                { message: "Service de localisation indisponible." },
                { status: 502 }
            );
        }

        const data = await res.json();
        const addr = data.address ?? {};

        const cityName =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            addr.county ||
            addr.state ||
            data.display_name?.split(",")[0]?.trim() ||
            "Position actuelle";

        return NextResponse.json({
            name: cityName,
            lat,
            lng,
            admin1: addr.state ?? null,
            country: addr.country ?? null,
        });
    } catch (error) {
        console.error("geocode-reverse:", error);
        return NextResponse.json({ message: "Erreur de localisation." }, { status: 500 });
    }
}
