import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy as CopyIcon,
  Download,
  Wrench,
} from "lucide-react";
import guide from "../data/buildGuide.generated.json";
import { bi, repo, source, type Copy } from "../data/project";
import { useLocale } from "../state/Locale";
import "./build-guide.css";

type StepText = {
  title: string;
  lines: string[];
  note?: string;
  need?: string[];
  check?: string;
  more?: string[];
  buildNote?: string;
};
type Step = {
  id: string;
  chapter: string;
  noteKind?: string;
  detailImage: boolean;
  code?: { lang: string; file: string; text: string };
  es: StepText;
  en: StepText;
};
const steps = guide.steps as Step[];
const chapters = guide.chapters;
const base = import.meta.env.BASE_URL;
const guideUrl = `${base}guides/armado/index.html`;
const stepImage = (id: string) => `${base}guides/armado/img2d/${id}.webp`;
const detailImage = (id: string) => `${base}guides/armado/det/${id}.webp`;
const noteLabels: Record<string, Copy> = {
  tip: bi("Tip", "Tip"),
  warn: bi("Careful", "Ojo"),
  ok: bi("Good to know", "Bien"),
  hw: bi("Screws", "Tornillos"),
};
const bringUp = [
  {
    id: "donde-medir-cortos",
    anchor: "2-prueba-de-cortos",
    title: bi("Short test", "Prueba de cortos"),
    text: bi(
      "Battery disconnected, multimeter on the beep. J1 inside its two gold holes, then one probe on each screw of J6 and J5. Normal: a 1 on the screen and no beep; the BAT light may glow faintly on J6 and J5 beeps briefly while its capacitors charge.",
      "Batería desconectada y multímetro en el sonido. J1 dentro de sus dos agujeros dorados, y luego una punta en cada tornillo de J6 y J5. Normal: un 1 en la pantalla y sin pitido; en J6 la luz BAT puede prender débil y J5 pita un momento mientras se cargan sus capacitores.",
    ),
  },
  {
    id: "buck-ajuste",
    anchor: "3-ajuste-del-buck-a-6-v",
    title: bi("6 V for the servos", "6 V para los servos"),
    text: bi(
      "Both switches on, red probe on OUT+ and black on OUT− of the buck, and turn the CV potentiometer until it reads 6.0. A 0.00 reading almost always means the switches in J2 and J3 are missing or off.",
      "Los dos interruptores prendidos, roja en OUT+ y negra en OUT− del buck, y gira el potenciómetro CV hasta que marque 6.0. Si marca 0.00, casi siempre faltan o están apagados los interruptores de J2 y J3.",
    ),
  },
  {
    id: "j6-convertidor-5v",
    anchor: "4-convertidor-de-5-v-de-la-raspberry-j6",
    title: bi("5 V for the Raspberry Pi", "5 V para la Raspberry Pi"),
    text: bi(
      "J6 is not a 5 V input: it outputs battery voltage, through the 5 A fuse, to the input of a 5 V 5 A USB-C converter. Red to the top hole, black to the bottom.",
      "J6 no es una entrada de 5 V: de ahí sale la batería, por el fusible de 5 A, hacia la entrada de un convertidor de 5 V 5 A con USB‑C. Rojo al agujero de arriba, negro al de abajo.",
    ),
  },
  {
    id: "interruptores",
    anchor: "5-interruptores",
    title: bi("Two switches", "Dos interruptores"),
    text: bi(
      "Main switch on the pedestal's left as you face the screen, wired to J2; servo switch on the right, wired to J3. Turn on the main one first and off last.",
      "El principal va a la izquierda del pedestal viendo la pantalla, conectado a J2; el de servos a la derecha, en J3. El principal se prende primero y se apaga al final.",
    ),
  },
];
const stats = [
  ["44", bi("steps", "pasos")],
  ["27", bi("printed parts", "piezas impresas")],
  ["52", bi("screws", "tornillos")],
  ["3", bi("servos", "servos")],
] as const;

export default function BuildGuide() {
  const { locale, t } = useLocale();
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const rail = useRef<HTMLOListElement>(null);
  const step = steps[index];
  const text = step[locale];
  const chapter = chapters.find((c) => c.id === step.chapter)!;
  const chapterSteps = useMemo(
    () =>
      steps
        .map((s, i) => ({ s, i }))
        .filter(({ s }) => s.chapter === step.chapter),
    [step.chapter],
  );
  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(steps.length - 1, next)));
    setCopied(false);
  };

  useEffect(() => {
    // Precarga la imagen del siguiente paso para que el cambio sea inmediato.
    const next = steps[index + 1];
    if (next) new Image().src = stepImage(next.id);
    // Centra la miniatura activa moviendo solo la tira, nunca la página:
    // scrollIntoView también desplazaría la ventana al cargar.
    const strip = rail.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="step"]');
    if (strip && active)
      strip.scrollLeft =
        active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2;
  }, [index]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.target instanceof HTMLElement &&
      event.target.closest("pre, summary")
    )
      return;
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else return;
    event.preventDefault();
  };
  const copyCode = async () => {
    if (!step.code) return;
    try {
      await navigator.clipboard.writeText(step.code.text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="build-guide"
      className="build-guide surface"
      aria-labelledby="build-guide-title"
    >
      <div className="build-head">
        <div className="build-intro">
          <span className="eyebrow">
            10 / {t(bi("BUILD GUIDE", "GUÍA DE ARMADO"))}
          </span>
          <h2 id="build-guide-title">
            <span>{t(bi("Build one yourself.", "Ármalo tú mismo."))}</span>
            <span className="heading-accent">
              {t(
                bi(
                  "44 steps. No engineering degree.",
                  "44 pasos. Sin ser ingeniero.",
                ),
              )}
            </span>
          </h2>
          <p className="build-lead">
            {t(
              bi(
                "The guide the team used to assemble the fixed version, from the three boxes to a robot that waves back. Written for someone who has never soldered: every step says what you need and how to check it worked.",
                "La guía con la que el equipo armó la versión fija, de las tres cajas a un robot que te saluda. Escrita para alguien que nunca ha soldado: cada paso dice qué necesitas y cómo revisar que quedó bien.",
              ),
            )}
          </p>
        </div>
        <div className="build-side">
          <dl className="build-stats">
            {stats.map(([value, label]) => (
              <div key={value + label.en}>
                <dt>{value}</dt>
                <dd>{t(label)}</dd>
              </div>
            ))}
          </dl>
          <div className="build-actions">
            <a
              className="button primary"
              href={guideUrl}
              target="_blank"
              rel="noreferrer"
            >
              {t(bi("Open the interactive guide", "Abrir la guía interactiva"))}
              <ArrowUpRight size={15} />
            </a>
            <a
              className="button secondary"
              href={source("docs/guides/armado-cuty-fijo/README.md")}
              target="_blank"
              rel="noreferrer"
            >
              {t(bi("Read it on GitHub", "Leerla en GitHub"))}
              <ArrowUpRight size={15} />
            </a>
            <a
              className="text-link"
              href={source("hardware/cad/carcasa_v17_fija/STL_imprimir")}
              target="_blank"
              rel="noreferrer"
            >
              <Download size={15} />
              {t(bi("27 STL files to print", "Los 27 STL para imprimir"))}
            </a>
          </div>
        </div>
      </div>

      <div
        className="build-chapters"
        role="tablist"
        aria-label={t(bi("Guide stages", "Etapas de la guía"))}
      >
        {chapters.map((c, i) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === step.chapter}
            onClick={() => go(c.from - 1)}
          >
            <span className="mono">0{i + 1}</span>
            <strong>{t(c)}</strong>
            <span className="build-range">
              {c.from === c.to ? c.from : `${c.from}–${c.to}`}
            </span>
          </button>
        ))}
      </div>

      <div
        className="build-viewer"
        role="group"
        aria-roledescription={t(bi("step viewer", "visor de pasos"))}
        aria-label={t(bi("Assembly steps", "Pasos de armado"))}
        onKeyDown={onKeyDown}
      >
        <figure className="build-figure">
          <img
            key={step.id}
            src={stepImage(step.id)}
            alt={`${t(bi("Step", "Paso"))} ${index + 1}: ${text.title}`}
            width={852}
            height={747}
            decoding="async"
          />
          {locale === "en" && (
            <figcaption className="mono">
              ILLUSTRATIONS LABELLED IN SPANISH, AS BUILT
            </figcaption>
          )}
        </figure>

        <article className="build-step" aria-live="polite">
          <p className="build-count mono">
            {t(bi("STEP", "PASO"))} {String(index + 1).padStart(2, "0")} /{" "}
            {steps.length} · {t(chapter).toUpperCase()}
          </p>
          <h3>{text.title}</h3>
          <ol className="build-lines">
            {text.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          {step.code && (
            <div className="build-code">
              <div>
                <span className="mono">{step.code.file}</span>
                <button type="button" onClick={copyCode}>
                  {copied ? <Check size={14} /> : <CopyIcon size={14} />}
                  {copied
                    ? t(bi("Copied", "Copiado"))
                    : t(bi("Copy", "Copiar"))}
                </button>
              </div>
              <pre tabIndex={0}>
                <code>{step.code.text}</code>
              </pre>
            </div>
          )}
          {step.detailImage && (
            <img
              className="build-detail"
              src={detailImage(step.id)}
              alt={t(bi("Detail diagram", "Diagrama de detalle"))}
              loading="lazy"
              decoding="async"
            />
          )}
          {text.note && step.noteKind && (
            <p className={`build-note ${step.noteKind}`}>
              <b>{t(noteLabels[step.noteKind])}</b>
              {text.note}
            </p>
          )}
          {text.buildNote && (
            <p className="build-note real">
              <b>
                <Wrench size={13} aria-hidden="true" />
                {t(bi("From the real build", "De la armada real"))}
              </b>
              {text.buildNote}
            </p>
          )}
          {text.more && (
            <details className="build-more">
              <summary>{t(bi("More details", "Más detalles"))}</summary>
              <ul>
                {text.more.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>
          )}
          {text.need && (
            <div className="build-need">
              <span className="mono">{t(bi("YOU NEED", "NECESITAS"))}</span>
              <ul>
                {text.need.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {text.check && (
            <p className="build-check">
              <Check size={16} aria-hidden="true" />
              <span>
                <b>{t(bi("Check:", "Revisa:"))}</b> {text.check}
              </span>
            </p>
          )}
          <div className="build-nav">
            <button
              type="button"
              className="build-arrow"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label={t(bi("Previous step", "Paso anterior"))}
            >
              <ArrowLeft size={18} />
            </button>
            <div
              className="build-progress"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={steps.length}
              aria-valuenow={index + 1}
              aria-label={t(bi("Guide progress", "Avance de la guía"))}
            >
              <span
                style={{ width: `${((index + 1) / steps.length) * 100}%` }}
              />
            </div>
            <button
              type="button"
              className="build-arrow"
              onClick={() => go(index + 1)}
              disabled={index === steps.length - 1}
              aria-label={t(bi("Next step", "Paso siguiente"))}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </article>
      </div>

      <ol
        className="build-rail"
        ref={rail}
        aria-label={t(bi("Steps in this stage", "Pasos de esta etapa"))}
      >
        {chapterSteps.map(({ s, i }) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={i === index ? "step" : undefined}
              aria-label={`${t(bi("Step", "Paso"))} ${i + 1}: ${s[locale].title}`}
            >
              <img
                src={stepImage(s.id)}
                alt=""
                loading="lazy"
                decoding="async"
                width={852}
                height={747}
              />
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="bringup">
        <div className="bringup-head">
          <span className="eyebrow">
            {t(bi("ELECTRICAL BRING-UP", "PUESTA EN MARCHA ELÉCTRICA"))}
          </span>
          <h3>{t(bi("Power it up safely.", "Préndelo sin sustos."))}</h3>
          <p>
            {t(
              bi(
                "What we checked with a multimeter on the real board before connecting the Raspberry Pi and the servos.",
                "Lo que revisamos con un multímetro en la placa real antes de conectar la Raspberry Pi y los servos.",
              ),
            )}
          </p>
          <a
            className="text-link"
            href={source("docs/guides/puesta-en-marcha-electrica/README.md")}
            target="_blank"
            rel="noreferrer"
          >
            {t(
              bi("Full bring-up guide with photos", "Guía completa con fotos"),
            )}
            <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="bringup-grid">
          {bringUp.map((card, i) => (
            <a
              key={card.id}
              className="bringup-card"
              href={`${repo}/blob/main/docs/guides/puesta-en-marcha-electrica/README.md#${card.anchor}`}
              target="_blank"
              rel="noreferrer"
            >
              <img
                src={`${base}guides/bringup/${card.id}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
                width={1000}
                height={750}
              />
              <span className="mono">0{i + 1}</span>
              <h4>{t(card.title)}</h4>
              <p>{t(card.text)}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
