export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { role, evaluations, questions } = req.body;

  const summary = questions.map((q, i) => `Q${i+1}: ${q.question}\nAnswer score: ${evaluations[i]?.score}/100\nGrade: ${evaluations[i]?.grade}\nVerdict: ${evaluations[i]?.verdict}`).join("\n\n");

  const prompt = `You are a senior hiring manager who just finished interviewing a candidate for a ${role} position. Here's how they performed across all questions:

${summary}

Give them a final hiring assessment.

Respond ONLY in this JSON format:
{
  "overall_score": <average score as number>,
  "hiring_decision": "<STRONG HIRE/HIRE/MAYBE/PASS/HARD PASS>",
  "hiring_decision_reason": "<2-3 sentences explaining exactly why>",
  "biggest_strength": "<the single best thing about this candidate>",
  "biggest_weakness": "<the single thing holding them back>",
  "top_3_improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "interviewer_notes": "<What you'd actually write in internal notes after this interview. Be honest. 2-3 sentences.>",
  "score_breakdown": {
    "communication": <0-100>,
    "relevance": <0-100>,
    "confidence": <0-100>,
    "depth": <0-100>
  }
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
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await response.json();
    const text = data.content?.map(i => i.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    res.status(200).json(JSON.parse(clean));
  } catch (err) {
    res.status(500).json({ error: "Failed to generate report." });
  }
}
