export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { question, answer, type, what_they_want, role } = req.body;

  const prompt = `You are a brutally honest senior hiring manager evaluating an interview answer for a ${role} position.

QUESTION: ${question}
QUESTION TYPE: ${type}
WHAT A GREAT ANSWER INCLUDES: ${what_they_want}

CANDIDATE'S ANSWER:
${answer}

Evaluate this answer with zero sugarcoating. Be specific. Reference their actual words.

Respond ONLY in this JSON format:
{
  "score": <number 0-100>,
  "verdict": "<one punchy sentence — did they nail it or not>",
  "what_landed": "<specific thing they said that worked, or 'Nothing specific stood out'>",
  "what_missed": "<specific gap or weakness in their answer>",
  "filler_words": <number of filler words estimated>,
  "structure": "<poor/weak/decent/strong/excellent>",
  "ideal_answer_hint": "<1-2 sentences on what the perfect answer would have included>",
  "grade": "<A/B/C/D/F>"
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 800,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await response.json();
    const text = data.content?.map(i => i.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    res.status(200).json(JSON.parse(clean));
  } catch (err) {
    res.status(500).json({ error: "Failed to evaluate answer." });
  }
}
