import type { FormField, Recording } from '../CareBridgePage';
import { mergeCandidates, parseSourceDate, type SourceExtract, type SourceRef } from './sourceMerge';

// "What Is Important To Me" — content taken from a real example of this
// assessment form. Every field starts blank; WIITM_FIELD_VALUES below is
// what a linked recording drafts in, matching the fields the real example
// actually had answers for — several required fields (the "Communication
// methods" ones) go unanswered even once drafted, same as the source.
export const WIITM_FIELDS_BLANK: FormField[] = [
  { id: 'living_arrangements', label: 'My living arrangements', type: 'text' },
  { id: 'relationships', label: 'Family and important relationships', type: 'text' },
  { id: 'life_routines', label: 'How I like to live my life (routines, habits etc)', type: 'text' },
  { id: 'important_places', label: 'Places and events that are important in my life', type: 'text' },
  { id: 'religious_preferences', label: 'Religious and cultural preferences', type: 'text' },
  { id: 'social_activities', label: 'Social activities, hobbies, things I like to do', type: 'text' },
  { id: 'pets', label: 'Pets (mine and visiting pets)', type: 'text' },
  { id: 'safety_support', label: 'Support I need for my safety and for the safety of those around me', type: 'text' },
  { id: 'concerns', label: 'My concerns or difficulties and the impact that these have upon me', type: 'text' },
  { id: 'other_important_info', label: 'Other important information about me', type: 'text' },
  { id: 'sight_support', label: 'How I would like you to support me', type: 'text' },
  { id: 'hearing_support', label: 'How I would like you to support me', type: 'text' },
  { id: 'body_language_support', label: 'How I would like you to support me', type: 'text' },
  { id: 'orientation_support', label: 'When and how to offer support', type: 'text' },
  { id: 'self_awareness_support', label: 'When and how to offer support', type: 'text' },
  { id: 'memory_support', label: 'When and how to offer support', type: 'text' },
  { id: 'daily_living_support', label: 'When and how to offer support', type: 'text' },
  { id: 'health_treatments_support', label: 'When and how to offer support', type: 'text' },
  { id: 'finances_support', label: 'When and how to offer support', type: 'text' },
  { id: 'othersupport', label: 'When and how to offer support', type: 'text' },
  {
    id: 'allergies_unrelated_to_nhm',
    label: 'Allergies not related to nutrition and hydration or medication. Please refer to medication or nutrition and hydration assessment forms',
    type: 'textarea',
  },
];

// `transcriptIndex` is this field's answer line in EDITH_WIITM_TRANSCRIPT
// (CareBridgePage.tsx) — the question immediately precedes it — so "Check
// transcript" can jump straight to where each value was drafted from.
const WIITM_FIELD_DRAFT_DATA: Record<string, { value: string; transcriptIndex: number }> = {
  living_arrangements: { value: 'I live with my husband and my son.', transcriptIndex: 1 },
  relationships: { value: 'I live with my husband and my son, but I have a daughter who lives elsewhere.', transcriptIndex: 3 },
  life_routines: { value: 'I wake up at about 10:00 a.m. and then I have some breakfast and then I go for a walk, and then I have a little lunch, and then I watch some telly, then I have some dinner, and then I go to sleep.', transcriptIndex: 5 },
  important_places: { value: 'I always celebrate my birthday and for my birthday, I always go to the Air Museum.', transcriptIndex: 7 },
  religious_preferences: { value: "I always was Christian, but in later years I've become a little bit more agnostic. I don't really know anything.", transcriptIndex: 9 },
  social_activities: { value: 'I do bowls and I like to play tennis.', transcriptIndex: 11 },
  pets: { value: "No, I don't like pets. I have allergies.", transcriptIndex: 13 },
  safety_support: { value: "No support really. I have a walking stick, but I don't need any support.", transcriptIndex: 15 },
  concerns: { value: "It's just general ageing really. I just can't move as well as I used to.", transcriptIndex: 17 },
  other_important_info: { value: 'Not really. Just a simple woman.', transcriptIndex: 19 },
  allergies_unrelated_to_nhm: { value: 'I have allergies (in the context of not liking pets).', transcriptIndex: 21 },
};

/** What a linked recording drafts in — same fields, un-reviewed, everything else stays blank. */
export const WIITM_FIELDS_DRAFT: FormField[] = WIITM_FIELDS_BLANK.map(field => {
  const draft = WIITM_FIELD_DRAFT_DATA[field.id];
  if (!draft) return field;
  return { ...field, value: draft.value, reviewed: false, sourceLines: [{ index: draft.transcriptIndex, highlight: draft.value }] };
});

/**
 * Same content as WIITM_FIELDS_DRAFT, but as an already-completed document
 * rather than a pending CareBridge draft — used for Vera, whose WIITM is
 * being shown filled in without the recording/review framing (see the note
 * on her Assessments list entry and Care and Support Plan). `reviewed: true`
 * with no `sourceLines` drops the Check transcript/Accept row entirely,
 * same mechanism as asCompletedDocument in CareBridgePage.tsx.
 */
export const WIITM_FIELDS_COMPLETE: FormField[] = WIITM_FIELDS_BLANK.map(field => {
  const draft = WIITM_FIELD_DRAFT_DATA[field.id];
  if (!draft) return field;
  return { ...field, value: draft.value, reviewed: true };
});

// The page-layout groups this single-section document is actually broken
// into — a heading, an optional sub-heading, and the field(s) (if any) that
// follow it, in source order. FormFieldsView is called once per group with
// fields, so each group with drafted content gets its own "accept all".
export interface WiitmGroup {
  heading?: string;
  subheading?: string;
  fieldIds: string[];
}

export const WIITM_GROUPS: WiitmGroup[] = [
  { heading: 'What is important to me', fieldIds: [] },
  {
    subheading: 'What you need to know and do to respect my lifestyle choices in respect to:',
    fieldIds: [
      'living_arrangements', 'relationships', 'life_routines', 'important_places', 'religious_preferences',
      'social_activities', 'pets', 'safety_support', 'concerns', 'other_important_info',
    ],
  },
  { heading: 'Communication methods', fieldIds: [] },
  { subheading: 'Sight (include glasses and any other aids)', fieldIds: ['sight_support'] },
  { subheading: 'Hearing (include hearing aids, voice levels)', fieldIds: ['hearing_support'] },
  { subheading: 'Body language (include sign language and any other aids)', fieldIds: ['body_language_support'] },
  { heading: 'Support to make my own decisions', fieldIds: [] },
  { subheading: 'Orientation', fieldIds: ['orientation_support'] },
  { subheading: 'Self-awareness', fieldIds: ['self_awareness_support'] },
  { subheading: 'Memory', fieldIds: ['memory_support'] },
  { subheading: 'Daily living (what to wear/eat/do)', fieldIds: ['daily_living_support'] },
  { subheading: 'Health treatments', fieldIds: ['health_treatments_support'] },
  { subheading: 'Finances', fieldIds: ['finances_support'] },
  { subheading: 'Other', fieldIds: ['othersupport'] },
  { fieldIds: ['allergies_unrelated_to_nhm'] },
];

// ─── Updating a completed form from later sources (AIOP-26206 conflicts demo) ──────────────────────────────────────
// Vera's form was completed in August. Her 3-Month Review recording (CareBridgePage, VERA_WIITM_REVIEW_TRANSCRIPT)
// has something new for three of its fields:
//  • Living arrangements — contradicts it ("I live with my husband and my son" → she lives alone now). The recording
//    is right; accepting is the correct call, but the reviewer should see what's being replaced.
//  • Pets — contradicts it ("I don't like pets. I have allergies" → Paul's dog visits and she doesn't mind him). Both
//    are partly true: accepting as suggested would drop her allergy, so the right move is to edit, then accept.
//  • Social activities — only adds to it (a Thursday lunch club), so it merges with nothing flagged.
//  • How I like to live my life — one block of text that disagrees on two separate points (she now gets up at 7, not
//    10; chair exercises instead of a walk). The draft blends the two, so the review lists each point as its own
//    Previous / New row (`points`) rather than comparing two whole paragraphs.
// Her social worker's review letter (file vb-9, 20 Nov) has one thing: that she gets up at about 8, when Paul leaves
// for work. Run together with the recording (the `?demo=conflicts` link adds the letter first), her routine becomes
// the one field where several sources AND several points disagree: wake time is 10am (form) → 8am (letter) → 7am
// (recording), linked into one row with the letter's 8am as "Also said"; the walk is a plain row (only the recording
// changed it). Each two-way merge records its own pairs — against the draft as it stood — just as the product does.
// `contradicts` stands in for the model's judgement; `value` is the answer the model would write, in her voice.
interface WiitmFieldUpdate {
  value: string;
  contradicts?: boolean;
  /** Recordings: the transcript line it came from. */
  line?: number;
  /** The source's own words — a transcript excerpt, or a passage of the file. */
  highlight: string;
  /** Files: where in the file. */
  location?: string;
  /**
   * Several separate disagreements within one block of text — each the earlier wording (in the draft as it stood when
   * this source was merged) and this source's.
   */
  points?: { previous: string; new: string }[];
}

/** Keyed by customer, then source (`recording:<id>` / `file:<id>`), then field id. */
const WIITM_UPDATES: Record<string, Record<string, Record<string, WiitmFieldUpdate>>> = {
  'vera-bramwell': {
    'recording:wiitm-review3': {
      living_arrangements: {
        value: "I live on my own now. My husband moved into Greenacres Nursing Home in November, and my son Paul has his own flat in Wilnecote.",
        contradicts: true,
        line: 1,
        highlight: "It's just me now. My husband went into Greenacres Nursing Home in November, and Paul's got his own flat over in Wilnecote.",
      },
      life_routines: {
        value: "I wake up at about 7:00 a.m., before the carers come at half past, and then I have some breakfast and do my chair exercises. Then I have a little lunch, watch some telly, have some dinner, and go to sleep.",
        contradicts: true,
        line: 7,
        highlight: "I'm up at seven now — the carers come at half past. And I don't go out walking since the fall, I do my chair exercises after breakfast instead.",
        // Merged after the letter, so its "previous" wake time is the letter's 8am, not the form's 10am.
        points: [
          { previous: 'I wake up at about 8:00 a.m.', new: 'I wake up at about 7:00 a.m.' },
          { previous: 'After breakfast I go for a walk', new: 'After breakfast I do my chair exercises' },
        ],
      },
      social_activities: {
        value: "I've started going to the lunch club at the church hall on Thursdays. My son Paul drops me off.",
        line: 3,
        highlight: "I've started going to the lunch club at the church hall on Thursdays — Paul drops me off.",
      },
      pets: {
        value: "My son Paul brings his dog Biscuit when he visits on Sundays. I don't mind him.",
        contradicts: true,
        line: 5,
        highlight: "Paul brings his dog Biscuit when he comes on a Sunday. I don't mind him, he's a good boy.",
      },
    },
    'recording:wiitm-phone': {
      important_places: {
        value: "I always celebrate my birthday and for my birthday, I always go to the Air Museum. Every Christmas I go to the carol service at St Editha's — Paul takes me.",
        line: 1,
        highlight: "They're doing the carol service at St Editha's on the twentieth — Paul's taking me. I never miss it, every Christmas.",
      },
    },
    'file:vb-9': {
      life_routines: {
        value: "I wake up at about 8:00 a.m., when my son Paul leaves for work, and then I have some breakfast and then I go for a walk, and then I have a little lunch, and then I watch some telly, then I have some dinner, and then I go to sleep.",
        contradicts: true,
        location: 'Page 1 — Daily routine',
        highlight: "She is usually up at around 8am, when Paul leaves for work.",
        points: [{ previous: 'I wake up at about 10:00 a.m.', new: 'I wake up at about 8:00 a.m.' }],
      },
    },
  },
};

/** Whether this recording has anything authored for this customer's What Is Important To Me. */
export function hasWiitmUpdate(customerId: string, recordingId: string): boolean {
  return !!WIITM_UPDATES[customerId]?.[`recording:${recordingId}`];
}

/** A source to update the form from: a recording, or a file from the Files tab. */
export type WiitmSource =
  | { type: 'recording'; recording: Recording }
  | { type: 'file'; id: string; name: string; date?: string };

/**
 * Merges one or more sources into the form as it stands, in the order given (AIOP-25366 / AIOP-26206): each field
 * any of them has something for goes back to pending review and remembers what it was; where answers contradict,
 * the field takes the last one and records every answer that disagreed as the conflict. Fields none of them covered
 * are left alone.
 */
export function applyWiitmUpdate(fields: FormField[], customerId: string, sources: WiitmSource[]): FormField[] {
  const runs = sources
    .map(src => {
      const key = src.type === 'recording' ? `recording:${src.recording.id}` : `file:${src.id}`;
      const ref: SourceRef = src.type === 'recording'
        ? { type: 'recording', id: src.recording.id, label: src.recording.label }
        : { type: 'file', id: src.id, label: src.name };
      const date = src.type === 'recording' ? parseSourceDate(src.recording.recordingMeta) : src.date;
      return { src, ref, date, updates: WIITM_UPDATES[customerId]?.[key] };
    })
    .filter(r => r.updates);
  if (!runs.length) return fields;
  const runId = `upd-${Date.now()}`;
  return fields.map(f => {
    const mine = runs.filter(r => r.updates![f.id]);
    if (!mine.length) return f;
    const candidates = mine.map(r => {
      const u = r.updates![f.id];
      return { source: r.ref, date: r.date, value: u.value, text: u.value, contradicts: u.contradicts };
    });
    const extracts: SourceExtract[] = mine.map(r => {
      const u = r.updates![f.id];
      const location = r.src.type === 'recording'
        ? `Transcript, ${r.src.recording.transcript[u.line ?? 0]?.time ?? ''}`
        : u.location;
      return { source: r.ref, date: r.date, location, text: u.highlight };
    });
    const merged = mergeCandidates(candidates, 'text', { value: f.value });
    // Separate disagreements within the block: every source's pairs, in merge order, each tagged with that source.
    const points = mine.flatMap(r => (r.updates![f.id].points ?? []).map(pt => ({ ...pt, source: r.ref, date: r.date })));
    if (merged.conflict && points.length) merged.conflict = { ...merged.conflict, points };
    // Check transcript follows the last recording that said something about this field.
    const lastRecording = [...mine].reverse().find(r => r.src.type === 'recording');
    const recordingUpdate = lastRecording?.updates![f.id];
    const last = mine[mine.length - 1];
    return {
      ...f,
      value: merged.value ?? f.value,
      reviewed: false,
      reviewedBy: undefined,
      reviewedAt: undefined,
      sourceLines: recordingUpdate?.line !== undefined ? [{ index: recordingUpdate.line, highlight: recordingUpdate.highlight }] : undefined,
      update: {
        id: runId,
        sourceLabel: mine.map(r => r.ref.label).join(', '),
        sourceKind: last.ref.type,
        sourceId: last.ref.id,
        recordingId: lastRecording?.ref.id,
        sources: mine.map(r => r.ref),
        extracts,
        conflict: merged.conflict,
        previous: { value: f.value, reviewed: f.reviewed, reviewedBy: f.reviewedBy, reviewedAt: f.reviewedAt, sourceLines: f.sourceLines },
      },
    };
  });
}

/** Publish: the update is now part of the finished form — no draft markers left. */
export function publishWiitmFields(fields: FormField[]): FormField[] {
  return fields.map(f => (f.update ? { ...f, update: undefined } : f));
}
