"use client";

import { useState } from "react";
import { marked } from "marked";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const askQuestion = async (e) => {
    e.preventDefault();
    const res = await fetch("api", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ question }),
    });

    const { data } = await res.json();
    setAnswer(data);
  };

  return (
    <div>
      <main>
        <h1>MongoDB Chatbot</h1>
        <form>
          <label>
            <textarea
              type="text"
              rows={3}
              cols={50}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>
          <br />
          <button onClick={askQuestion}>Ask question</button>
        </form>
        <p>{answer} </p>
        {/* <div dangerouslySetInnerHTML={{ __html: answer }}></div>*/}
      </main>
    </div>
  );
}
