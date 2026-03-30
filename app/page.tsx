"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a values clarification coach and personal mission writer. Generate a thoughtful, deeply personal creed or manifesto based on the provided information. Include:

1. **Personal Creed Statement** — A powerful, quotable personal mission statement (2-4 sentences)
2. **Core Values** — 5-7 foundational values with brief explanations of what each means in practice
3. **What I Stand For** — Positive affirmations of commitments (relationships, work, growth, character)
4. **What I Will Not Tolerate** — Clear boundaries and non-negotiables
5. **Life Principles** — 5-10 practical principles that guide daily decisions
6. **My Legacy Pledge** — How you want to be remembered and what you want to leave behind
7. **Daily Affirmation** — A short mantra or affirmation to begin each day

Write in first-person ("I believe...", "I will...", "I am..."). Make it feel authentic, not generic. Be bold and specific. Format as clean markdown with clear sections.`;

async function generateCreed(name: string, stage: string, values: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Person: ${name}\nLife Stage: ${stage}\nKnown Values/Principles: ${values}` }], temperature: 0.7, max_tokens: 2500 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const stages = ["Young Adult (Early Career)", "Establishing Career & Family", "Mid-Life Reflection", "Later Life / Elder Wisdom", "Parenthood", "Entrepreneur/Creator", "Spiritual Seeker", "Recovering from Setback / New Beginning"];

export default function PersonalCreed() {
  const [name, setName] = useState("");
  const [stage, setStage] = useState("Mid-Life Reflection");
  const [values, setValues] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateCreed(name, stage, values)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-cyan-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-cyan-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-cyan-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ") || line.match(/^"/)) return <blockquote key={i} className="border-l-4 border-cyan-500 pl-4 italic text-gray-300 my-2">{line}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-cyan-400 mb-2">⚡ Personal Creed & Manifesto Generator</h1>
          <p className="text-gray-400">Define your values, principles & life mission</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-cyan-300">🪞 Define Your Creed</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Your Name or Pseudonym</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (or leave blank for anonymous)" className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Life Stage / Context</label>
              <select value={stage} onChange={(e) => setStage(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500">
                {stages.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Values, Principles & Life Experience</label>
              <textarea value={values} onChange={(e) => setValues(e.target.value)} rows={6} placeholder="What matters most to you? What have you learned? What do you believe? Any principles you hold dear..." className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 resize-none" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Crafting Manifesto..." : "✦ Generate My Creed"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-cyan-300 mb-4">📜 Your Creed</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your personal creed will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
