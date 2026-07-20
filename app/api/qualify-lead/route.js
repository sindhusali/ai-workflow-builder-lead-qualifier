import { NextResponse } from "next/server";

// This route is the automation core of the app:
// 1. Accepts a raw lead submission from the intake form.
// 2. Sends it to Groq's OpenAI-compatible API with a strict JSON-only instruction.
// 3. Parses the model's decision (score, classification, next action, draft email).
// 4. Returns a structured "ticket" the UI can render.

export async function POST(request) {
  const body = await request.json();
  const { name, company, email, industry, companySize, budget, timeline, message } = body;

  if (!name || !message) {
    return NextResponse.json(
      { error: "Name and inquiry message are required." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is missing GROQ_API_KEY. Add it to your environment variables." },
      { status: 500 }
    );
  }

  const systemPrompt = `You are a sales development automation engine embedded in a lead-dispatch tool.
Given a raw inbound lead submission, you must:
1. Score the lead from 0-100 on likelihood to convert, based on fit and buying signals.
2. Classify it as exactly one of: "Hot", "Warm", "Cold".
3. List 2-4 concrete pain points or buying signals you detected in their message.
4. Recommend one concrete next action a sales rep should take.
5. Draft a short, personalized follow-up email (not generic) a rep could send with light edits.

Respond with ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:
{
  "score": <integer 0-100>,
  "classification": "Hot" | "Warm" | "Cold",
  "reasoning": "<one or two sentence explanation of the score>",
  "painPoints": ["<signal 1>", "<signal 2>"],
  "recommendedAction": "<one concrete next step>",
  "draftEmail": { "subject": "<subject line>", "body": "<email body with line breaks as \\n>" }
}`;

  const userPrompt = `Lead submission:
Name: ${name}
Company: ${company || "Not provided"}
Industry: ${industry || "Not provided"}
Company size: ${companySize || "Not provided"}
Stated budget: ${budget || "Not provided"}
Stated timeline: ${timeline || "Not provided"}
Email: ${email || "Not provided"}

Inquiry message:
"""
${message}
"""`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.4,
        max_tokens: 1000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { error: `Groq API error: ${errText}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const rawText = data.choices?.[0]?.message?.content || "";

    const cleaned = rawText.replace(/```json|```/g, "").trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      return NextResponse.json(
        { error: "Model response could not be parsed as JSON.", raw: rawText },
        { status: 502 }
      );
    }

    const ticketId = `LEAD-${String(Date.now()).slice(-6)}`;

    return NextResponse.json({ ticketId, ...parsed });
  } catch (err) {
    return NextResponse.json(
      { error: `Request failed: ${err.message}` },
      { status: 500 }
    );
  }
}
