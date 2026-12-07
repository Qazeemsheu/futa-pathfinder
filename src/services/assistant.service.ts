import axios from "axios";

export interface AssistantReply {
  answer: string;
  interactionId?: string;
}

export async function sendAssistantMessage(
  message: string,
  previousInteractionId?: string
): Promise<AssistantReply> {
  try {
    const response = await axios.post<AssistantReply>(
      "/api/assistant",
      {
        message,
        previousInteractionId,
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error ||
          "Unable to reach the AI assistant. Please try again."
      );
    }

    throw new Error("Something went wrong. Please try again.");
  }
}