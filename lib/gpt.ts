import axios from "axios";

// Define the type for a single chat message
interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// Define the expected response structure from OpenAI
interface OpenAIResponse {
  choices: { message: { content: string } }[];
  usage?: {
    total_tokens: number;
    prompt_tokens: number;
    completion_tokens: number;
  };
}

// Function to call OpenAI API
export const sendOpenAi = async (
  messages: ChatMessage[], // ✅ Typed messages array
  userId: number,
  max = 100,
  temp = 1
): Promise<string | null> => {
  const url = "https://api.openai.com/v1/chat/completions";

  console.log("Ask GPT >>>");
  messages.forEach((m) =>
    console.log(" - " + m.role.toUpperCase() + ": " + m.content)
  );

  const body = JSON.stringify({
    model: "gpt-4",
    messages,
    max_tokens: max,
    temperature: temp,
    user: userId,
  });

  const options = {
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
  };

  try {
    const res = await axios.post<OpenAIResponse>(url, body, options); // ✅ Typed Axios response

    const answer = res.data.choices[0].message.content;
    const usage = res.data.usage;

    console.log(">>> " + answer);
    console.log(
      "TOKENS USED: " +
        usage?.total_tokens +
        " (prompt: " +
        usage?.prompt_tokens +
        " / response: " +
        usage?.completion_tokens +
        ")"
    );
    console.log("\n");

    return answer;
  }   catch (e) {
    const error = e as Error & { response?: { status?: number; data?: string } };
    console.error("GPT Error:", error.response?.status || error.message, error.response?.data || "");
    return null;
  }

};
