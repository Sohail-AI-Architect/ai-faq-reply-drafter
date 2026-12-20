import Groq from "groq-sdk";
import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), ".env.local");
    const envFile = readFileSync(envPath, "utf8");
    const vars = {};
    envFile.split("\n").forEach((line) => {
      const [key, ...values] = line.split("=");
      if (key && !key.startsWith("#")) {
        vars[key.trim()] = values.join("=").trim();
      }
    });
    return vars;
  } catch {
    return {};
  }
}

const env = loadEnv();
const apiKey = env.GROQ_API_KEY || process.env.GROQ_API_KEY;

if (!apiKey) {
  console.error("❌ GROQ_API_KEY not found in .env.local");
  process.exit(1);
}

const groq = new Groq({ apiKey });

const MODEL = "qwen/qwen3.8-27b";

async function testConnection() {
  console.log("🔄 Testing Groq API connection...\n");
  console.log(`  Model: ${MODEL}`);
  console.log("  API Key: " + apiKey.slice(0, 8) + "..." + apiKey.slice(-4) + "\n");

  try {
    const start = Date.now();
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a helpful assistant. Reply concisely in plain text only." },
        { role: "user", content: "Say 'Connection successful!' in 3 words or less." },
      ],
      model: MODEL,
      temperature: 0.5,
      max_tokens: 200,
    });
    const elapsed = Date.now() - start;

    const choice = completion.choices[0];
    let response = choice?.message?.content ?? "(empty)";

    // Strip thinking tags if present (multiline safe)
    response = response.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

    console.log("✅ Connection successful!");
    console.log(`  Response: "${response}"`);
    console.log(`  Time: ${elapsed}ms`);
    console.log(`  Tokens — Prompt: ${completion.usage?.prompt_tokens}, Completion: ${completion.usage?.completion_tokens}, Total: ${completion.usage?.total_tokens}`);
  } catch (error) {
    console.error("❌ Connection failed:", error.message);
    process.exit(1);
  }
}

testConnection();
