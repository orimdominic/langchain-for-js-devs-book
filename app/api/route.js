import { ChatGoogle } from "@langchain/google";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

const model = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash",
  temperature: 0,
});

const prompt = PromptTemplate.fromTemplate(`
  Answer the user's question based *only* on the following context:
  {context}
  Question: {question}
  If the answer is not in the context, say "I don't know".
`);

const loadDocsFromUrl = async (url) => {
  const loader = new CheerioWebBaseLoader(url);
  const docs = await loader.load();
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  const splitDocs = await splitter.splitDocuments(docs);
  const embeddings = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001", // 768 dimensions
    taskType: TaskType.RETRIEVAL_DOCUMENT,
    title: "Document title",
    apiKey: process.env.GEMINI_API_KEY,
  });

  const vectorstore = await MemoryVectorStore.fromDocuments(
    splitDocs,
    embeddings,
  );

  return vectorstore.asRetriever(); // as the chain
};

const outputParser = new StringOutputParser();
// const chain = prompt.pipe(model).pipe(outputParser);

export async function POST(req) {
  const { question, url } = await req.json();
  const retriever = await loadDocsFromUrl(url);

  const chain = RunnableSequence.from([
    {
      context: (input) => retriever.invoke(input.question),
      question: (input) => input.question,
    },
    prompt,
    model,
  ]);

  const data = await chain.invoke({
    question: question,
  });
  return Response.json({ data: data.content });
}
