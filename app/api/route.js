import { ChatGoogle } from "@langchain/google";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { NextResponse } from "next/server";

const template = PromptTemplate.fromTemplate(
  "Write three-stanza poem about {subject}?",
);

const strOutputParser = new StringOutputParser();

const model = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash",
  temperature: 0.5,
});

export async function POST(req) {
  const { subject } = await req.json();

  const chain = template.pipe(model).pipe(strOutputParser);
  const result = await chain.stream({ subject });

  return new Response(result, {
    headers: {
      Connection: "keep-alive",
      "Content-Encoding": "none",
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
    },
  });
}

async function streamStory(text) {}
