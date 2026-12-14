import { useState, useRef, useEffect } from 'react'
import StatusBar from '../../assets/StatusBar'
import BottomSheet from '../../assets/BottomSheet'
import { formFor } from './formPreviews'

// ─── Read-only form view ─────────────────────────────────────
//
// Lets someone glance at the form they're recording for — mainly newer
// staff with one device and no printout. Two entry points, one screen:
//   - during recording (Record → "View form"): a persistent RecordingBar
//     sits under the header, so it's never in doubt that the mic is still
//     open, and tapping it is the way back;
//   - before recording (Consent → "Preview the form"): same view, no bar.
//
// The form itself mirrors the live PASS app's assessment screen exactly —
// the native header (circular X + document title), the Review date row,
// the purple section dropdown, then the assessment web view's own fields
// (same fonts, colours and spacing as pen.passgenius.com renders at phone
// width), and the disabled Save footer. Version one deliberately keeps the
// live structure unchanged; the ONLY additions are the recording bar and
// the "view only" line beneath it.
//
// Read-only: if it were editable mid-recording, the next question would be
// "does what I typed or Assessment Hero's draft win?" Fields look exactly
// as they do live but don't take focus or input.
//
// Presented as a modal over the record screen, closed with X. App.jsx keeps
// it mounted between openings, so the chosen section, scroll position and
// document survive a trip back to the record screen and in again.

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
  </svg>
)
const ChevronDown = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const ChevronUp = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m18 15-6-6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>
  </svg>
)
const TickIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const ReturnIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/>
  </svg>
)
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M5 12h14M12 5v14"/>
  </svg>
)
const ImageIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
  </svg>
)

// The "something's still running — tap to go back" bar every phone user
// already knows (iOS's in-call bar, a music mini-player, Meet's "return to
// call"). Red while recording; amber with a countdown once the time-limit
// warning starts, so a reader deep in the form still sees the stop coming.
export function RecordingBar({ seconds, remaining, state = 'recording', fmt, onReturn }) {
  // Paused (from "Before You Finish") or stopped at the time limit: no audio
  // is being captured, so the bar drops the red and the pulsing dot — a calm
  // dark grey with a pause mark — but keeps the same shape and Return, so
  // it's still obviously "your recording, tap to go back".
  if (state !== 'recording') {
    const word = state === 'stopped' ? 'Stopped' : 'Paused'
    return (
      <button type="button" className="cb-recbar cb-recbar--paused" onClick={onReturn} aria-label={`Recording ${word.toLowerCase()} at ${fmt(seconds)}. Return to Before You Finish`}>
        <PauseMark />
        <span className="cb-recbar-text" aria-hidden="true">
          {word} <span className="cb-recbar-time">{fmt(seconds)}</span>
        </span>
        <span className="cb-recbar-return" aria-hidden="true">Return <ReturnIcon /></span>
      </button>
    )
  }
  const warning = remaining != null
  return (
    <button
      type="button"
      className={`cb-recbar${warning ? ' cb-recbar--warn' : ''}`}
      onClick={onReturn}
      aria-label={warning
        ? `Recording stops in ${Math.max(1, Math.ceil(remaining / 60))} minutes or less. Return to recording`
        : 'Recording in progress. Return to recording'}
    >
      <span className="cb-recbar-dot" aria-hidden="true" />
      <span className="cb-recbar-text" aria-hidden="true">
        {warning
          ? <>Stops in <span className="cb-recbar-time">{fmt(remaining)}</span></>
          : <>Recording <span className="cb-recbar-time">{fmt(seconds)}</span></>}
      </span>
      <span className="cb-recbar-return" aria-hidden="true">Return <ReturnIcon /></span>
    </button>
  )
}

const PauseMark = () => (
  <svg className="cb-recbar-pause" width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
    <rect x="0" y="0" width="4" height="14" rx="1" fill="currentColor" />
    <rect x="8" y="0" width="4" height="14" rx="1" fill="currentColor" />
  </svg>
)

// ─── Fields — the live web view's own renderer, read-only ─────

function Label({ children }) {
  return children ? <label className="pf-label">{children}</label> : null
}
function Help({ children }) {
  return children ? <span className="pf-help">{children}</span> : null
}

function Field({ f }) {
  switch (f.t) {
    case 'rich':
      // Template-authored text from carePlanForm.js / formPreviews.js —
      // static, in-repo content, never user input.
      return <div className="pf-group"><div className="pf-rich" dangerouslySetInnerHTML={{ __html: f.html }} /></div>
    case 'heading':
      return <div className="pf-group"><h2 className="pf-heading">{f.text}</h2></div>
    case 'text':
    case 'date':
      return (
        <div className="pf-group">
          <Label>{f.label}</Label>
          <div className={`pf-input${f.t === 'date' ? ' pf-input--date' : ''}`} aria-hidden="true">
            {f.t === 'date' && <CalendarIcon />}
          </div>
          <Help>{f.help}</Help>
        </div>
      )
    case 'textarea':
      return (
        <div className="pf-group">
          <Label>{f.label}</Label>
          <div className="pf-input pf-textarea" aria-hidden="true">
            {f.placeholder && <span className="pf-placeholder">{f.placeholder}</span>}
          </div>
          <Help>{f.help}</Help>
        </div>
      )
    case 'select':
      return (
        <div className="pf-group">
          <Label>{f.label}</Label>
          <div className="pf-input pf-select" aria-hidden="true"><span className="pf-caret" /></div>
          <Help>{f.help}</Help>
        </div>
      )
    case 'radio':
    case 'checkbox':
      return (
        <div className="pf-group" role="group" aria-label={f.label}>
          <Label>{f.label}</Label>
          {f.options.map(o => (
            <div key={o}>
              <span className="pf-option">
                <span className={f.t === 'radio' ? 'pf-radio' : 'pf-check'} aria-hidden="true" />
                {o}
              </span>
            </div>
          ))}
          <Help>{f.help}</Help>
        </div>
      )
    case 'list':
      return (
        <div className="pf-group">
          <Label>{f.label}</Label>
          <div><span className="pf-btn pf-btn--add" aria-hidden="true"><PlusIcon /> Add item</span></div>
          <Help>{f.help}</Help>
        </div>
      )
    case 'image':
      return (
        <div className="pf-group">
          <Label>{f.label}</Label>
          <div><span className="pf-btn pf-btn--image" aria-hidden="true"><ImageIcon /> Choose image</span></div>
          <Help>{f.help}</Help>
        </div>
      )
    default:
      return null
  }
}

// ─── Section dropdown — the live app's purple section picker ──

function SectionPicker({ form, current, onPick }) {
  const [open, setOpen] = useState(false)
  // Only the current section's group starts expanded, as live.
  const [expanded, setExpanded] = useState(() => new Set([current.g]))
  useEffect(() => { if (open) setExpanded(new Set([current.g])) }, [open, current.g])
  const section = form.groups[current.g].sections[current.s]
  const flat = form.groups.length === 1 && !form.groups[0].name
  const toggleGroup = (gi) => setExpanded(prev => {
    const next = new Set(prev)
    next.has(gi) ? next.delete(gi) : next.add(gi)
    return next
  })
  const pick = (g, s) => { onPick({ g, s }); setOpen(false) }
  return (
    <div className="pf-picker">
      <button type="button" className="pf-picker-bar" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(o => !o)}>
        <span className="pf-picker-name">{section.name}</span>
        <ChevronDown size={22} />
      </button>
      {open && (
        <>
          <div className="pf-picker-scrim" onClick={() => setOpen(false)} />
          <ul className="pf-menu" role="menu">
            {form.groups.map((g, gi) => (
              <li key={gi} role="none">
                {!flat && (
                  <button type="button" className="pf-menu-group" aria-expanded={expanded.has(gi)} onClick={() => toggleGroup(gi)}>
                    {expanded.has(gi) ? <ChevronUp /> : <ChevronDown size={14} />}
                    {g.name}
                  </button>
                )}
                {(flat || expanded.has(gi)) && (
                  <ul className="pf-menu-list">
                    {g.sections.map((s, si) => {
                      const selected = gi === current.g && si === current.s
                      return (
                        <li key={si} role="none">
                          <button
                            type="button"
                            role="menuitem"
                            className={`pf-menu-item${selected ? ' selected' : ''}${flat ? ' flat' : ''}`}
                            aria-current={selected ? 'true' : undefined}
                            onClick={() => pick(gi, si)}
                          >
                            {s.name}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function DocumentForm({ doc, first, scrollRef }) {
  const form = formFor(doc, first)
  const [current, setCurrent] = useState({ g: 0, s: 0 })
  const section = form.groups[current.g]?.sections[current.s]
  const pick = (next) => {
    setCurrent(next)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }
  return (
    <>
      <div className="pf-review">
        <span className="pf-review-label">Review date</span>
        <span className="pf-review-value">28/02/2027</span>
        <span className="pf-review-na">N/A</span>
        <span className="pf-review-cal"><CalendarIcon /></span>
      </div>
      <SectionPicker form={form} current={current} onPick={pick} />
      <div className="pf-fields">
        {section?.fields
          ? section.fields.map((f, i) => <Field key={`${current.g}-${current.s}-${i}`} f={f} />)
          : <p className="pf-unmocked">Questions for this section aren’t mocked in this prototype — the real app shows the form exactly as it is in PASS.</p>}
      </div>
    </>
  )
}

// `docs` are the forms this recording is for. `otherDocs` are the rest of
// the person's documents: reference only, never filled in by this
// recording, and kept behind "Show … other documents" in the sheet so the
// recording's own forms stay the focus. `activeId` is owned by App.jsx so
// "Before You Finish" can open the view on a particular form.
export default function FormView({ docs, otherDocs = [], activeId, onActiveChange, customer, recording, fmt, onClose }) {
  const first = customer?.name.split(' ')[0] || 'the customer'
  const [picking, setPicking] = useState(false)
  const [showOthers, setShowOthers] = useState(false)
  // Other documents that have been opened stay mounted, so each keeps its
  // own section, like the recording's forms do.
  const [visited, setVisited] = useState([])
  const scrollRef = useRef(null)
  if (!docs.length) return null
  const doc = docs.find(d => d.id === activeId) || otherDocs.find(d => d.id === activeId) || docs[0]
  const docIdx = docs.indexOf(doc)
  const isOther = docIdx === -1
  const switchable = docs.length > 1 || otherDocs.length > 0
  const subtitle = isOther
    ? 'Not in this recording'
    : docs.length > 1 ? `Form ${docIdx + 1} of ${docs.length}` : 'In this recording'
  const mounted = [...docs, ...otherDocs.filter(d => d.id === doc.id || visited.includes(d.id))]

  const openSheet = () => {
    if (isOther) setShowOthers(true)
    setPicking(true)
  }
  const chooseDoc = (d) => {
    if (!docs.includes(d)) setVisited(v => (v.includes(d.id) ? v : [...v, d.id]))
    onActiveChange(d.id)
    setPicking(false)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }
  const docRow = (d) => {
    const selected = d.id === doc.id
    return (
      <li key={d.id}>
        <button
          type="button"
          className={`pf-docsheet-row${selected ? ' selected' : ''}`}
          aria-current={selected ? 'true' : undefined}
          onClick={() => chooseDoc(d)}
        >
          <span className="pf-docsheet-name">{d.name}</span>
          {selected && <span className="pf-docsheet-tick"><TickIcon /></span>}
        </button>
      </li>
    )
  }

  return (
    <div className="cb-screen pf-screen">
      {recording?.state === 'recording'
        ? <StatusBar recording recordingTime={fmt(recording.seconds)} />
        : <StatusBar />}
      {/* The live app's native header: circular close button, then the
          document's full title, truncated.
          When there's anything to switch to, the title itself is the
          switcher (lead PO's ask: move "Change form" up into the purple bar).
          A separate "Change form" button beside the title would squeeze out
          the title, which is what tells you which form you're on. So
          instead: the title gets a chevron and a line under it — "Form n of
          N", "In this recording" or "Not in this recording" — and tapping it
          opens the sheet. That's the title-menu pattern (iOS title menus,
          Android dropdown titles). */}
      <div className="pf-header">
        <button type="button" className="pf-close" onClick={onClose} aria-label={recording ? 'Close form and return to recording' : 'Close form'}>
          <CloseIcon />
        </button>
        {switchable ? (
          <button
            type="button"
            className="pf-title-btn"
            aria-haspopup="dialog"
            aria-label={`${doc.name}, ${subtitle.toLowerCase()}. Change form`}
            onClick={openSheet}
          >
            <span className="pf-title-row">
              <span className="pf-title">{doc.name}</span>
              <ChevronDown size={20} />
            </span>
            <span className="pf-title-sub">{subtitle}</span>
          </button>
        ) : (
          <span className="pf-title">{doc.name}</span>
        )}
      </div>

      {recording && (
        <RecordingBar seconds={recording.seconds} remaining={recording.remaining} state={recording.state} fmt={fmt} onReturn={onClose} />
      )}
      {/* One line: an eye icon (the familiar "viewing, not editing" glyph,
          as in Google Docs' Viewing mode — a lock would read as a
          permissions problem) plus a bold lead word to scan, then the why.
          A document outside the recording says Assessment Hero won't touch
          it, so nobody waits for it to be filled in. */}
      <div className="pf-viewonly">
        <EyeIcon />
        <span className="pf-viewonly-text">
          <strong>{recording ? 'View only' : 'Preview only'}</strong>
          {isOther ? ' · Assessment Hero won’t change this one' : ' · Assessment Hero fills this in'}
        </span>
      </div>

      <div className="pf-scroll" ref={scrollRef}>
        {/* Every opened document stays mounted so each keeps its own section. */}
        {mounted.map(d => (
          <div key={d.id} hidden={d.id !== doc.id}>
            <DocumentForm doc={d} first={first} scrollRef={scrollRef} />
          </div>
        ))}
      </div>

      {/* A recording can link up to 12 documents (customer-documents'
          MAX_ASSESSMENT_HERO_DOCUMENTS), more than a chip row can show, so
          the title opens a sheet listing every form in full. The
          recording's own forms come first; the person's other documents sit
          behind one collapsed row, for the occasional "what did last
          month's assessment say?". */}
      {picking && (
        <BottomSheet title="Choose a form" variant="auto" onClose={() => setPicking(false)}>
          <div className="pf-docsheet-wrap">
            {otherDocs.length > 0 && <p className="pf-docsheet-heading">In this recording</p>}
            <ul className="pf-docsheet">{docs.map(docRow)}</ul>
            {otherDocs.length > 0 && (
              <>
                <button
                  type="button"
                  className="pf-docsheet-more"
                  aria-expanded={showOthers}
                  onClick={() => setShowOthers(v => !v)}
                >
                  <span>{showOthers ? `Hide ${first}’s other documents` : `Show ${first}’s other documents (${otherDocs.length})`}</span>
                  {showOthers ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {showOthers && (
                  <>
                    <p className="pf-docsheet-heading">Other documents · view only</p>
                    <ul className="pf-docsheet">{otherDocs.map(docRow)}</ul>
                  </>
                )}
              </>
            )}
          </div>
        </BottomSheet>
      )}

      {/* Live footer, as-is: Save is disabled until something changes —
          and in this view nothing can. */}
      <div className="pf-footer">
        <button type="button" className="pf-save" disabled>Save</button>
      </div>
    </div>
  )
}
