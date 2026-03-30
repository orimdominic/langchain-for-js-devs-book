import z from "zod";
import { ChatGoogle } from "@langchain/google";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { AIMessage, HumanMessage } from "langchain";

const chatHistory = [new HumanMessage("My favourite drink is tea")];

const model = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash",
  temperature: 0.5,
});

const prompt = ChatPromptTemplate.fromMessages([
  new MessagesPlaceholder("chat_history"),
  ["human", "{input}"],
]);
const outputParser = new StringOutputParser();
const chain = prompt.pipe(model).pipe(outputParser);

export async function POST(req) {
  const question = `Tell me a fact about my favourite drink. Don't repeat any of the previous facts.`;
  chatHistory.push(new HumanMessage(question));
  const fact = await chain.invoke(
    {
      input: question,
      chat_history: chatHistory,
    },
    {
      configurable: { sessionId: "xyz" /*Id of each chat for follow-up */ },
    },
  );
  chatHistory.push(new AIMessage(fact));

  return Response.json({ data: fact });
}
