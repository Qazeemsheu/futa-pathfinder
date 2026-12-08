
import axios from "axios";
import { CampusLocation } from "../data/locations";

export interface AssistantReply {
  answer: string;
  interactionId?: string;
}

export async function sendAssistantMessage(
  message: string,
  previousInteractionId?: string,
  locations: CampusLocation[] = []
): Promise<AssistantReply> {
  try {
    const response = await axios.post<AssistantReply>(
      "/api/assistant",
      {
        message,
        previousInteractionId,
        locations,
      },
      {
        timeout: 45000,
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new Error(
          "The AI assistant is taking too long. Please try again."
        );
      }

      throw new Error(
        error.response?.data?.error ||
          "Unable to reach the AI assistant. Please try again."
      );
    }

    throw new Error("Something went wrong. Please try again.");
  }
}
