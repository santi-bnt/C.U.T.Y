import type { Lang, Reply } from "./brain";
import { GESTURE_NAMES, MOODS, instructions, type Turn } from "./gemini";

/**
 * Respuestas con un modelo local de Ollama en la computadora de quien presenta.
 * El navegador llama a http://localhost:11434; Ollama debe aceptar el origen del
 * sitio (OLLAMA_ORIGINS). Nada sale de la máquina local.
 */
const OLLAMA_URL = "http://localhost:11434";
/** Los modelos locales pueden tardar en cargar la primera vez. */
const TIMEOUT_MS = 90_000;

async function firstModel(signal: AbortSignal) {
  const response = await fetch(`${OLLAMA_URL}/api/tags`, { signal });
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const data = await response.json();
  const name = data?.models?.[0]?.name;
  if (!name) throw new Error("Ollama no tiene modelos (ollama pull …)");
  return String(name);
}

/** `setting` es «ollama» (primer modelo instalado) u «ollama:nombre». */
export async function askOllama(
  setting: string,
  history: readonly Turn[],
  text: string,
  lang: Lang,
  onNote?: (note: string) => void,
): Promise<Reply> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const chosen = setting.split(":").slice(1).join(":").trim();
    const model = chosen || (await firstModel(controller.signal));
    onNote?.(`ollama ${model}…`);
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: {
          type: "object",
          properties: {
            reply: { type: "string" },
            gesture: { type: "string", enum: GESTURE_NAMES },
            mood: { type: "string", enum: MOODS },
            language: { type: "string", enum: ["es", "en"] },
          },
          required: ["reply", "gesture", "mood", "language"],
        },
        options: { temperature: 0.8 },
        messages: [
          {
            role: "system",
            content: `${instructions(lang)}\nResponde SOLO con JSON: {"reply": "...", "gesture": "...", "mood": "...", "language": "es|en"}.`,
          },
          ...history.slice(-10).map((turn) => ({
            role: turn.role === "model" ? "assistant" : "user",
            content: turn.text,
          })),
          { role: "user", content: text },
        ],
      }),
    });
    if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
    const data = await response.json();
    const content = String(data?.message?.content ?? "");
    let parsed: {
      reply?: unknown;
      gesture?: unknown;
      mood?: unknown;
      language?: unknown;
    };
    try {
      parsed = JSON.parse(content);
    } catch {
      // Modelos pequeños a veces ignoran el JSON: se usa el texto tal cual.
      parsed = { reply: content };
    }
    const reply = typeof parsed.reply === "string" ? parsed.reply.trim() : "";
    if (!reply) throw new Error("Ollama sin respuesta");
    return {
      id: "ollama",
      lang:
        parsed.language === "en"
          ? "en"
          : parsed.language === "es"
            ? "es"
            : lang,
      text: reply,
      gesture: GESTURE_NAMES.includes(parsed.gesture as never)
        ? (parsed.gesture as Reply["gesture"])
        : "ack",
      mood: MOODS.includes(parsed.mood as never)
        ? (parsed.mood as Reply["mood"])
        : "happy",
    };
  } catch (error) {
    if ((error as Error).name === "AbortError")
      throw new Error("Ollama timeout");
    if (error instanceof TypeError)
      throw new Error(
        "Ollama no responde: ¿está abierto y con OLLAMA_ORIGINS?",
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
