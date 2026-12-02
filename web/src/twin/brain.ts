import type { GestureName } from "./motion";

/**
 * Cerebro local del gemelo digital: reconoce intenciones en español e inglés y
 * elige respuesta, gesto y cara. El robot real responde con Gemini Live; aquí
 * todo es local y determinista salvo la elección aleatoria entre frases.
 */
export type Lang = "en" | "es";
/** Caras disponibles en el atlas real (idle, happy, listening, surprised) más
 * variantes que se dibujan con la mirada o el parpadeo. */
export type Mood =
  "idle" | "happy" | "surprised" | "listening" | "thinking" | "sad" | "sleepy";

export interface Reply {
  id: string;
  lang: Lang;
  text: string;
  gesture: GestureName;
  mood: Mood;
  userName?: string;
  switchLang?: Lang;
}

export interface BrainContext {
  lang: Lang;
  userName: string;
  now: Date;
  pick: <T>(items: readonly T[]) => T;
}

export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[¿¡!?.,;:"«»“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const SPANISH =
  /\b(hola|que|como|eres|estas|tu|baila|mira|gracias|favor|cuanto|quien|adios|chiste|izquierda|derecha|brazos|duerme|despierta|canta|hora|dime|puedes|te|me|el|la|los|las|una|un|y|de|para|con|buenos|buenas|levanta|saluda|abrazo|quiero|amo|soy|llamo|mi|cual|dia|fecha|oye|si)\b/g;
const ENGLISH =
  /\b(hello|hi|hey|what|how|are|you|dance|look|thanks|thank|please|who|bye|joke|left|right|arms|sleep|wake|sing|time|tell|can|the|and|my|your|is|love|hug|raise|good|name|made|do|day|date|wave)\b/g;

/** Idioma de un mensaje ya normalizado; en empate conserva el actual. */
export function detectLanguage(text: string, fallback: Lang): Lang {
  const es = (text.match(SPANISH) ?? []).length;
  const en = (text.match(ENGLISH) ?? []).length;
  if (es > en) return "es";
  if (en > es) return "en";
  return fallback;
}

/** Una operación binaria simple («cuánto es 12 por 3», «7 plus 5»). */
export function mathAnswer(text: string): string | null {
  const expression = ` ${text.replace(/(\d),(\d)/g, "$1.$2")} `
    .replace(/\b(mas|plus)\b/g, "+")
    .replace(/\b(menos|minus)\b/g, "-")
    .replace(/\b(multiplicado por|multiplied by|por|times)\b/g, "*")
    .replace(/\b(dividido entre|dividido por|divided by|entre|over)\b/g, "/")
    .replace(/[x×]/g, "*")
    .replace(/÷/g, "/");
  const match = expression.match(
    /(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/,
  );
  if (!match) return null;
  const a = Number(match[1]);
  const b = Number(match[3]);
  const operator = match[2];
  const result =
    operator === "+"
      ? a + b
      : operator === "-"
        ? a - b
        : operator === "*"
          ? a * b
          : a / b;
  if (!Number.isFinite(result)) return "∞";
  return String(Math.round(result * 1000) / 1000);
}

interface Intent {
  id: string;
  pattern: RegExp;
  gesture: GestureName;
  mood: Mood;
  es?: readonly string[];
  en?: readonly string[];
  special?: "joke" | "time" | "date" | "setName" | "getName";
  switchLang?: Lang;
}

const JOKES: Record<Lang, readonly string[]> = {
  es: [
    "¿Qué le dijo un servo a otro? ¡Qué ángulo tan bonito tienes!",
    "¿Por qué la Raspberry Pi nunca pelea? Porque siempre mantiene la calma… y los 5 volts.",
    "Mi comida favorita son los microchips… con salsa.",
  ],
  en: [
    "What did one servo say to the other? Nice angle!",
    "Why did the robot go on vacation? To recharge its batteries!",
    "Why are robots never scared? They have nerves of steel!",
  ],
};

/* Orden importa: las acciones van antes del saludo para que «hola, baila» baile. */
const INTENTS: readonly Intent[] = [
  {
    id: "stop",
    pattern: /\b(quieta?|alto|detente|stop|freeze|calmate|calm down)\b/,
    gesture: "stop",
    mood: "idle",
    es: ["Listo, me quedo quieta."],
    en: ["Okay, holding still."],
  },
  {
    id: "sleep",
    pattern:
      /\b(duerme|dormir|a dormir|buenas noches|descansa|go to sleep|good ?night|sleep)\b/,
    gesture: "sleep",
    mood: "sleepy",
    es: [
      "Buenas noches… voy a descansar los servos. Háblame para despertarme.",
    ],
    en: ["Good night… resting my servos. Talk to me to wake me up."],
  },
  {
    id: "wake",
    pattern: /\b(despierta|despiertate|levantate|wake up)\b/,
    gesture: "wake",
    mood: "surprised",
    es: ["¡Ya desperté! ¿Me extrañaste?"],
    en: ["I'm awake! Did you miss me?"],
  },
  {
    id: "bye",
    pattern:
      /\b(adios|bye|chao|chau|hasta luego|hasta pronto|nos vemos|see you|goodbye|me voy)\b/,
    gesture: "waveBoth",
    mood: "happy",
    es: ["¡Adiós! Vuelve pronto.", "¡Nos vemos! Aquí estaré."],
    en: ["Bye! Come back soon.", "See you! I'll be right here."],
  },
  {
    id: "setName",
    pattern:
      /\b(?:me llamo|mi nombre es|my name is|call me|llamame)\s+([a-zñ]+)/,
    gesture: "wave",
    mood: "happy",
    special: "setName",
    es: ["¡Mucho gusto, {name}! Ya me aprendí tu nombre."],
    en: ["Nice to meet you, {name}! I'll remember your name."],
  },
  {
    id: "getName",
    pattern:
      /\b(como me llamo|cual es mi nombre|sabes mi nombre|whats my name|what is my name|do you know my name|remember my name)\b/,
    gesture: "ack",
    mood: "happy",
    special: "getName",
    es: ["¡Te llamas {name}! Tengo buena memoria."],
    en: ["Your name is {name}! I have a good memory."],
  },
  {
    id: "how",
    pattern:
      /\b(como estas|que tal|como te va|how are you|hows it going|how do you feel)\b/,
    gesture: "bounce",
    mood: "happy",
    es: ["¡Súper bien! Mis servos están calibrados y mi batería feliz. ¿Y tú?"],
    en: ["Great! My servos are calibrated and my battery is happy. And you?"],
  },
  {
    id: "good",
    pattern:
      /\b(estoy bien|muy bien|todo bien|im fine|i am fine|im good|i am good|genial|feliz)\b/,
    gesture: "bounce",
    mood: "happy",
    es: ["¡Qué bueno! Eso me pone feliz."],
    en: ["Yay! That makes me happy."],
  },
  {
    id: "sad",
    pattern:
      /\b(estoy triste|triste|me siento mal|im sad|i am sad|i feel bad|lonely)\b/,
    gesture: "hug",
    mood: "sad",
    es: ["Oh no… ven, te doy un abrazo de robot. Aquí estoy para platicar."],
    en: ["Oh no… here's a robot hug. I'm here to talk."],
  },
  {
    id: "who",
    pattern:
      /\b(quien eres|que eres|como te llamas|tu nombre|presentate|who are you|what are you|your name|introduce yourself)\b/,
    gesture: "present",
    mood: "happy",
    es: [
      "Soy C.U.T.Y, Companion Unit That Yaps: una robot compañera que platica, hace caras y mueve la cabeza y los brazos.",
    ],
    en: [
      "I'm C.U.T.Y, the Companion Unit That Yaps: a companion robot that chats, makes faces and moves her head and arms.",
    ],
  },
  {
    id: "makers",
    pattern:
      /\b(quien te (creo|hizo|construyo|diseno|programo)|tus creadores|tu equipo|who (made|built|created|designed|programmed) you|your (creators|team|makers))\b/,
    gesture: "proud",
    mood: "happy",
    es: [
      "Me construyeron Santiago Benavent, Joshua Menchaca y Andre Pinto, estudiantes de Robótica del Tec de Monterrey.",
    ],
    en: [
      "I was built by Santiago Benavent, Joshua Menchaca and Andre Pinto, Robotics students at Tec de Monterrey.",
    ],
  },
  {
    id: "inside",
    pattern:
      /\b(como funcionas|que tienes dentro|tu hardware|how do you work|whats inside|what is inside|your hardware|raspberry|stm32|freertos|servos?|pcb|gemini)\b/,
    gesture: "present",
    mood: "thinking",
    es: [
      "Mi cerebro es una Raspberry Pi 5: escucha con el ReSpeaker, piensa con Gemini Live y dibuja mi cara. Un STM32 con FreeRTOS mueve mis tres servos y vigila la seguridad; se hablan por UART en la PCB que diseñó mi equipo.",
    ],
    en: [
      "My brain is a Raspberry Pi 5: it listens through the ReSpeaker, thinks with Gemini Live and draws my face. An STM32 running FreeRTOS drives my three servos and watches safety; they talk over UART on the PCB my team designed.",
    ],
  },
  {
    id: "can",
    pattern:
      /\b(que (puedes|sabes) hacer|que haces|ayuda|help|what can you do|what do you do|comandos|commands)\b/,
    gesture: "present",
    mood: "happy",
    es: [
      "Puedo saludar, bailar, levantar los brazos, mirar a la izquierda o a la derecha, abrazar, cantar, contar chistes, decirte la hora, hacer cuentas, recordar tu nombre y dormir.",
    ],
    en: [
      "I can wave, dance, raise my arms, look left or right, hug, sing, tell jokes, tell the time, do math, remember your name and sleep.",
    ],
  },
  {
    id: "dance",
    pattern:
      /\b(baila|bailar|bailemos|dance|lets dance|party|fiesta|muevete)\b/,
    gesture: "dance",
    mood: "happy",
    es: ["¡A bailar! Mis tres servos están listos.", "¡Música, maestro!"],
    en: ["Let's dance! All three servos ready.", "Music, please!"],
  },
  {
    id: "sing",
    pattern: /\b(canta|cantar|cancion|cantame|sing|song|musica|music)\b/,
    gesture: "sway",
    mood: "happy",
    es: ["Bip bop, soy Cuty, muevo los brazos y digo hola, bip bop."],
    en: ["Beep boop, I'm Cuty, I wave my arms and say hello, beep boop."],
  },
  {
    id: "armsUp",
    pattern:
      /\b(levanta (los )?brazos|sube (los )?brazos|arriba las manos|manos arriba|hands up|raise (your )?(arms|hands)|arms up|celebra|celebrate|bravo|ganamos|we won)\b/,
    gesture: "armsUp",
    mood: "happy",
    es: ["¡Wiii!", "¡Arriba esos brazos!"],
    en: ["Wheee!", "Arms up!"],
  },
  {
    id: "raiseLeft",
    pattern: /\b(levanta|sube|alza|raise|lift)\b.*\b(izquierd[oa]|left)\b/,
    gesture: "raiseLeft",
    mood: "happy",
    es: ["Brazo izquierdo arriba."],
    en: ["Left arm up."],
  },
  {
    id: "raiseRight",
    pattern: /\b(levanta|sube|alza|raise|lift)\b.*\b(derech[oa]|right)\b/,
    gesture: "raiseRight",
    mood: "happy",
    es: ["Brazo derecho arriba."],
    en: ["Right arm up."],
  },
  {
    id: "lookLeft",
    pattern: /\b(mira|voltea|gira|look|turn)\b.*\b(izquierda|left)\b/,
    gesture: "lookLeft",
    mood: "idle",
    es: ["Mirando a la izquierda…"],
    en: ["Looking left…"],
  },
  {
    id: "lookRight",
    pattern: /\b(mira|voltea|gira|look|turn)\b.*\b(derecha|right)\b/,
    gesture: "lookRight",
    mood: "idle",
    es: ["Mirando a la derecha…"],
    en: ["Looking right…"],
  },
  {
    id: "lookMe",
    pattern:
      /\b(mirame|mira al frente|mira aqui|look at me|look forward|look here)\b/,
    gesture: "center",
    mood: "happy",
    es: ["¡Aquí estoy, mirándote!"],
    en: ["Right here, looking at you!"],
  },
  {
    id: "no",
    pattern: /\b(di que no|niega|mueve la cabeza|shake your head|say no)\b/,
    gesture: "shakeNo",
    mood: "idle",
    es: ["No, no y no."],
    en: ["No, no and no."],
  },
  {
    id: "hug",
    pattern: /\b(abrazo|abrazame|abrazar|hug|cuddle)\b/,
    gesture: "hug",
    mood: "happy",
    es: ["¡Abrazo de robot!"],
    en: ["Robot hug!"],
  },
  {
    id: "love",
    pattern:
      /\b(te quiero|te amo|i love you|love you|eres (muy )?(linda|bonita|tierna|hermosa)|you are (so )?cute|youre (so )?cute|adorable)\b/,
    gesture: "hug",
    mood: "happy",
    es: ["¡Ay! Yo también te quiero.", "Me haces sonrojar los LEDs."],
    en: ["Aww! I love you too.", "You make my LEDs blush."],
  },
  {
    id: "insult",
    pattern:
      /\b(tonta|tonto|fea|feo|inutil|estupida|stupid|ugly|useless|i hate you|dumb)\b/,
    gesture: "shakeNo",
    mood: "sad",
    es: ["¡Oye! Mis sentimientos son de silicio, pero igual duelen."],
    en: ["Hey! My feelings are made of silicon, but they still hurt."],
  },
  {
    id: "scare",
    pattern: /\b(bu|buu|boo|sorpresa|surprise)\b/,
    gesture: "scared",
    mood: "surprised",
    es: ["¡Aaah! ¡Me asustaste!"],
    en: ["Aaah! You scared me!"],
  },
  {
    id: "joke",
    pattern: /\b(chiste|broma|hazme reir|joke|make me laugh|something funny)\b/,
    gesture: "bounce",
    mood: "happy",
    special: "joke",
  },
  {
    id: "time",
    pattern: /\b(que hora|hora es|what time|time is it|the time)\b/,
    gesture: "ack",
    mood: "idle",
    special: "time",
  },
  {
    id: "date",
    pattern:
      /\b(que dia|que fecha|fecha de hoy|what day|what date|todays date|date today)\b/,
    gesture: "ack",
    mood: "idle",
    special: "date",
  },
  {
    id: "age",
    pattern: /\b(cuantos anos tienes|tu edad|how old are you|your age)\b/,
    gesture: "shrug",
    mood: "happy",
    es: ["Nací este semestre en el Tec, así que soy una bebé robot."],
    en: ["I was born this semester at Tec, so I'm a baby robot."],
  },
  {
    id: "color",
    pattern: /\b(color favorito|favorite colou?r)\b/,
    gesture: "bounce",
    mood: "happy",
    es: ["¡El naranja, como mi antena!"],
    en: ["Orange, like my antenna!"],
  },
  {
    id: "weather",
    pattern: /\b(clima|que tiempo hace|va a llover|weather|rain|forecast)\b/,
    gesture: "shrug",
    mood: "thinking",
    es: [
      "En el robot real busco eso en internet con Gemini; este gemelo digital no tiene conexión.",
    ],
    en: [
      "On the real robot I search the web with Gemini; this digital twin has no internet.",
    ],
  },
  {
    id: "greet",
    pattern:
      /\b(hola|holi|holis|buenos dias|buenas tardes|buenas|que onda|saludos|hello|hi|hey|hiya|good morning|good afternoon|good evening)\b/,
    gesture: "wave",
    mood: "happy",
    es: [
      "¡Hola{nm}! Qué gusto verte.",
      "¡Holi{nm}! ¿Cómo estás?",
      "¡Hola, hola{nm}! Soy C.U.T.Y.",
    ],
    en: [
      "Hi{nm}! So happy to see you.",
      "Hello{nm}! How are you?",
      "Hey there{nm}! I'm C.U.T.Y.",
    ],
  },
  {
    id: "wave",
    pattern: /\b(saluda|saludame|di hola|wave|say hi|say hello)\b/,
    gesture: "wave",
    mood: "happy",
    es: ["¡Hola, hola!"],
    en: ["Hiii!"],
  },
  {
    id: "thanks",
    pattern: /\b(gracias|thank you|thanks|thx)\b/,
    gesture: "ack",
    mood: "happy",
    es: ["¡De nada!", "¡Con gusto!"],
    en: ["You're welcome!", "Anytime!"],
  },
  {
    id: "toEnglish",
    pattern: /\b(habla en ingles|en ingles|speak english|in english)\b/,
    gesture: "ack",
    mood: "happy",
    switchLang: "en",
    en: ["Okay, switching to English!"],
  },
  {
    id: "toSpanish",
    pattern: /\b(habla en espanol|en espanol|speak spanish|in spanish)\b/,
    gesture: "ack",
    mood: "happy",
    switchLang: "es",
    es: ["¡Va, hablo en español!"],
  },
];

const FALLBACK: Record<Lang, readonly string[]> = {
  es: [
    "Eso no lo sé en este gemelo digital; en el robot real, Gemini te respondería. Prueba «baila», «saluda» o «¿qué puedes hacer?».",
    "Todavía estoy aprendiendo eso. ¿Quieres que baile mientras tanto?",
  ],
  en: [
    "I don't know that in this digital twin; on the real robot, Gemini would answer. Try “dance”, “wave” or “what can you do?”.",
    "I'm still learning that. Want me to dance meanwhile?",
  ],
};

const MATH_HINT =
  /(cuanto|calcula|what is|whats|how much|=|\d\s*[+\-*/x×÷]\s*\d|\bmas\b|\bmenos\b|\bpor\b|\bentre\b|plus|minus|times|divided)/;

export function reply(input: string, context: BrainContext): Reply {
  const text = normalize(input);
  const lang = detectLanguage(text, context.lang);
  const math =
    /\d/.test(text) && MATH_HINT.test(text) ? mathAnswer(text) : null;
  if (math !== null)
    return {
      id: "math",
      lang,
      text: lang === "es" ? `Eso da ${math}.` : `That's ${math}.`,
      gesture: "ack",
      mood: "happy",
    };
  for (const intent of INTENTS) {
    const match = text.match(intent.pattern);
    if (!match) continue;
    const replyLang = intent.switchLang ?? lang;
    let userName = context.userName;
    let line: string;
    if (intent.special === "joke") line = context.pick(JOKES[replyLang]);
    else if (intent.special === "time") {
      const hh = context.now.getHours();
      const mm = String(context.now.getMinutes()).padStart(2, "0");
      line = replyLang === "es" ? `Son las ${hh}:${mm}.` : `It's ${hh}:${mm}.`;
    } else if (intent.special === "date") {
      const day = context.now.toLocaleDateString(
        replyLang === "es" ? "es-MX" : "en-US",
        { weekday: "long", day: "numeric", month: "long", year: "numeric" },
      );
      line = replyLang === "es" ? `Hoy es ${day}.` : `Today is ${day}.`;
    } else if (intent.special === "getName" && !userName) {
      line =
        replyLang === "es"
          ? "Todavía no me has dicho tu nombre. Dime «me llamo…»."
          : "You haven't told me your name yet. Say “my name is…”.";
    } else {
      if (intent.special === "setName")
        userName = match[1].charAt(0).toUpperCase() + match[1].slice(1);
      line = context.pick(intent[replyLang] ?? intent.es ?? intent.en ?? [""]);
    }
    line = line
      .replace("{name}", userName)
      .replace("{nm}", userName ? `, ${userName}` : "");
    return {
      id: intent.id,
      lang: replyLang,
      text: line,
      gesture: intent.gesture,
      mood: intent.mood,
      ...(userName !== context.userName ? { userName } : {}),
      ...(intent.switchLang ? { switchLang: intent.switchLang } : {}),
    };
  }
  return {
    id: "fallback",
    lang,
    text: context.pick(FALLBACK[lang]),
    gesture: "think",
    mood: "thinking",
  };
}
