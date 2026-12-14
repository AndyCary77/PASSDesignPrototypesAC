// What happens when more than one source (a recording or file), or a source and what's already in the document,
// have something to say about the same field (AIOP-24513 / AIOP-25366 / AIOP-26206). Pure logic and types only, so
// the review UI and the update engines can both use it.
//
// The rules, as built (AIOP-26206 — agreed with Hugh, 8 Dec: "mark where they disagree, never pick"):
//  • Sources merge in the order they were added: each one merges into the draft as it stands (a two-way merge —
//    the field's current answer plus one new source). No source dates are compared.
//  • Information that fits together is simply merged, with nothing flagged.
//  • Where a source contradicts what the field holds, the field gets ONE answer — the newer source's — and the
//    conflict is recorded beside it: what the field held, and what the source said. Answers aren't stacked up, so
//    accepting never publishes an answer that contradicts itself.
//  • The reviewer settles it with the normal actions: accept the new answer, edit it (if both are partly true), or
//    keep what was there. Nothing extra to pick from.
//  • Files only (AIOP-24513): on a single-answer field, a legal document's answer (LPA, DNACPR, signed consent) is
//    the one kept, never overridden by a later source.
//
// In the real product the model decides what contradicts and what is just extra; here it's authored mock data.

export interface SourceRef {
  type: 'recording' | 'file';
  id: string;
  label: string;
}

export interface SourceMeta {
  /** Date of the source itself, YYYY-MM-DD, for display. Missing when it couldn't be worked out. */
  date?: string;
  /** A date was found but isn't certain (a handwritten or smudged date, say). */
  dateUncertain?: boolean;
  /** A legal document: a Lasting Power of Attorney, a DNACPR, a signed consent. */
  legal?: boolean;
}

/** One statement in a conflict: the words (or answer) and where they came from. */
export interface ConflictStatement extends SourceMeta {
  /** The source that said it. Undefined when it was already in the document before this update. */
  source?: SourceRef;
  /** The words as they appear in the field (free text), or the answer (single-answer fields). */
  text: string;
}

export interface FieldConflict {
  /** 'text': a free-text answer. 'value': a single-answer field (dropdown, yes/no, a table's rows). Wording only. */
  kind: 'text' | 'value';
  /** Every answer that disagrees, in the order they were merged — what the field held first, when it held something. */
  statements: ConflictStatement[];
  /** The answer Assessment Hero put in the field, so the review can tell whether the reviewer has since edited it. */
  suggested: string;
  /**
   * Free text only: when one block of text disagrees on several separate points ("lives with a dog" vs "a cat", and
   * "walks on Saturdays" vs "Fridays"), each point as its own pair — the earlier wording and the new. In the product
   * these are the pairs the model returns; here they're authored. Kept as data only: since 14 Dec the review compares
   * the two whole answers with the differing words highlighted (diffWords), rather than showing these snippets.
   */
  points?: ConflictPoint[];
}

/** One disagreement within a block of text: the wording in the draft as it stood, and the wording a source brought. */
export interface ConflictPoint extends SourceMeta {
  previous: string;
  new: string;
  /** The source that brought `new`. */
  source?: SourceRef;
}

/** A run of words in a whole-field comparison, and whether it differs from the other version. */
export interface DiffSegment {
  text: string;
  changed: boolean;
}

/**
 * Word-level comparison of two versions of a field, for the conflict review: each side comes back as segments, with
 * the words the other side doesn't have marked as changed. Plain text matching (longest common subsequence of words),
 * not the model — so it's deterministic and always agrees with what's on screen. Spaces between two changed words are
 * folded into the change, so a reworded phrase highlights as one run.
 */
export function diffWords(before: string, after: string): { before: DiffSegment[]; after: DiffSegment[] } {
  const tokens = (t: string) => t.match(/\S+|\s+/g) ?? [];
  const a = tokens(before);
  const b = tokens(after);
  // Case and punctuation don't count as a difference ("exercises. Then" vs "and then"): only the words do.
  const bare = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}:'’]/gu, '');
  const same = (x: string, y: string) => (/^\s+$/.test(x) && /^\s+$/.test(y)) || x === y || (bare(x) !== '' && bare(x) === bare(y));
  // LCS table, filled from the end.
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = same(a[i], b[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const aChanged = new Array(a.length).fill(true);
  const bChanged = new Array(b.length).fill(true);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (same(a[i], b[j])) { aChanged[i] = false; bChanged[j] = false; i++; j++; }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++;
    else j++;
  }
  const segments = (toks: string[], changed: boolean[]): DiffSegment[] => {
    // A space between two changed words joins them.
    const flags = toks.map((t, i) => changed[i] || (/^\s+$/.test(t) && changed[i - 1] === true && changed[i + 1] === true));
    // A space never counts as a change on its own.
    toks.forEach((t, i) => { if (/^\s+$/.test(t) && !(flags[i - 1] && flags[i + 1])) flags[i] = false; });
    const out: DiffSegment[] = [];
    toks.forEach((t, i) => {
      const last = out[out.length - 1];
      if (last && last.changed === flags[i]) last.text += t;
      else out.push({ text: t, changed: flags[i] });
    });
    return out;
  };
  return { before: segments(a, aChanged), after: segments(b, bChanged) };
}

/** One source's answer for a field, before merging. */
export interface Candidate extends SourceMeta {
  source: SourceRef;
  value?: string;
  rows?: string[][];
  /** The answer as one line of text, for listing. */
  text: string;
  /**
   * Free text only: this answer contradicts what's already there or another source's (in the product, the model's
   * call). Without it, differing free text is just more information, merged with nothing flagged.
   */
  contradicts?: boolean;
}

/** The passage a drafted field or section came from — what "Check source" shows. */
export interface SourceExtract {
  source: SourceRef;
  /** Where in it: "Page 2 — Medication on discharge", or "Transcript, 10:14". */
  location?: string;
  text: string;
  date?: string;
  dateUncertain?: boolean;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-11-05' -> '5 Nov 2026'. */
export function formatSourceDate(iso: string | undefined): string {
  if (!iso) return 'date unknown';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** '5 Sep 2026' (how a recording states its date) -> '2026-09-05'. */
export function parseSourceDate(text: string): string | undefined {
  const m = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})/.exec(text.trim());
  if (!m) return undefined;
  const month = MONTHS.indexOf(m[2]);
  return month < 0 ? undefined : `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

/** A date is only shown as certain if it exists and isn't flagged uncertain. */
export const isDateKnown = (s: SourceMeta) => !!s.date && !s.dateUncertain;

/** Oldest first, undated first. Only used to list new Medical History entries in date order — never to decide a conflict. */
export function sortOldestFirst<T extends SourceMeta>(items: T[]): T[] {
  return [...items].sort((a, b) => (isDateKnown(a) ? a.date! : '').localeCompare(isDateKnown(b) ? b.date! : ''));
}

const keyOf = (v: { value?: string; rows?: string[][] }) => JSON.stringify([v.value ?? '', v.rows ?? null]);
const isCaptured = (v: { value?: string; rows?: string[][] }) => !!v.value || !!v.rows?.length;
const describe = (v: { value?: string; rows?: string[][] }) =>
  v.rows ? (v.rows.map(r => r.join(' · ')).join('; ') || 'No entries') : (v.value ?? '');
/** "the form is on the fridge door" -> "the form is on the fridge door." so statements read as sentences when joined. */
const asSentence = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/**
 * Merges every source's answer for one field, in the order the sources were added, on top of what was already
 * there (`previous`). With only one distinct answer there's nothing to flag. Otherwise:
 *  • free text that only adds to what's there is joined, nothing flagged;
 *  • free text that `contradicts` — and any single-answer field — takes the newest answer (a legal document's, if
 *    one gave an answer) and records every answer that disagreed as the conflict.
 */
export function mergeCandidates(
  candidates: Candidate[],
  kind: 'text' | 'value',
  previous: { value?: string; rows?: string[][] } = {},
): { value?: string; rows?: string[][]; conflict?: FieldConflict } {
  const last = candidates[candidates.length - 1];
  type Answer = ConflictStatement & { value?: string; rows?: string[][] };
  const seen = new Set<string>();
  const statements: Answer[] = [];
  const add = (s: Answer) => {
    const k = keyOf(s);
    if (seen.has(k)) return;
    seen.add(k);
    statements.push(s);
  };
  if (isCaptured(previous)) add({ text: describe(previous), value: previous.value, rows: previous.rows });
  for (const c of candidates) add({ source: c.source, date: c.date, dateUncertain: c.dateUncertain, legal: c.legal, text: c.text, value: c.value, rows: c.rows });

  if (statements.length <= 1) return { value: last.value, rows: last.rows };

  // Information that fits together ("I live with my daughter" + "I live with my son") is merged, nothing flagged.
  if (kind === 'text' && !last.rows && !candidates.some(c => c.contradicts)) {
    return { value: statements.map(s => asSentence(s.text)).join(' ') };
  }

  const strip = ({ source, date, dateUncertain, legal, text }: ConflictStatement): ConflictStatement => ({ source, date, dateUncertain, legal, text });
  const legal = candidates.filter(c => c.legal);
  const kept = legal.length ? legal[legal.length - 1] : last;
  return { value: kept.value, rows: kept.rows, conflict: { kind, statements: statements.map(strip), suggested: describe(kept) } };
}
