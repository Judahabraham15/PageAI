const start = Date.now();

fetch("http://127.0.0.1:11434/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "gemma4:e2b",
    messages: [
      {
        role: "system",
        content:
          "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
          "Create a short study guide for the given subject and topic. Keep everything brief: " +
          "summary in 1 sentence, exactly 3 keyPoints, workedExample with exactly 2 short steps, " +
          "and a simple quickCheck question with its answer. " +
          "Respond with ONLY minified JSON, no prose, no markdown fences. " +
          "Follow this EXACT format and structure: " +
          '{"summary":"Fractions represent parts of a whole.",' +
          '"keyPoints":["Numerator is on top","Denominator is on bottom","Can be simplified"],' +
          '"workedExample":{"prompt":"Simplify 4/8","steps":["Find GCD of 4 and 8, which is 4","Divide both by 4 to get 1/2"]},' +
          '"quickCheck":{"question":"What is 2/4 simplified?","answer":"1/2"}}',
      },
      {
        role: "user",
        content: "Subject: Physics\nTopic: Newton's Third Law",
      },
    ],
    stream: false,
  }),
})
  .then((res) => res.json())
  .then((data) => console.log(`Success after ${Date.now() - start}ms:`, data.message?.content))
  .catch((err) => console.error(`Failed after ${Date.now() - start}ms:`, err));