import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/** Parameters for the tool */
interface GetWeatherArgs {
  city: string;
}

/** Our single tool */
async function getWeather(city: string): Promise<string> {
  // Simulated API call
  return `${city} is sunny and 72°F right now.`;
}

async function main() {
  const userPrompt = "What's the weather in San Francisco?";

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a weather assistant." },
      { role: "user", content: userPrompt },
    ],
    tools: [
      {
        type: "function" as const,
        function: {
          name: "getWeather",
          description: "Get the current weather for a city.",
          parameters: {
            type: "object",
            properties: {
              city: { type: "string" },
            },
            required: ["city"],
          },
        },
      },
    ],
    tool_choice: "auto",
  });

  const message = response.choices[0].message;

  if (message.tool_calls) {
    for (const tool of message.tool_calls) {
      if (tool.function.name === "getWeather") {
        const args = JSON.parse(tool.function.arguments) as GetWeatherArgs;
        const weather = await getWeather(args.city);

        const final = await client.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are a weather assistant." },
            { role: "user", content: userPrompt },
            message,
            { role: "tool", tool_call_id: tool.id, content: weather },
          ],
        });

        console.log(final.choices[0].message.content);
      }
    }
  } else {
    console.log(message.content);
  }
}

main().catch(console.error);
