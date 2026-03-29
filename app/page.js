"use client";

import { useState } from "react";
import { marked } from "marked";

export default function Home() {
  const [story, setStory] = useState("");

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    const subject = event.target.subject.value;

    const response = await fetch("api", {
      method: "POST",
      body: JSON.stringify({ subject }),
    });

    const { data } = await response.json();
    setStory(marked.parse(data));
  };
  return (
    <div>
      <main>
        <h1>The Story Maker</h1>
        <form onSubmit={onSubmitHandler}>
          <label htmlFor="subject">Main subject of the story</label>
          <input type="subject" id="subject" />
          <button>Ask AI</button>
        </form>
        <div dangerouslySetInnerHTML={{ __html: story }}></div>
      </main>
    </div>
  );
}
