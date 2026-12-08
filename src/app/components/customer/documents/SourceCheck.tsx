import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, File as FileIcon, FileX, Info, Mic, Search } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { FILE_UNAVAILABLE, useDeletedFileIds } from '../../../data/fileStore';
import {
  formatSourceDate, isDateKnown,
  type ConflictStatement, type FieldConflict, type SourceExtract, type SourceRef,
} from './sourceMerge';

// The review-side pieces for drafts built from files, and from more than one source (AIOP-24513, AIOP-25366):
//  • Check source — the passage a field or section came from, with where in the file, and a way to open it.
//  • Conflicts (AIOP-26206) — where a source contradicts what a field held, the field takes the new answer and is
//    marked as a conflict: a "Conflict" tag, and a compact Previous / New comparison underneath while it's
//    unreviewed (ConflictPanel) — the only rose box; the drafted field stays amber like any suggestion. Nothing is picked for the reviewer: the header row's
//    actions read "Keep previous" / "Accept new" on a conflict, so habit-clicking "Accept" doesn't apply.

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
 * Under a field or section with a conflict, while it's unreviewed. However many sources disagree, it's one conflict
 * with each distinct answer shown once:
 *  • New — the answer drafted into the field (the last source added, or a legal document's);
 *  • Previous — what the field held before this update (or, if it held nothing, the first source's answer);
 *  • Also said — any other source in the same run whose answer was replaced on the way (several sources in one run).
 * Previous on the left; New on the right with any "Also said" answers stacked under it (incoming sources share the
 * right-hand column and its darker border), two at most before "Show N more". A source's
 * side shows its own words (its Check source passage), not the drafted rewrite in the field above. Where each came
 * from is on hover of the ⓘ; with more than two answers the dates show too, since the newest *added* isn't always
 * the most recent. Rose here only — the field keeps the amber of any drafted suggestion.
 */
export function ConflictPanel({ id, customerId, fieldLabel, conflict, extracts, reviewed }: {
  id?: string;
  customerId: string;
  fieldLabel: string;
  conflict: FieldConflict;
  /** Every Check source passage behind the field — each side shows its own source's words. */
  extracts?: SourceExtract[];
  /** Accepted: nothing left to show. */
  reviewed?: boolean;
}) {
  const deleted = useDeletedFileIds(customerId);
  const [showAll, setShowAll] = useState(false);
  if (reviewed) return null;
  const norm = (t: string) => t.trim().replace(/\s+/g, ' ');
  const statements = conflict.statements;
  const suggested = norm(conflict.suggested);
  let newIndex = statements.findIndex(s => s.source && (conflict.kind === 'text' ? suggested.includes(norm(s.text)) : suggested === norm(s.text)));
  if (newIndex < 0) newIndex = statements.length - 1;
  const rest = statements.filter((_, i) => i !== newIndex);
  const previous = rest.find(s => !s.source) ?? rest[0];
  const alsoSaid = rest.filter(s => s !== previous);
  const showDates = statements.length > 2;
  const MAX_ALSO = 2;
  const visibleAlso = showAll ? alsoSaid : alsoSaid.slice(0, MAX_ALSO);

  const words = (s: ConflictStatement) =>
    (s.source && extracts?.find(x => x.source.type === s.source!.type && x.source.id === s.source!.id)?.text) || s.text;
  const sourceName = (s: ConflictStatement) =>
    !s.source ? 'Already in the document before this update' : s.source.type === 'file' && deleted.has(s.source.id) ? FILE_UNAVAILABLE : s.source.label;

  // A plain render function (not a component), so the tooltips aren't remounted on every render.
  const answer = (s: ConflictStatement, label: string, key: string, incoming = false, className = '') => (
    <li key={key} className={`min-w-0 flex flex-col gap-1 ${className}`}>
      <span className="flex flex-wrap items-center gap-x-1.5 text-sm font-semibold text-gray-800">
        {label}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={`${label} answer from: ${sourceName(s)}`}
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
        {showDates && s.source && <span className="font-normal text-gray-600"><DateLabel date={s.date} uncertain={s.dateUncertain} /></span>}
        {s.legal && <span className="rounded-full bg-white border border-gray-300 px-2 font-semibold text-gray-700">Legal</span>}
      </span>
      <q className={`flex-1 rounded-md border bg-white px-3 py-2 text-body break-words ${incoming ? 'border-rose-300 text-gray-900' : 'border-rose-200 text-gray-700'}`}>{words(s)}</q>
    </li>
  );

  return (
    <div id={id} role="group" aria-label={`Conflict in ${fieldLabel}`} className="mt-2 rounded-lg border border-rose-300 bg-rose-50 p-2.5">
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {answer(previous, 'Previous', 'previous')}
        {answer(statements[newIndex], 'New', 'new', true)}
        {/* Other incoming sources stack under New, in the right-hand column, styled like it. */}
        {visibleAlso.map((s, i) => answer(s, 'Also said', `also-${i}`, true, 'sm:col-start-2'))}
      </ul>
      {alsoSaid.length > MAX_ALSO && (
        <button type="button" onClick={() => setShowAll(v => !v)} className="mt-2 sm:ml-[calc(50%+0.3125rem)] text-sm font-semibold text-[rgb(109,27,152)] hover:underline cursor-pointer">
          {showAll ? 'Show fewer' : `Show ${alsoSaid.length - MAX_ALSO} more`}
        </button>
      )}
    </div>
  );
}
