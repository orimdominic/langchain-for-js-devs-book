"use client";
//RAG is the process of optimizing the output of an LLM by referencing a
// knowledge base outside of its training data sources.
// how to create sqlite database, https://nodejs.org/docs/latest/api/sqlite.html

import { useState } from "react";
import { marked } from "marked";

export default function Home() {
  const [docUrl, setDocUrl] = useState(
    "https://nodejs.org/docs/latest/api/sqlite.html",
  );
  const [question, setQuestion] = useState("how to create sqlite database");
  const [answer, setAnswer] = useState("");

  const askQuestion = async (e) => {
    e.preventDefault();

    const res = await fetch("api", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ question, url: docUrl }),
    });

    const { data } = await res.json();
    setAnswer(marked.parse(data));
  };

  return (
    <div>
      <main>
        <h1>Documents Chatbot</h1>
        <form>
          <label>
            URL
            <input type="url" onChange={(e) => setDocUrl(e.target.value)} />
          </label>
          <br />
          <label>
            Question
            <input type="text" onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <br />
          <button onClick={askQuestion}>Ask question</button>
        </form>
        <div dangerouslySetInnerHTML={{ __html: answer }}></div>
      </main>
    </div>
  );
}
