import path from "path";
import { ChatGoogle } from "@langchain/google";
import { MongoClient } from "mongodb";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { formatDocumentsAsString } from "@langchain/classic/util/document";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PromptTemplate } from "@langchain/core/prompts";
import {
  RunnableSequence,
  RunnablePassthrough,
} from "@langchain/core/runnables";
import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

const model = new ChatGoogle({
  apiKey: process.env.GEMINI_API_KEY,
  model: "gemini-2.5-flash",
  temperature: 0,
});

const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001",
  taskType: TaskType.RETRIEVAL_DOCUMENT,
  title: "Company Inspections",
  apiKey: process.env.GEMINI_API_KEY,
});

const dstClient = new MongoClient("use atlas url not local");

const prompt = PromptTemplate.fromTemplate(`
  Answer the question based *only* on the following context:
  {context}
  Question: {question}
  If the answer is not in the context, say "I don't know".
`);

const getVectorRetriever = async () => {
  await dstClient.connect();
  const dstColl = dstClient.db("test").collection("dec_independence_vectors");

  return new MongoDBAtlasVectorSearch(embeddings, {
    collection: dstColl,
    indexName: "vector_index",
    textKey: "text",
    embeddingKey: "embedding",
  });
};

export async function POST(req) {
  const vectorStore = await getVectorRetriever();
  const retriever = vectorStore.asRetriever();
  const prompt =
    PromptTemplate.fromTemplate(`Answer the question based on the following context:
    {context}
    Question: {question}`);
  const { question } = await req.json();
  console.log({ question });
  const chain = RunnableSequence.from([
    {
      context: retriever.pipe(formatDocumentsAsString),
      question: new RunnablePassthrough(),
    },
    prompt,
    model,
    new StringOutputParser(),
  ]);
  const answer = await chain.invoke(question);
  return Response.json({ data: answer });
}

export async function GET() {
  await dstClient.connect();
  const dstColl = dstClient.db("test").collection("dec_independence_vectors");

  const loader = new TextLoader(path.join(process.cwd(), "app/doc.txt"));
  const docs = await loader.load();

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 200,
    chunkOverlap: 20,
  });
  const splitted = await textSplitter.splitDocuments(docs);

  await MongoDBAtlasVectorSearch.fromDocuments(splitted, embeddings, {
    collection: dstColl,
    indexName: "vector_index", // The name of the MongoDB Search index to use.
    textKey: "text", // Field name for the raw text content. Defaults to "text".
    embeddingKey: "embedding", // Field name for the vector embeddings. Defaults to "embedding".
  });

  const index = {
    name: "vector_index",
    type: "vectorSearch",
    definition: {
      fields: [
        {
          type: "vector",
          numDimensions: 3072,
          path: "embedding",
          similarity: "cosine",
        },
      ],
    },
  };

  const result = await dstColl.createSearchIndex(index);
  return Response.json({ data: true });
}

// Source: https://www.mongodb.com/docs/atlas/ai-integrations/langchain-js/#std-label-langchain-js
