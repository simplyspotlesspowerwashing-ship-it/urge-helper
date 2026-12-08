// Extracts course text from docs/SPEC.md into content/course.generated.json, word for word.
// Run: npm run content. Re-run after exporting a new SPEC.md so the app always matches the spec.
// The script fails loudly if the spec's structure changes, instead of silently dropping text.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const spec = readFileSync(join(root, "docs/SPEC.md"), "utf8")
  .replace(/\r\n/g, "\n")
  // Markdown export escapes; the words themselves are unchanged.
  .replace(/\\([_*`\[\]()#>-])/g, "$1");

function section(startHeading, endPattern = /^## /m) {
  const start = spec.indexOf(startHeading + "\n");
  if (start < 0) throw new Error(`Missing section: ${startHeading}`);
  const rest = spec.slice(start + startHeading.length + 1);
  const end = rest.search(endPattern);
  return end < 0 ? rest : rest.slice(0, end);
}

const strip = (s) => s.replace(/\*\*/g, "").trim();
const unquote = (s) => s.trim().replace(/^"(.*)"$/s, "$1");

function field(block, label) {
  const m = block.match(new RegExp(`^${label}: (.+)$`, "m"));
  return m ? m[1].trim() : undefined;
}

function parseModule(n) {
  const heading = spec.match(new RegExp(`^## Module ${n}: .+$`, "m"));
  if (!heading) throw new Error(`Missing Module ${n}`);
  const body = section(heading[0]);
  const title = heading[0].replace(`## Module ${n}: `, "").trim();
  const intro = body.trim().split("\n\n")[0];
  const sessionRe = /^\*\*Session (\d): (.+?)\*\*$/gm;
  const marks = [...body.matchAll(sessionRe)];
  if (marks.length !== 5) throw new Error(`Module ${n}: expected 5 sessions, found ${marks.length}`);
  const sessions = marks.map((m, i) => {
    const from = m.index + m[0].length;
    const nextIdx = i + 1 < marks.length ? marks[i + 1].index : body.search(/^\*\*(Extra session|Apply day|Faith|Graduation)/m);
    const block = body.slice(from, nextIdx);
    const s = {
      n: Number(m[1]),
      title: m[2].trim(),
      lesson: field(block, "Lesson"),
      exercise: field(block, "Exercise"),
      reflection: unquote(field(block, "Reflection") ?? ""),
      saved: field(block, "Saved"),
    };
    for (const k of ["lesson", "exercise", "reflection", "saved"]) {
      if (!s[k]) throw new Error(`Module ${n} session ${s.n}: missing ${k}`);
    }
    return s;
  });
  const para = (label) => {
    const m = body.match(new RegExp(`^\\*\\*${label}[^*]*\\*\\*:? ?(.+)$`, "m"));
    return m ? strip(m[1]).replace(/^: /, "") : undefined;
  };
  const extraMatch = body.match(/^\*\*Extra session \(value-conflict profile only\): (.+?)\.\*\* Lesson: (.+?) Exercise: (.+)$/m);
  const extra = extraMatch
    ? { title: extraMatch[1].trim(), lesson: extraMatch[2].trim(), exercise: extraMatch[3].trim() }
    : undefined;
  const plainLine = (label) => {
    const m = body.match(new RegExp(`^${label}: (.+)$`, "m"));
    return m ? m[1].trim() : undefined;
  };
  return {
    n,
    title,
    method: intro.match(/^Method: (.+?) Goal:/)?.[1]?.trim(),
    goal: intro.match(/Goal: (.+)$/)?.[1]?.trim(),
    intro,
    sessions,
    extra,
    applyDay: para("Apply day"),
    faith: unquote(para("Faith reflection \\(if on\\)") ?? ""),
    graduation: para("Graduation \\(day 7\\)"),
    sourceNotes: plainLine("Source notes"),
    safetyNote: plainLine("Safety note for the build"),
  };
}

function parseTable(body) {
  const lines = body.split("\n").filter((l) => l.startsWith("|"));
  const rows = lines.slice(2).map((l) =>
    l
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim()),
  );
  return rows;
}

const modules = [1, 2, 3, 4, 5, 6].map(parseModule);
for (const m of modules) {
  if (!m.applyDay || !m.faith) throw new Error(`Module ${m.n}: missing apply day or faith reflection`);
}

const boosterBody = section("## Maintenance booster lessons");
const boosters = parseTable(boosterBody).map(([month, title, exercise]) => ({ month: Number(month), title, exercise }));
if (boosters.length !== 12) throw new Error("Expected 12 boosters");

const skillsBody = section("## Skills library");
const skills = parseTable(skillsBody).map(([name, what, length, unlocks, evidence]) => ({ name, what, length, unlocks, evidence }));
if (skills.length !== 11) throw new Error("Expected 11 skills");

const calendarBody = section("## Course calendar by track");
const boldPara = (label) => calendarBody.match(new RegExp(`^\\*\\*${label}:\\*\\* (.+)$`, "m"))?.[1]?.trim();
const weeklyReview = boldPara("Weekly review \\(same every week\\)");
const practiceWeeks = boldPara("Practice weeks \\(Intensive only\\)");
if (!weeklyReview || !practiceWeeks) throw new Error("Missing weekly review or practice week text");

const links = (cell) => [...cell.matchAll(/\[([^\]]+)\]\((https?:[^)]+)\)/g)].map((m) => ({ label: m[1], href: m[2] }));
const plain = (cell) => cell.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1");
const scienceBody = section("## Science foundation");
const scienceIntro = scienceBody.trim().split("\n\n")[0];
const science = {
  intro: plain(scienceIntro),
  introLinks: links(scienceIntro),
  methods: parseTable(scienceBody).map(([method, evidence, where]) => ({
    method,
    evidence: plain(evidence).replace(/ \(([^)]*)\)/, "").trim(),
    links: links(evidence),
    where,
  })),
  notUsed: plain(scienceBody.match(/^\*\*Not used:\*\* (.+)$/m)?.[1] ?? ""),
  notUsedLinks: links(scienceBody.match(/^\*\*Not used:\*\* (.+)$/m)?.[1] ?? ""),
};
if (science.methods.length !== 12 || !science.notUsed) throw new Error("Science table changed");
const sourcesBody = section("## Sources");
const sources = sourcesBody
  .split("\n")
  .filter((l) => l.startsWith("- "))
  .map((l) => {
    const t = l.slice(2).trim();
    const m = t.match(/^(.*?): (https?:\S+)$/);
    return m ? { label: m[1], href: m[2] } : { label: t };
  });

const out = { source: "docs/SPEC.md", modules, boosters, skills, weeklyReview, practiceWeeks, science, sources };
writeFileSync(join(root, "content/course.generated.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${modules.length} modules, ${modules.reduce((a, m) => a + m.sessions.length, 0)} sessions, ${boosters.length} boosters, ${skills.length} skills.`);
