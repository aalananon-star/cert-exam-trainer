import { questionText } from '../acronyms/extract';
import { fieldBox, fieldMarker, MARKER_R } from '../domain/diagramLinks';
import type { DiagramPayload } from '../domain/pbq';
import type { McqAnswer, McqPayload, Question } from '../domain/types';

const NUMBERED = /^(?:stage|step|phase)\s+(\d{1,2})$/i;
/** How far, in picture units, a diagram field's number may sit from its box. */
const MAX_FIELD_GAP = 150;
/** How much nearer a field's own box must be than the next candidate, so the number points at one box alone. */
const MIN_BOX_MARGIN = 20;

const plain = (s: string) => s.replace(/<[^>]*>/g, '').trim().toLowerCase();

/** The box whose text starts a field's name ("Client: unable to ..." names the box "Client"); the longest such box wins. */
function namedBox(name: string, nodes: DiagramPayload['nodes']) {
  const n = plain(name);
  return nodes
    .filter((b) => b.text && n.startsWith(plain(b.text)) && !/[\p{L}\p{N}]/u.test(n.charAt(plain(b.text).length)))
    .sort((a, b) => plain(b.text ?? '').length - plain(a.text ?? '').length)[0];
}

/**
 * Problems linking a diagram's fields to its picture; none for any other question type.
 * A field is listed below the picture with a number, and the same number is drawn on the picture at the field's anchor
 * (DiagramView). The rules, so that every field maps to exactly one box and a reader can follow the number:
 * - the anchor lies inside the picture, and its number belongs to one box (fieldBox: inside it, or nearest in its
 *   column, within 150 units, and clearly nearer than any other box);
 * - a field whose name starts with a box's text ("Client: unable to ...") sits on that box;
 * - a field named "Stage 2", "Step 2" or "Phase 2" is number 2, and a box with that text has field 2 alone (a name such
 *   as "2.4 hotfix" is not a number);
 * - every box without text has a field, or it could not be answered;
 * - numbers do not overlap each other and do not cover a box's text.
 */
export function diagramFieldProblems(q: Question): string[] {
  if (q.type !== 'pbq-diagram') return [];
  const d = q.payload as DiagramPayload;
  const bad: string[] = [];
  const names = d.zones.map((z) => z.name.trim().toLowerCase());
  if (new Set(names).size !== names.length) bad.push(`${q.id}: two fields share a name`);
  const owners = d.zones.map((z, i) => {
    if (z.x < 0 || z.y < 0 || z.x > d.width || z.y > d.height) bad.push(`${q.id}: field "${z.name}" lies outside the picture`);
    const own = fieldBox(d, z);
    if (!own || own.gap > MAX_FIELD_GAP) bad.push(`${q.id}: field "${z.name}" is far from every box`);
    else if (own.margin < MIN_BOX_MARGIN) bad.push(`${q.id}: field "${z.name}" does not point at one box alone`);
    const named = namedBox(z.name, d.nodes);
    if (own && named && named.id !== own.box.id) bad.push(`${q.id}: field "${z.name}" names box "${named.text}" but its number sits on box "${own.box.text ?? own.box.id}"`);
    const number = z.name.trim().match(NUMBERED);
    if (number && Number(number[1]) !== i + 1) bad.push(`${q.id}: field "${z.name}" is number ${i + 1} on the picture`);
    return own?.box.id;
  });
  for (const n of d.nodes) {
    const k = Number((n.text ?? '').trim().match(NUMBERED)?.[1]);
    if (Number.isFinite(k)) {
      const on = d.zones.flatMap((_, i) => (owners[i] === n.id ? [i] : []));
      if (on.length !== 1 || on[0] !== k - 1) bad.push(`${q.id}: the fields on box "${n.text}" are not field ${k} alone`);
    } else if (!n.text && !owners.includes(n.id)) bad.push(`${q.id}: box ${n.id} has no text and no field`);
  }
  d.zones.forEach((z, i) => {
    const a = fieldMarker(d, z);
    for (const w of d.zones.slice(i + 1)) {
      const b = fieldMarker(d, w);
      if (Math.hypot(a.x - b.x, a.y - b.y) < 2 * MARKER_R + 2) bad.push(`${q.id}: numbers of fields "${z.name}" and "${w.name}" overlap`);
    }
    for (const n of d.nodes) {
      if (n.text && a.x >= n.x && a.x <= n.x + n.w && a.y >= n.y && a.y <= n.y + n.h) bad.push(`${q.id}: the number of field "${z.name}" covers box "${n.text}"`);
    }
  });
  return bad;
}

/** Numbered list positions such as LLM01, ML05 or A03:, which go stale when a list is revised. */
export function listPositionTokens(q: Question): string[] {
  return questionText(q).match(/\b(LLM|ML)\d{2}\b|\bA\d{2}:/g) ?? [];
}

export const CONTENT_TARGETS = {
  mcq: 500,
  pbq: 80,
  perPbqType: 10,
  maxPositionShare: 0.35,
  maxLongestShare: 0.4,
  /** Multi-answer items: any authored position may hold a key in at most this share of items (random is about 0.4). */
  maxMultiPositionShare: 0.6,
  /** Multi-answer items: the single longest option may be a key in at most this share of items (random is about 0.41). */
  maxMultiLongestShare: 0.6,
  minMultisForBias: 40,
  minLongestShare: 0.1,
  minSinglesForLongest: 20,
  dupThreshold: 0.6,
} as const;

function trigrams(text: string): Set<string> {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + 2 < words.length; i++) out.add(words.slice(i, i + 3).join(' '));
  return out;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let both = 0;
  for (const x of a) if (b.has(x)) both++;
  return both / (a.size + b.size - both);
}

/** Pairs of questions whose stems share most of their word trigrams: [idA, idB, similarity]. */
export function nearDuplicates(questions: Question[], threshold: number = CONTENT_TARGETS.dupThreshold): [string, string, number][] {
  const grams = questions.map((q) => trigrams(q.stem));
  const out: [string, string, number][] = [];
  for (let i = 0; i < questions.length; i++) {
    for (let j = i + 1; j < questions.length; j++) {
      const s = jaccard(grams[i], grams[j]);
      if (s >= threshold) out.push([questions[i].id, questions[j].id, s]);
    }
  }
  return out;
}

function singles(questions: Question[]): { options: McqPayload['options']; key: string }[] {
  return questions
    .filter((q) => q.type === 'mcq-single')
    .map((q) => ({ options: (q.payload as McqPayload).options, key: (q.answer as McqAnswer).correct[0] }));
}

/** Share of single-answer MCQs whose key sits at each option position '0'..'3'. */
export function answerBalance(questions: Question[]): Record<string, number> {
  const s = singles(questions);
  const out: Record<string, number> = { '0': 0, '1': 0, '2': 0, '3': 0 };
  for (const { options, key } of s) {
    const pos = String(options.findIndex((o) => o.id === key));
    out[pos] = (out[pos] ?? 0) + 1;
  }
  for (const k of Object.keys(out)) out[k] = s.length ? out[k] / s.length : 0;
  return out;
}

function multis(questions: Question[]): { options: McqPayload['options']; keys: string[] }[] {
  return questions
    .filter((q) => q.type === 'mcq-multi')
    .map((q) => ({ options: (q.payload as McqPayload).options, keys: (q.answer as McqAnswer).correct }));
}

/** Of the multi-answer MCQs that have an option at each authored position '0'..'5', the share whose keys include it. */
export function multiKeyBalance(questions: Question[]): Record<string, number> {
  const m = multis(questions);
  const out: Record<string, number> = {};
  for (let pos = 0; pos < 6; pos++) {
    const having = m.filter(({ options }) => options.length > pos);
    out[String(pos)] = having.length ? having.filter(({ options, keys }) => keys.includes(options[pos].id)).length / having.length : 0;
  }
  return out;
}

/** Share of multi-answer MCQs whose single longest option is one of the keys. */
export function multiLongestTell(questions: Question[]): number {
  const m = multis(questions);
  if (m.length === 0) return 0;
  const tells = m.filter(({ options, keys }) => {
    const longest = options.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    return keys.includes(longest.id) && options.every((o) => o.id === longest.id || o.text.length < longest.text.length);
  });
  return tells.length / m.length;
}

/** Share of single-answer MCQs whose key is strictly the longest option. */
export function longestOptionTell(questions: Question[]): number {
  const s = singles(questions);
  if (s.length === 0) return 0;
  const tells = s.filter(({ options, key }) => {
    const len = options.find((o) => o.id === key)?.text.length ?? 0;
    return options.every((o) => o.id === key || o.text.length < len);
  });
  return tells.length / s.length;
}
