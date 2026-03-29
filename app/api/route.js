import { ChatGoogle } from "@langchain/google";
import { RunnableSequence } from "@langchain/core/runnables";
import { PromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import z from "zod";

const structuredOutputParser = StructuredOutputParser.fromZodSchema(
  z.object({
    question: z.string().describe(`tell me a random geography trivia`),
    answers: z
      .array(z.string())
      .describe(
        `give four possible answers in a random order, out of which only one is correct`,
      ),
    correctIndex: z.number().describe(`the zero index of the correct answer`),
  }),
);

const model = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash",
  temperature: 0.5,
});

export async function POST(req) {
  const { subject } = await req.json();

  const chain = RunnableSequence.from([
    PromptTemplate.fromTemplate(
      `Answer the user question as best as possible\n {format_instructions}`,
    ),
    model,
    structuredOutputParser,
  ]);
  const result = await chain.invoke({
    format_instructions: structuredOutputParser.getFormatInstructions(),
  });

  return Response.json({ data: result });
}
