import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export const runtime = "edge";

export async function POST(request: Request) {
  const { messages } = await request.json();
  const prompt = 'Create a list of three open-ended and engaging question formated as single string. Each question should be separated by "||" these questions are for an anonymous social messaging platform, like qooh.me and should be suitable for a diverse audience. Avoid personal or sensitive topics, focusing instead on universal themes that encourags friendly interactions. For example, your output should be structured like this: "What`s a hobby you`ve recetly started? || if you could have dinner with any historical figure, who would it be? ||| what`s a simple thng that makes yu happy?". Ensure the questions are intriguing, foster curiosity and contribute to a positive and welcoming conversational environment.'

  const result = await streamText({
    model: openai("gpt-4o-mini"), // or gpt-3.5-turbo if allowed
    messages,
    prompt
  });

  return result.toTextStreamResponse();
}
