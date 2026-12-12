/**
 * Manual Groq connectivity smoke test.
 * Never prints API credentials.
 *
 * Run:
 * node --env-file=.env.local scripts/smoke-groq.mjs
 */

import Groq from "groq-sdk";

const apiKey = process.env.GROQ_API_KEY?.trim();
const model = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";

if (!apiKey) {
  console.error("GROQ_API_KEY is missing. Check your .env.local file.");
  process.exit(1);
}

const client = new Groq({
  apiKey,
  timeout: 20_000,
  maxRetries: 0,
});

async function main() {
  const started = Date.now();

  console.log("Testing Groq connectivity...");
  console.log("Model:", model);

  const completion = await client.chat.completions.create({
    model,
    temperature: 0,
    max_completion_tokens: 512,
    reasoning_effort: "low",
    response_format: {
      type: "json_object",
    },
    messages: [
      {
        role: "system",
        content: "Respond with valid JSON only. No markdown.",
      },
      {
        role: "user",
        content: 'Return this exact JSON object: {"ok":true}',
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Empty response from Groq.");
  }

  const parsed = JSON.parse(content);

  const result = {
    ok: parsed?.ok === true,
    model: completion.model || model,
    latencyMs: Date.now() - started,
    contentShape: typeof parsed,
    totalTokens: completion.usage?.total_tokens ?? null,
  };

  console.log(JSON.stringify(result, null, 2));

  if (!result.ok) {
    console.error("Unexpected response from Groq.");
    process.exitCode = 1;
    return;
  }

  console.log("✅ Groq connection successful!");
}

main().catch((err) => {
  console.error(
    JSON.stringify(
      {
        ok: false,
        name: err?.name ?? "Error",
        status: err?.status ?? null,
        code: err?.error?.error?.code ?? null,
        type: err?.error?.error?.type ?? null,
      },
      null,
      2
    )
  );

  console.error("❌ Groq connectivity test failed.");
  process.exitCode = 1;
});