import { describe, expect, it } from "vitest";
import {
  detectLanguage,
  mathAnswer,
  normalize,
  reply,
  type BrainContext,
} from "./brain";

const context = (overrides: Partial<BrainContext> = {}): BrainContext => ({
  lang: "es",
  userName: "",
  now: new Date(2026, 11, 2, 9, 5),
  pick: (items) => items[0],
  ...overrides,
});

describe("digital twin brain", () => {
  it("waves back at a greeting in either language", () => {
    expect(reply("¡Hola!", context())).toMatchObject({
      id: "greet",
      gesture: "wave",
      lang: "es",
    });
    expect(reply("hello there", context())).toMatchObject({
      id: "greet",
      gesture: "wave",
      lang: "en",
    });
  });

  it("prefers the action over the greeting", () => {
    expect(reply("hola, baila", context())).toMatchObject({
      id: "dance",
      gesture: "dance",
    });
  });

  it("maps movement requests to the three real axes", () => {
    expect(reply("mira a la izquierda", context()).gesture).toBe("lookLeft");
    expect(reply("look right", context()).gesture).toBe("lookRight");
    expect(reply("levanta los brazos", context()).gesture).toBe("armsUp");
    expect(reply("raise your left arm", context()).gesture).toBe("raiseLeft");
  });

  it("remembers the user's name", () => {
    const named = reply("me llamo andre", context());
    expect(named.userName).toBe("Andre");
    expect(
      reply("¿cómo me llamo?", context({ userName: "Andre" })).text,
    ).toContain("Andre");
    expect(reply("¿cómo me llamo?", context()).text).toContain("me llamo");
  });

  it("does simple arithmetic and tells the time", () => {
    expect(reply("cuánto es 12 por 3", context()).text).toBe("Eso da 36.");
    expect(reply("what is 7 plus 5", context()).text).toBe("That's 12.");
    expect(reply("¿qué hora es?", context()).text).toBe("Son las 9:05.");
    expect(mathAnswer("10 entre 0")).toBe("∞");
  });

  it("falls back honestly when it does not know", () => {
    const answer = reply("explícame la teoría de cuerdas", context());
    expect(answer.id).toBe("fallback");
    expect(answer.mood).toBe("thinking");
  });

  it("normalizes accents and detects the language", () => {
    expect(normalize("¿Qué tal, CÓMO estás?")).toBe("que tal como estas");
    expect(detectLanguage("what can you do", "es")).toBe("en");
    expect(detectLanguage("ok", "es")).toBe("es");
  });
});
