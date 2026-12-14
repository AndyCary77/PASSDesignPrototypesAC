import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, Check, File as FileIcon, FileX, Info, Mic, Search, Undo2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { FILE_UNAVAILABLE, useDeletedFileIds } from '../../../data/fileStore';
import {
  formatSourceDate, isDateKnown,
  diffWords, type ConflictStatement, type DiffSegment, type FieldConflict, type SourceExtract, type SourceRef,
} from './sourceMerge';

// The review-side pieces for drafts built from files, and from more than one source (AIOP-24513, AIOP-25366):
//  • Check source — the passage a field or section came from, with where in the file, and a way to open it.
//  • Conflicts (AIOP-26206) — where a source contradicts what a field held, the field is marked as a conflict: a
//    "Conflict" tag, and until the reviewer chooses, the whole Previous and New answers side by side in place of the
//    field, differences highlighted, "Use this" under each (WholeFieldConflict). Choosing is the only way to settle it.

const LINK = 'inline-flex items-center gap-1 text-body font-medium text-[rgb(154,38,214)] hover:underline cursor-pointer';

const hrefFor = (customerId: string, s: SourceRef) =>
  s.type === 'recording' ? `/customers/${customerId}/documents/recording/${s.id}` : `/customers/${customerId}/documents?tab=files`;

/** "5 Nov 2026", or "date unclear" when the source's date is missing or uncertain. Shown for reference only. */
function DateLabel({ date, uncertain }: { date?: string; uncertain?: boolean }) {
  return isDateKnown({ date, dateUncertain: uncertain }) ? <>{formatSourceDate(date)}</> : <>date unclear</>;
}

/** "Check source" — what each source said about this field or section, with where to find it. */
export function SourceExtractPopover({ customerId, fieldLabel, extracts, children }: {
  customerId: string;
  fieldLabel: string;
  extracts: SourceExtract[];
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const deleted = useDeletedFileIds(customerId);
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent side="bottom" align="end" sideOffset={8} className="w-[26rem] max-w-[calc(100vw-2rem)] max-h-[380px] flex flex-col p-0">
        <div className="px-4 py-3 border-b border-gray-100 flex-shrink-0">
          <p className="text-body font-semibold text-gray-900">Check source</p>
          <p className="text-body text-gray-600">Where "{fieldLabel}" was drafted from.</p>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
          {extracts.map((x, i) => {
            // A deleted file keeps the passage it was drafted from (so the reviewer can still check it), but can't be opened.
            const gone = x.source.type === 'file' && deleted.has(x.source.id);
            const Icon = gone ? FileX : x.source.type === 'file' ? FileIcon : Mic;
            return (
              <div key={i}>
                <p className="flex items-center gap-1.5 text-body font-semibold text-gray-900 min-w-0">
                  <Icon className="w-4 h-4 text-gray-500 flex-shrink-0" aria-hidden="true" />
                  <span className="truncate">{gone ? FILE_UNAVAILABLE : x.source.label}</span>
                </p>
                <p className="text-body text-gray-600 mt-0.5">
                  {x.location && <>{x.location} · </>}<DateLabel date={x.date} uncertain={x.dateUncertain} />
                </p>
                <blockquote className="mt-1.5 rounded-lg ring-1 ring-amber-300 bg-white px-3 py-2 text-body text-gray-800 leading-relaxed">
                  &ldquo;{x.text}&rdquo;
                </blockquote>
                {gone ? (
                  <p className="mt-1.5 text-body font-medium text-gray-700">{FILE_UNAVAILABLE}</p>
                ) : (
                  <button type="button" onClick={() => navigate(hrefFor(customerId, x.source))} className={`${LINK} mt-1.5`}>
                    {x.source.type === 'file' ? 'Open file' : 'Open recording'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** The "Check source" button itself, styled like its "Check transcript" sibling. */
export const checkSourceButtonClass = 'inline-flex items-center gap-1 whitespace-nowrap text-body font-medium text-gray-600 hover:text-gray-900 transition-colors cursor-pointer';
export const CheckSourceLabel = () => <><Search className="w-3.5 h-3.5" /> Check source</>;

/** "Drafted from Hospital Discharge Summary.pdf" — or "from 2 sources", or "from a file that is no longer available". */
export function SourceChip({ customerId, sources, verb = 'Drafted from' }: { customerId: string; sources: SourceRef[]; verb?: string }) {
  const deleted = useDeletedFileIds(customerId);
  const goneFile = sources.length === 1 && sources[0].type === 'file' && deleted.has(sources[0].id);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-2.5 py-0.5 text-sm font-semibold text-[rgb(109,27,152)] max-w-full">
      <span className="truncate">
        {verb} {sources.length > 1 ? `${sources.length} sources` : goneFile ? 'a file that is no longer available' : sources[0]?.label}
      </span>
    </span>
  );
}


/** "Conflict" — next to a field or section label. Words and an icon, so it never relies on colour alone. */
export function ConflictTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-sm font-semibold text-rose-800">
      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> Conflict
    </span>
  );
}

/**
 * In place of a field or section's answer while it has an unresolved conflict (AIOP-26206): the same draft review as
 * any other field, just with what it replaces shown beside it. New is styled exactly like a drafted field (amber) and
 * has the usual "Accept"; Previous sits beside it as a plain, read-only box with "Keep this". The words that differ are
 * highlighted. The "Conflict" tag by the field label is the only conflict-specific styling. Choosing is the only way to
 * settle it — the field's own Accept / Discard are hidden until then. Free text: New is editable in place ("type to
 * edit"), so a reviewer who wants neither as drafted types their own version and accepts that; once they start
 * typing, the highlights go from both boxes and its label becomes "New (edited)". No "Merged" option: on a real
 * contradiction a merge holds both answers, which is the contradiction itself.
 *
 * Only ever two answers: any further source replaced along the way isn't listed (Check source still has every
 * passage). Where each version came from is on hover of the ⓘ beside its label.
 */
export function WholeFieldConflict({ id, customerId, fieldLabel, conflict, previousText, newText, onUse }: {
  id?: string;
  customerId: string;
  fieldLabel: string;
  conflict: FieldConflict;
  /** The whole answer the field held before this update. */
  previousText: string;
  /** The whole answer Assessment Hero drafted into it. */
  newText: string;
  /** Called with the chosen side and the whole answer shown for it. */
  onUse: (side: 'previous' | 'new', text: string) => void;
}) {
  const deleted = useDeletedFileIds(customerId);
  const norm = (t: string) => t.trim().replace(/\s+/g, ' ');
  const statements = conflict.statements;
  const suggested = norm(conflict.suggested);
  let newIndex = statements.findIndex(s => s.source && (conflict.kind === 'text' ? suggested.includes(norm(s.text)) : suggested === norm(s.text)));
  if (newIndex < 0) newIndex = statements.length - 1;
  const rest = statements.filter((_, i) => i !== newIndex);
  // The other choice is normally Previous — the whole answer the field held before this update. If it held nothing,
  // it's the first source's answer that a later one replaced. And if the update left the field as it was (a source
  // in between disagreed, and a later one — or a legal document — said the same as the form), the choice is that
  // in-between source's answer (its ⓘ names the source).
  const heldSomething = !!previousText.trim() && previousText !== 'Not captured';
  const unchanged = heldSomething && norm(previousText) === norm(newText);
  const sourced = rest.filter(s => s.source && norm(s.text) !== norm(newText));
  const previous: ConflictStatement | undefined = heldSomething && !unchanged
    ? rest.find(s => !s.source) ?? { text: previousText }
    : sourced[0] ?? rest[0];
  const previousShown = heldSomething && !unchanged ? previousText : previous?.text ?? previousText;
  // Free text gets its differing words highlighted; a single answer (a dropdown, yes/no) differs as a whole anyway.
  // Free text only: the New answer can be edited in place before it's used.
  const editable = conflict.kind === 'text';
  const [draft, setDraft] = useState(newText);
  const edited = editable && norm(draft) !== norm(newText);
  const newShown = editable ? draft : newText;
  // Highlights help compare the two as drafted; once the reviewer starts typing they'd only distract, so they go
  // (both sides) — and come back if the edit is undone.
  const diff = conflict.kind === 'text' && !edited ? diffWords(previousShown, newShown) : null;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [draft]);

  const sourceName = (s: ConflictStatement) =>
    !s.source ? 'Already in the document before this update' : s.source.type === 'file' && deleted.has(s.source.id) ? FILE_UNAVAILABLE : s.source.label;

  // Plain render functions (not components), so the tooltips aren't remounted on every render.
  const sourceInfo = (s: ConflictStatement | undefined, role: string) => s && (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`${role} answer from: ${sourceName(s)}`}
          className="inline-flex items-center justify-center w-5 h-5 rounded text-gray-500 hover:text-gray-800 cursor-default outline-none focus-visible:ring-2 focus-visible:ring-[rgb(154,38,214)]/50"
        >
          <Info className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-sm bg-white text-gray-900 border border-gray-200 shadow-lg" arrowClassName="bg-white fill-white">
        <span className="font-semibold">{sourceName(s)}</span>
        {s.source && <> · <DateLabel date={s.date} uncertain={s.dateUncertain} /></>}
        {s.legal && <> · legal document</>}
      </TooltipContent>
    </Tooltip>
  );
  const label = (text: string, s?: ConflictStatement, hint?: string) => (
    <span className="flex items-center gap-x-1.5 text-body font-semibold text-gray-900">
      {text}
      {hint && <span className="font-normal text-gray-600">{hint}</span>}
      {sourceInfo(s, text)}
      {s?.legal && <span className="rounded-full bg-white border border-gray-300 px-2 text-sm font-semibold text-gray-700">Legal</span>}
    </span>
  );
  // A soft, rounded highlight. The rounding's breathing room comes from a box-shadow in the same colour rather than
  // padding, and there's no bold: the editable New box lays these same marks under its textarea, so they must take up
  // exactly the space the plain text does. box-decoration-clone rounds each line of a highlight that wraps.
  const MARK = 'rounded-[4px] bg-[#fef6c0] shadow-[0_0_0_2px_#fef6c0] box-decoration-clone';
  const highlighted = (segments: DiffSegment[] | undefined, text: string, hidden = false) =>
    segments
      ? segments.map((seg, i) => (seg.changed
        ? <mark key={i} className={`${MARK} ${hidden ? 'text-transparent' : 'text-gray-900'}`}>{seg.text}</mark>
        : <Fragment key={i}>{seg.text}</Fragment>))
      : text;
  const TEXT = 'text-body leading-relaxed break-words whitespace-pre-wrap';
  // The same text-link actions a drafted field has in its header row: Accept (green) on New; Keep this (amber, like
  // Discard — it keeps what was there) on Previous.
  const ACTION = 'inline-flex items-center gap-1 whitespace-nowrap text-body font-medium transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[rgb(154,38,214)]/50 rounded';
  const option = (side: 'previous' | 'new', role: string, text: string, segments: DiffSegment[] | undefined, s: ConflictStatement | undefined) => (
    <div className="min-w-0 flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        {/* New says it can be typed into until it has been; then it says it was. */}
        {label(role, s, side === 'new' && editable && !edited ? '(type to edit)' : undefined)}
        {side === 'new' ? (
          <button type="button" data-use-answer="" aria-label={`Accept the new answer for ${fieldLabel}`} onClick={() => onUse('new', text)} className={`${ACTION} text-green-700 hover:text-green-900`}>
            <Check className="w-3.5 h-3.5" aria-hidden="true" /> Accept
          </button>
        ) : (
          <button type="button" data-use-answer="" aria-label={`Keep the previous answer for ${fieldLabel}`} onClick={() => onUse('previous', text)} className={`${ACTION} text-amber-700 hover:text-amber-900`}>
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" /> Keep this
          </button>
        )}
      </div>
      {side === 'new' && editable ? (
        // A drafted field's amber box. The highlighted text sits underneath a transparent textarea holding the same
        // words, so it reads like the Previous box but can be typed into.
        <div className="relative flex-1 rounded-lg border-2 border-amber-300 bg-amber-50/40 focus-within:border-[rgb(154,38,214)] focus-within:ring-1 focus-within:ring-[rgb(154,38,214)] transition-colors">
          <div aria-hidden="true" className={`absolute inset-0 px-3 py-2 text-transparent ${TEXT}`}>{highlighted(segments, text, true)}{'\u200b'}</div>
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            rows={1}
            aria-label={`New answer for ${fieldLabel} — you can edit it before accepting it`}
            className={`relative block w-full resize-none overflow-hidden bg-transparent px-3 py-2 text-gray-900 caret-gray-900 outline-none ${TEXT}`}
          />
        </div>
      ) : (
        <p className={`flex-1 rounded-lg px-3 py-2 ${TEXT} ${side === 'new' ? 'border-2 border-amber-300 bg-amber-50/40 text-gray-900' : 'border border-gray-200 bg-white text-gray-800'}`}>
          {text ? highlighted(segments, text) : <span className="italic text-gray-500">Not captured</span>}
        </p>
      )}
    </div>
  );

  return (
    <div id={id} role="group" aria-label={`Conflict in ${fieldLabel}: keep the previous answer or accept the new one`} className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
      {option('previous', 'Previous', previousShown, diff?.before, previous)}
      {option('new', edited ? 'New (edited)' : 'New', newShown, diff?.after, statements[newIndex])}
    </div>
  );
}
