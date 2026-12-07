
import axios from "axios";

interface ORSStep {
  instruction: string;
  distance: number;
  duration: number;
  type: number;
}

interface ORSRouteResponse {
  features: {
    geometry: {
      coordinates: [number, number][];
    };
    properties: {
      summary: {
        distance: number;
        duration: number;
      };
      segments: {
        steps: ORSStep[];
      }[];
    };
  }[];
}

export interface WalkingRoute {
  coordinates: [number, number][];
  distance: number;
  duration: number;
  instructions: {
    instruction: string;
    distance: number;
    duration: number;
  }[];
}

export async function getWalkingRoute(
  start: [number, number],
  destination: [number, number]
): Promise<WalkingRoute> {
  try {
    const response = await axios.post<ORSRouteResponse>(
      "/api/directions",
      {
        coordinates: [
          [start[1], start[0]],
          [destination[1], destination[0]],
        ],
      }
    );

    const route = response.data.features?.[0];

    if (!route) {
      throw new Error("No walking route was found.");
    }

    const summary = route.properties.summary;

    const instructions =
      route.properties.segments.flatMap((segment) =>
        segment.steps.map((step) => ({
          instruction: step.instruction,
          distance: step.distance,
          duration: step.duration,
        }))
      );

    return {
      coordinates: route.geometry.coordinates.map(
        ([longitude, latitude]) => [latitude, longitude]
      ),
      distance: summary.distance,
      duration: summary.duration,
      instructions,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error ||
          "Unable to calculate walking directions. Please try again."
      );
    }

    throw error;
  }
}
