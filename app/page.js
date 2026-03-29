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
    // const reader = response.body.getReader();
    // const decoder = new TextDecoder();
    // setStory("");

    // while (true) {
    //   const { value, done } = await reader.read();
    //   if (done) break;
    //   const chunk = decoder.decode(value);
    //   setStory((prev) => prev + chunk);
    // }
  };

  return (
    <div>
      <main>
        <h1>The Story Maker</h1>
        <form onSubmit={onSubmitHandler}>
          <label htmlFor="subject">Tell me a story about </label>
          <input type="subject" id="subject" />
          <button>Generate story</button>
        </form>
        <div dangerouslySetInnerHTML={{ __html: story }}></div>
      </main>
    </div>
  );
}
