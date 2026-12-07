export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed. Use POST.",
    });
  }

  const apiKey = process.env.ORS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "ORS API key is not configured on the server.",
    });
  }

  try {
    const { coordinates } = req.body || {};

    if (
      !Array.isArray(coordinates) ||
      coordinates.length !== 2 ||
      !coordinates.every(
        (point) =>
          Array.isArray(point) &&
          point.length === 2 &&
          point.every(
            (value) =>
              typeof value === "number" &&
              Number.isFinite(value)
          )
      )
    ) {
      return res.status(400).json({
        error: "Provide valid start and destination coordinates.",
      });
    }

    const validCoordinates = coordinates.every(
      ([longitude, latitude]) =>
        longitude >= -180 &&
        longitude <= 180 &&
        latitude >= -90 &&
        latitude <= 90
    );

    if (!validCoordinates) {
      return res.status(400).json({
        error: "Coordinates are outside valid geographic ranges.",
      });
    }

    const orsResponse = await fetch(
      "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",
      {
        method: "POST",
        headers: {
          Authorization: apiKey,
          "Content-Type": "application/json",
          Accept: "application/geo+json, application/json",
        },
        body: JSON.stringify({
          coordinates,
          instructions: true,
          instructions_format: "text",
          preference: "recommended",
          units: "m",
        }),
      }
    );

    const data = await orsResponse.json();

    if (!orsResponse.ok) {
      return res.status(orsResponse.status).json({
        error:
          data?.error?.message ||
          data?.error ||
          "OpenRouteService could not calculate this route.",
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error("Directions API error:", error);

    return res.status(500).json({
      error: "Unable to calculate walking directions.",
    });
  }
}