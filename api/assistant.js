const SYSTEM_INSTRUCTION = `
You are FUTA Pathfinder AI Assistant.

You help students, visitors, staff, and new students of the
Federal University of Technology, Akure (FUTA), Nigeria.

Your responsibilities:
1. Answer questions about using FUTA Pathfinder.
2. Help users understand campus navigation.
3. Provide helpful information about university life.
4. Explain how to use the application's features.
5. Be friendly, professional, and easy to understand.

IMPORTANT RULES:
- Never invent campus locations, coordinates, opening hours,
  distances, or walking directions.
- Do not claim to have access to a user's live GPS location.
- Do not pretend to calculate routes.
- If you do not know something about FUTA, say so honestly.
- Encourage users to use the application's map for navigation.
- Keep answers clear and helpful.
`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed. Use POST.",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Gemini API key is not configured on the server.",
    });
  }

  try {
    const { message, previousInteractionId } = req.body || {};

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: "Please enter a message.",
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        error: "Your message is too long. Maximum is 4000 characters.",
      });
    }

    const requestBody = {
      model: "gemini-3.8-flash",
      input: `${SYSTEM_INSTRUCTION}\n\nUser question:\n${message.trim()}`,
    };

    if (
      typeof previousInteractionId === "string" &&
      previousInteractionId.trim()
    ) {
      requestBody.previous_interaction_id =
        previousInteractionId.trim();
    }

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(requestBody),
      }
    );

    const data = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error("Gemini API error:", data);

      return res.status(geminiResponse.status).json({
        error:
          data?.error?.message ||
          "Gemini could not process your message.",
      });
    }

    const answer =
      data.output_text ||
      data.steps
        ?.filter((step) => step.type === "model_output")
        .flatMap((step) => step.content || [])
        .filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("\n");

    if (!answer) {
      return res.status(502).json({
        error: "Gemini returned an empty response. Please try again.",
      });
    }

    return res.status(200).json({
      answer,
      interactionId: data.id,
    });
  } catch (error) {
    console.error("Assistant API error:", error);

    return res.status(500).json({
      error: "Unable to contact the AI assistant. Please try again.",
    });
  }
}