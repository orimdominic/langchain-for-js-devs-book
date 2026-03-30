"use client";

import { useState } from "react";
import { marked } from "marked";

export default function Home() {
  const [answer, setAnswer] = useState([]);

  const tellFact = async () => {
    const response = await fetch("api", {
      method: "POST",
    });
    const { data } = await response.json();
    setAnswer((prev) => [...prev, data]);
  };

  return (
    <div>
      <main>
        <h1>Tea Facts</h1>
        <button onClick={tellFact}>Tell a fact about my favourite drink</button>
        <ul>
          {answer.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </main>
    </div>
  );
}
