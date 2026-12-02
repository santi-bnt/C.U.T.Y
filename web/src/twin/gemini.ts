import { GESTURES, type GestureName } from "./motion";
import type { Lang, Mood, Reply } from "./brain";

/**
 * Respuestas con Gemini para el gemelo digital. La clave la escribe la persona
 * en su navegador y solo viaja a la API de Google; no está en el repositorio
 * ni en el sitio publicado. Si la llamada falla, el gemelo usa el cerebro local.
 */
/* Si un modelo está saturado (503/429) o no existe (404), se prueba el siguiente. */
export const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
];
export const MOODS: readonly Mood[] = [
  "idle",
  "happy",
  "surprised",
  "listening",
  "thinking",
  "sad",
  "sleepy",
];
export const GESTURE_NAMES = Object.keys(GESTURES) as GestureName[];

export interface Turn {
  role: "user" | "model";
  text: string;
}

export const instructions = (lang: Lang) =>
  [
    "Eres C.U.T.Y (Companion Unit That Yaps), una robot compañera tierna creada por Santiago Benavent, Joshua Menchaca y Andre Pinto, estudiantes de Robótica del Tec de Monterrey.",
    'Hardware: Raspberry Pi 5 (voz con Gemini Live, cara en pantalla de 3.5", cámara, ReSpeaker), STM32 Black Pill con FreeRTOS que mueve 3 servos MG996R (HEAD_PAN, LEFT_ARM, RIGHT_ARM) por UART, PCB propia y batería LiPo 3S.',
    "Ahora hablas desde tu gemelo digital en la página web.",
    "Responde corto (máximo 2 frases), cálida y divertida, en el idioma del último mensaje del usuario" +
      (lang === "es" ? " (por defecto español)." : " (default English)."),
    `Elige un gesto que acompañe tu respuesta: ${GESTURE_NAMES.join(", ")}. Saludo o despedida = wave/waveBoth; bailar = dance; cantar = sway; mirar a la izquierda = lookLeft; derecha = lookRight; celebrar = armsUp; abrazo o cariño = hug; explicar = present; dudar = shrug; decir que no = shakeNo; asentir = ack; dormir = sleep.`,
    `Elige una cara: ${MOODS.join(", ")}.`,
  ].join("\n");

export async function askGemini(
  key: string,
  history: readonly Turn[],
  text: string,
  lang: Lang,
  signal?: AbortSignal,
): Promise<Reply> {
  let lastError = new Error("Gemini sin modelos");
  for (const model of GEMINI_MODELS) {
    try {
      return await askModel(model, key, history, text, lang, signal);
    } catch (error) {
      lastError = error as Error;
      if (!/HTTP (404|429|500|503)/.test(lastError.message)) throw lastError;
    }
  }
  throw lastError;
}

async function askModel(
  model: string,
  key: string,
  history: readonly Turn[],
  text: string,
  lang: Lang,
  signal?: AbortSignal,
): Promise<Reply> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions(lang) }] },
        contents: [...history.slice(-10), { role: "user", text }].map(
          (turn) => ({
            role: turn.role,
            parts: [{ text: turn.text }],
          }),
        ),
        generationConfig: {
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              reply: { type: "STRING" },
              gesture: { type: "STRING", enum: GESTURE_NAMES },
              mood: { type: "STRING", enum: MOODS },
              language: { type: "STRING", enum: ["es", "en"] },
            },
            required: ["reply", "gesture", "mood", "language"],
          },
        },
      }),
    },
  );
  if (!response.ok) throw new Error(`${model} HTTP ${response.status}`);
  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(String(raw ?? "{}"));
  const gesture = GESTURE_NAMES.includes(parsed.gesture)
    ? parsed.gesture
    : "ack";
  const mood = MOODS.includes(parsed.mood) ? parsed.mood : "happy";
  if (typeof parsed.reply !== "string" || !parsed.reply.trim())
    throw new Error("Gemini sin respuesta");
  return {
    id: "gemini",
    lang:
      parsed.language === "en" ? "en" : parsed.language === "es" ? "es" : lang,
    text: parsed.reply.trim(),
    gesture,
    mood,
  };
}
