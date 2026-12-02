import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Bot, Mic, Send, Volume2, VolumeX } from "lucide-react";
import { bi } from "../data/project";
import { useLocale } from "../state/Locale";
import { reply, type Lang, type Reply } from "../twin/brain";
import { askGemini, type Turn } from "../twin/gemini";
import { askOllama } from "../twin/ollama";
import {
  TwinController,
  type LogLine,
  type TwinState,
} from "../twin/controller";
import "./digital-twin.css";

const TwinScene = lazy(() => import("../viewer/TwinScene"));

/* Web Speech API: tipos mínimos porque no todos los navegadores la exponen. */
interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<RecognitionResult>;
      }) => void)
    | null;
}
type RecognitionConstructor = new () => RecognitionLike;
const recognitionApi = () => {
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}

interface Message {
  id: number;
  who: "me" | "bot" | "sys";
  text: string;
  meta?: string;
}
interface Hud {
  state: TwinState;
  head: number;
  left: number;
  right: number;
  face: string;
}

const CHIPS = [
  bi("Hello", "Hola"),
  bi("Who are you?", "¿Quién eres?"),
  bi("Dance", "Baila"),
  bi("Raise your arms", "Levanta los brazos"),
  bi("Look left", "Mira a la izquierda"),
  bi("Look right", "Mira a la derecha"),
  bi("Tell me a joke", "Cuéntame un chiste"),
  bi("Give me a hug", "Dame un abrazo"),
  bi("Who made you?", "¿Quién te creó?"),
  bi("Go to sleep", "Duerme"),
];
const pick = <T,>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)];
/* Para la voz: «C.U.T.Y» se lee como nombre, no letra por letra. */
const spoken = (text: string, lang: Lang) =>
  text.replace(/C\.U\.T\.Y\.?/g, lang === "es" ? "Cuti" : "Cutie");

function chooseVoice(lang: Lang) {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const preferred =
    lang === "es"
      ? ["es-MX", "es-US", "es-419", "es-ES", "es"]
      : ["en-US", "en-GB", "en"];
  for (const tag of preferred) {
    const voice = voices.find((v) =>
      v.lang.replace("_", "-").toLowerCase().startsWith(tag.toLowerCase()),
    );
    if (voice) return voice;
  }
  return null;
}

/**
 * Gemelo digital de C.U.T.Y: el modelo 3D real con sus tres servos y su cara,
 * manejado por un cerebro local. No se conecta al robot físico ni a Gemini;
 * el micrófono solo se abre al pulsar su botón.
 */
export default function DigitalTwin() {
  const { t, locale } = useLocale();
  const controller = useMemo(() => new TwinController(), []);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [log, setLog] = useState<readonly LogLine[]>([]);
  const [hud, setHud] = useState<Hud>({
    state: "IDLE",
    head: 0,
    left: 0,
    right: 0,
    face: "idle",
  });
  const [voiceOn, setVoiceOn] = useState(true);
  const [listening, setListening] = useState(false);
  const [draft, setDraft] = useState("");
  const messageId = useRef(0);
  const busy = useRef(false);
  const queue = useRef<string[]>([]);
  const userName = useRef("");
  const replyLang = useRef<Lang>(locale);
  // Clave de Gemini escrita por la persona: vive solo en este navegador.
  const [geminiKey, setGeminiKey] = useState(() => {
    try {
      return sessionStorage.getItem("cuty-gemini-key") ?? "";
    } catch {
      return "";
    }
  });
  const geminiRef = useRef(geminiKey);
  const history = useRef<Turn[]>([]);
  const sleeping = useRef(false);
  const voiceRef = useRef(voiceOn);
  const recognition = useRef<RecognitionLike | null>(null);
  const greeted = useRef(false);
  const messagesBox = useRef<HTMLDivElement>(null);
  const logBox = useRef<HTMLDivElement>(null);
  const [canListen] = useState(() => recognitionApi() !== null);
  const handleRef = useRef<(text: string) => void>(() => {});

  useEffect(() => {
    replyLang.current = locale;
  }, [locale]);
  useEffect(() => {
    voiceRef.current = voiceOn;
  }, [voiceOn]);

  // El 3D solo se monta al acercarse y solo dibuja mientras está a la vista.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting && !document.hidden);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "200px" },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => controller.subscribe(() => setLog(controller.log)),
    [controller],
  );
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      const pose = controller.pose;
      setHud({
        state: controller.state,
        head: Math.round(pose.HEAD_PAN),
        left: Math.round(pose.LEFT_ARM),
        right: Math.round(pose.RIGHT_ARM),
        face: controller.mood,
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [active, controller]);
  useEffect(() => {
    const box = messagesBox.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages]);
  useEffect(() => {
    const box = logBox.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [log]);
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
      recognition.current?.stop();
    },
    [],
  );

  const add = useCallback((message: Omit<Message, "id">) => {
    setMessages((list) => [
      ...list.slice(-59),
      { ...message, id: ++messageId.current },
    ]);
  }, []);

  const speak = useCallback(
    (text: string, lang: Lang, done: () => void) => {
      const start = () => {
        controller.setTalking(true, performance.now());
        controller.setState("SPEAKING");
      };
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        controller.setTalking(false, performance.now());
        done();
      };
      const synth = window.speechSynthesis;
      if (
        !voiceRef.current ||
        !synth ||
        typeof SpeechSynthesisUtterance === "undefined"
      ) {
        start();
        window.setTimeout(
          finish,
          Math.max(1200, Math.min(6500, text.length * 55)),
        );
        return;
      }
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(spoken(text, lang));
      utterance.lang = lang === "es" ? "es-MX" : "en-US";
      const voice = chooseVoice(lang);
      if (voice) utterance.voice = voice;
      utterance.pitch = 1.35;
      utterance.rate = 1.03;
      utterance.onend = finish;
      utterance.onerror = finish;
      start();
      synth.speak(utterance);
      // Algunos navegadores no disparan onend; el respaldo evita quedar en SPEAKING.
      window.setTimeout(finish, Math.max(4000, text.length * 120));
    },
    [controller],
  );

  const handle = useCallback(
    (raw: string, silent = false) => {
      const text = raw.trim().slice(0, 200);
      if (!text) return;
      if (busy.current) {
        queue.current.push(text);
        return;
      }
      busy.current = true;
      if (!silent) add({ who: "me", text });
      controller.heard(text, replyLang.current === "es" ? "Escuché" : "Heard");
      controller.setState("THINKING");
      controller.setMood("thinking");
      const answer = reply(text, {
        lang: replyLang.current,
        userName: userName.current,
        now: new Date(),
        pick,
      });
      const respond = (answer: Reply) => {
        if (answer.userName) userName.current = answer.userName;
        if (answer.switchLang) replyLang.current = answer.switchLang;
        sleeping.current = answer.id === "sleep";
        controller.setMood(answer.mood);
        controller.play(answer.gesture, performance.now());
        add({
          who: "bot",
          text: answer.text,
          meta: `${answer.gesture} · ${answer.mood}`,
        });
        speak(answer.text, answer.lang, () => {
          controller.setState(sleeping.current ? "SLEEPING" : "IDLE");
          if (!sleeping.current)
            window.setTimeout(() => {
              if (controller.state === "IDLE") controller.setMood("idle");
            }, 1800);
          busy.current = false;
          const next = queue.current.shift();
          if (next) handleRef.current(next);
        });
      };
      const key = geminiRef.current.trim();
      if (!key) {
        window.setTimeout(() => respond(answer), 450 + Math.random() * 300);
        return;
      }
      const note = (message: string) => controller.info(`[AI] ${message}`);
      const ask = /^ollama/i.test(key)
        ? askOllama(key, history.current, text, replyLang.current, note)
        : askGemini(key, history.current, text, replyLang.current);
      ask
        .then((fromGemini) => {
          history.current = [
            ...history.current,
            { role: "user" as const, text },
            { role: "model" as const, text: fromGemini.text },
          ].slice(-12);
          controller.info(`[AI] ${fromGemini.id} reply received`);
          respond(fromGemini);
        })
        .catch((error: Error) => {
          controller.info(`[AI] ${error.message} · local reply`);
          respond(answer);
        });
    },
    [add, controller, speak],
  );

  useEffect(() => {
    handleRef.current = handle;
  }, [handle]);
  useEffect(() => {
    geminiRef.current = geminiKey;
    try {
      if (geminiKey) sessionStorage.setItem("cuty-gemini-key", geminiKey);
      else sessionStorage.removeItem("cuty-gemini-key");
    } catch {
      /* almacenamiento no disponible: la clave queda solo en memoria */
    }
  }, [geminiKey]);

  // Saludo inicial cuando el modelo ya cargó (sin voz: el navegador exige un clic antes).
  useEffect(() => {
    if (!loaded || greeted.current) return;
    greeted.current = true;
    add({
      who: "bot",
      text: t(
        bi(
          "Hi! I'm C.U.T.Y's digital twin. Type or press the mic and talk to me. Try “dance” or “look left”.",
          "¡Hola! Soy el gemelo digital de C.U.T.Y. Escríbeme o pulsa el micrófono y háblame. Prueba «baila» o «mira a la izquierda».",
        ),
      ),
      meta: "wave · happy",
    });
    controller.info(
      "[SIM] Digital twin ready · cuty.glb · HEAD_PAN / LEFT_ARM / RIGHT_ARM",
    );
    controller.setMood("happy");
    controller.play("wave", performance.now());
    window.setTimeout(
      () => controller.state === "IDLE" && controller.setMood("idle"),
      2400,
    );
  }, [loaded, add, controller, t]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    handle(draft);
    setDraft("");
  };

  const toggleMic = () => {
    const Api = recognitionApi();
    if (!Api) return;
    if (listening) {
      recognition.current?.stop();
      return;
    }
    window.speechSynthesis?.cancel();
    const rec = new Api();
    recognition.current = rec;
    rec.lang = replyLang.current === "es" ? "es-MX" : "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalText = "";
    let interim = "";
    rec.onstart = () => {
      setListening(true);
      controller.setState("LISTENING");
      controller.setMood("listening");
    };
    rec.onresult = (event) => {
      interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      setDraft(finalText || interim);
    };
    rec.onerror = (event) => {
      if (event.error !== "no-speech" && event.error !== "aborted")
        add({
          who: "sys",
          text: t(
            bi(
              "I couldn't use the microphone. Check the browser permission or type your message.",
              "No pude usar el micrófono. Revisa el permiso del navegador o escribe tu mensaje.",
            ),
          ),
        });
    };
    rec.onend = () => {
      setListening(false);
      const heard = (finalText || interim).trim();
      setDraft("");
      if (heard) handle(heard);
      else {
        controller.setState("IDLE");
        controller.setMood("idle");
      }
    };
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = stage.current?.getBoundingClientRect();
    if (!bounds) return;
    controller.setPointer(
      ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
      performance.now(),
    );
  };

  const fallback = (
    <div className="twin-fallback" role="status">
      {t(
        bi(
          "3D view unavailable on this device.",
          "La vista 3D no está disponible en este dispositivo.",
        ),
      )}
      <button
        className="button secondary"
        onClick={() => setAttempt((n) => n + 1)}
      >
        {t(bi("Retry", "Reintentar"))}
      </button>
    </div>
  );

  return (
    <section className="digital-twin paper" id="digital-twin" ref={root}>
      <div className="twin-head">
        <p className="eyebrow">
          <Bot size={14} /> {t(bi("DIGITAL TWIN", "GEMELO DIGITAL"))}
        </p>
        <h2>
          {t(bi("Talk to C.U.T.Y.", "Háblale a C.U.T.Y."))}{" "}
          <span>{t(bi("She answers and moves.", "Responde y se mueve."))}</span>
        </h2>
        <p className="twin-lead">
          {t(
            bi(
              "The real CAD model with its three servo axes (HEAD_PAN, LEFT_ARM, RIGHT_ARM) and the face frames rendered for its screen. Say hello and she waves; ask her to dance, look left or raise her arms. Replies here are local; the physical robot answers with Gemini Live.",
              "El modelo CAD real con sus tres ejes de servo (HEAD_PAN, LEFT_ARM, RIGHT_ARM) y los cuadros de cara de su pantalla. Salúdala y te saluda; pídele que baile, que mire a la izquierda o que levante los brazos. Aquí las respuestas son locales; el robot físico responde con Gemini Live.",
            ),
          )}
        </p>
      </div>
      <div className="twin-grid">
        <div className="twin-viewport">
          <div className="twin-stage" ref={stage} onPointerMove={onPointerMove}>
            <span className="twin-tag">
              <i data-state={hud.state} />
              {t(
                bi(
                  "Simulation · robot not connected",
                  "Simulación · robot no conectado",
                ),
              )}
            </span>
            {!loaded && (
              <span className="twin-loading" role="status">
                {t(bi("Loading the 3D model…", "Cargando el modelo 3D…"))}
              </span>
            )}
            {seen && (
              <Boundary key={attempt} fallback={fallback}>
                <Suspense fallback={null}>
                  <TwinScene
                    controller={controller}
                    active={active}
                    onLoaded={() => setLoaded(true)}
                  />
                </Suspense>
              </Boundary>
            )}
            <span className="twin-hint">
              {t(bi("Drag to rotate", "Arrastra para girar"))}
            </span>
          </div>
          <dl
            className="twin-hud"
            aria-label={t(
              bi("Simulated robot state", "Estado simulado del robot"),
            )}
          >
            <div>
              <dt>{t(bi("State", "Estado"))}</dt>
              <dd data-testid="twin-state">{hud.state}</dd>
            </div>
            <div>
              <dt>HEAD_PAN</dt>
              <dd data-testid="twin-head">{hud.head}°</dd>
            </div>
            <div>
              <dt>LEFT_ARM</dt>
              <dd data-testid="twin-left">{hud.left}°</dd>
            </div>
            <div>
              <dt>RIGHT_ARM</dt>
              <dd data-testid="twin-right">{hud.right}°</dd>
            </div>
            <div>
              <dt>{t(bi("Face", "Cara"))}</dt>
              <dd>{hud.face}</dd>
            </div>
          </dl>
        </div>
        <div className="twin-side">
          <div className="twin-chat">
            <div className="twin-chat-head">
              <strong>{t(bi("Conversation", "Conversación"))}</strong>
              <button
                type="button"
                className="twin-toggle"
                aria-pressed={voiceOn}
                onClick={() => {
                  if (voiceOn) window.speechSynthesis?.cancel();
                  setVoiceOn(!voiceOn);
                }}
              >
                {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
                {t(bi("Voice", "Voz"))}
              </button>
            </div>
            <div className="twin-messages" ref={messagesBox} aria-live="polite">
              {messages.map((message) => (
                <p key={message.id} className={`twin-msg ${message.who}`}>
                  {message.text}
                  {message.meta && <small>{message.meta}</small>}
                </p>
              ))}
            </div>
            <div className="twin-chips">
              {CHIPS.map((chip) => (
                <button
                  key={chip.en}
                  type="button"
                  onClick={() => handle(t(chip))}
                >
                  {t(chip)}
                </button>
              ))}
            </div>
            <form className="twin-form" onSubmit={submit}>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={200}
                placeholder={t(
                  bi(
                    "Type something… (e.g. “hello”)",
                    "Escribe algo… (p. ej. «hola»)",
                  ),
                )}
                aria-label={t(
                  bi("Message for C.U.T.Y", "Mensaje para C.U.T.Y"),
                )}
              />
              {canListen && (
                <button
                  type="button"
                  className={`twin-mic${listening ? " on" : ""}`}
                  onClick={toggleMic}
                  aria-pressed={listening}
                  aria-label={t(
                    bi("Talk with the microphone", "Hablar con el micrófono"),
                  )}
                >
                  <Mic size={18} />
                </button>
              )}
              <button
                type="submit"
                className="twin-send"
                aria-label={t(bi("Send", "Enviar"))}
              >
                <Send size={17} />
              </button>
            </form>
            <label className="twin-key">
              <span>
                {geminiKey
                  ? /^ollama/i.test(geminiKey)
                    ? t(bi("Ollama on", "Ollama activo"))
                    : t(bi("Gemini on", "Gemini activo"))
                  : t(
                      bi(
                        "Gemini key or “ollama”",
                        "Clave de Gemini u «ollama»",
                      ),
                    )}
              </span>
              <input
                type={/^ollama/i.test(geminiKey) ? "text" : "password"}
                value={geminiKey}
                onChange={(event) => setGeminiKey(event.target.value)}
                placeholder="AIza… / ollama:llama3.2"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
          </div>
          <div className="twin-log" ref={logBox} aria-label="Log">
            {log.map((line) => (
              <div key={line.id} className={line.kind}>
                {line.text}
              </div>
            ))}
          </div>
          <p className="twin-note">
            {t(
              bi(
                "Visual simulation: it sends nothing to the STM32 and its limits are not the robot's calibration profile. The microphone uses your browser's speech recognition only after you press it.",
                "Simulación visual: no envía nada al STM32 y sus límites no son el perfil de calibración del robot. El micrófono usa el reconocimiento de voz de tu navegador solo después de pulsarlo.",
              ),
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
