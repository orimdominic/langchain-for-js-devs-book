import { ChatGoogle } from "@langchain/google";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

const template = PromptTemplate.fromTemplate(
  "What is a good name for a company that makes {product}?",
);

const strOutputParser = new StringOutputParser();

const model = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash-lite",
  temperature: 0.5,
});

export async function POST(req) {
  const chain = template.pipe(model).pipe(strOutputParser);
  const { subject } = await req.json();
  const res = await chain.invoke({ product: subject });
  return Response.json({ data: res });
}
