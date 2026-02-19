export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { jobDesc } = req.body;
  if (!jobDesc) return res.status(400).json({ error: "Missing job description" });

  const prompt = `You are a senior hiring manager conducting a real job interview. Based on this job description, generate exactly 6 interview questions.

JOB DESCRIPTION:
${jobDesc}

Rules:
- Mix behavioral, technical, and situational questions
- Make them specific to THIS role, not generic
- Include 1 curveball/hard question that separates good from great candidates
- Questions should progressively get harder

Respond ONLY in this exact JSON format:
{
  "role": "<job title extracted from description>",
  "company_type": "<startup/corporate/agency/etc>",
  "difficulty": "<junior/mid/senior>",
  "questions": [
    { "id": 1, "question": "<question>", "type": "<behavioral/technical/situational/curveball>", "what_they_want": "<what a great answer includes in 1 sentence>" },
    { "id": 2, "question": "<question>", "type": "<type>", "what_they_want": "<hint>" },
    { "id": 3, "question": "<question>", "type": "<type>", "what_they_want": "<hint>" },
    { "id": 4, "question": "<question>", "type": "<type>", "what_they_want": "<hint>" },
    { "id": 5, "question": "<question>", "type": "<type>", "what_they_want": "<hint>" },
    { "id": 6, "question": "<question>", "type": "curveball", "what_they_want": "<hint>" }
  ]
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
        max_tokens: 1500,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await response.json();
    const text = data.content?.map(i => i.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    res.status(200).json(JSON.parse(clean));
  } catch (err) {
    res.status(500).json({ error: "Failed to generate questions." });
  }
}
