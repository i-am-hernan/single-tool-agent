import OpenAI from "openai";
import "dotenv/config";
import type { Tool } from "openai/resources/responses/responses";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const tools: Tool[] = [
  {
    type: "function",
    name: "get_horoscope",
    description: "Get today's horoscope for an astrological sign.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        sign: {
          type: "string",
          description: "An astrological sign like Taurus or Aquarius",
        },
      },
      required: ["sign"],
    },
  },
];

// create a running list we will add to over time

let input = [
  {
    role: "user",
    content: "What is my horoscope? I am an Aquarius.",
  },
];

// prompt the model with tools defined
let response = await client.responses.create({
  model: "gpt-5",
  tools,
  input: "What is my horoscope?",
});
