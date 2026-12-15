import { NextResponse } from "next/server";
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query || query.length < 2) {
        return NextResponse.json([]);
    }

    // On demande à Open-Meteo de chercher la ville, en filtrant sur le Maroc (MA)
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=fr&countryCode=MA`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        // On formate les résultats pour notre application
        const cities = (data.results || []).map((r: any) => ({
            name: r.name,
            lat: r.latitude,
            lng: r.longitude,
            admin1: r.admin1 // La région (ex: Tanger-Tétouan-Al Hoceima)
        }));

        return NextResponse.json(cities);
    } catch (error) {
        return NextResponse.json({ message: "Erreur de recherche." }, { status: 500 });
    }
}
