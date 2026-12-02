// Exporta la guía de armado de la versión fija a datos del sitio.
// Fuente: docs/guides/armado-cuty-fijo/index.html (la guía interactiva, en español).
// Traducción al inglés y notas de la armada real: scripts/data/build-guide/.
// También copia la guía interactiva y sus imágenes a public/guides/armado/.
// Uso, desde web/: node scripts/export-build-guide.mjs
import { log } from "node:console";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(web, "..");
const guideDir = join(root, "docs/guides/armado-cuty-fijo");
const en = JSON.parse(
  readFileSync(join(web, "scripts/data/build-guide/en.json"), "utf8"),
);
const extras = JSON.parse(
  readFileSync(join(web, "scripts/data/build-guide/extras.json"), "utf8"),
);

/** Extrae el arreglo literal `const STEPS = [...]` respetando cadenas y anidamiento. */
function extractSteps(html) {
  const start = html.indexOf("[", html.indexOf("const STEPS"));
  let depth = 0;
  let quote = null;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) return html.slice(start, i + 1);
  }
  throw new Error("STEPS array not found");
}

// Las animaciones usan pad(), BX() y dos encuadres; aquí solo importan los textos.
const literal = extractSteps(
  readFileSync(join(guideDir, "index.html"), "utf8"),
);
const steps = new Function(
  "pad",
  "BX",
  "BOARD_ALL",
  "OVER",
  `return ${literal};`,
)(
  (box) => box,
  () => [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
);

const chapterNames = {
  inicio: ["Before you start", "Antes de empezar"],
  placa: ["The board", "La placa"],
  revisar: ["Short test", "Revisión"],
  energia: ["Power", "Energía"],
  modulos: ["Modules", "Módulos"],
  encender: ["First power-up", "Primera prueba"],
  carcasa: ["The body", "El cuerpo"],
};
const text = (line) => (Array.isArray(line) ? line[1] : line);

const chapters = [];
const out = steps.map((step, index) => {
  const tr = en[step.id];
  if (!tr) throw new Error(`missing English text for ${step.id}`);
  const es = {
    title: step.title,
    lines: step.lines.map(text),
    note: step.note?.[1],
    need: step.need,
    check: step.check,
    more: step.more,
  };
  for (const [field, value] of Object.entries(
    extras.esOverrides[step.id] ?? {},
  )) {
    if (field === "lines")
      for (const [i, line] of Object.entries(value)) es.lines[Number(i)] = line;
    else es[field] = value;
  }
  // Mismo número de renglones en los dos idiomas: la vista los numera.
  for (const field of ["lines", "need", "more"]) {
    if ((es[field]?.length ?? 0) !== (tr[field]?.length ?? 0))
      throw new Error(
        `${step.id}.${field}: ${es[field]?.length} ES vs ${tr[field]?.length} EN`,
      );
  }
  if (!!es.note !== !!tr.note || !!es.check !== !!tr.check)
    throw new Error(`${step.id}: note/check mismatch between languages`);
  const note = extras.buildNotes[step.id];
  if (!chapters.length || chapters.at(-1).id !== step.ch)
    chapters.push({
      id: step.ch,
      en: chapterNames[step.ch][0],
      es: chapterNames[step.ch][1],
      from: index + 1,
      to: index + 1,
    });
  chapters.at(-1).to = index + 1;
  return {
    id: step.id,
    chapter: step.ch,
    noteKind: step.note?.[0],
    detailImage: extras.detailImages.includes(step.id),
    code: extras.code[step.id],
    es: { ...es, buildNote: note?.es },
    en: { ...tr, buildNote: note?.en },
  };
});

const data = {
  source: "docs/guides/armado-cuty-fijo/index.html",
  chapters,
  steps: out,
};
writeFileSync(
  join(web, "src/data/buildGuide.generated.json"),
  JSON.stringify(data, null, 1) + "\n",
);

const dest = join(web, "public/guides/armado");
mkdirSync(dest, { recursive: true });
for (const item of ["index.html", "img2d", "img3d", "det"])
  cpSync(join(guideDir, item), join(dest, item), { recursive: true });
log(
  `Exported ${out.length} steps in ${chapters.length} chapters and copied the interactive guide.`,
);
