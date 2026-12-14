import { useState, useEffect, useRef } from 'react'
import PhoneFrame from '../../assets/PhoneFrame'
import StatusBar from '../../assets/StatusBar'
import AppHeader from '../../assets/AppHeader'
import CareBridgeIcon from '../../assets/CareBridgeIcon'
import AssessmentHeroIcon from '../../assets/AssessmentHeroIcon'
import { usePlatform } from '../../assets/platform'
import { addRecording } from '../../assets/recordings'
import { handleSystemBack, useBackHandler } from '../../assets/backStack'
import FormView from './FormView'
import { ASSESSMENTS, OTHER_DOCUMENTS } from '../../customer-documents/src/customerDocumentsData'
// Same photo as the web app's Arthur Barrington (src/app/data/customers.ts'
// `photo: arthurPhoto`) and mobile/customer-documents' own Arthur — all
// three prototypes show the same person.
import arthurImg from '../../assets/img/Customer=Arthur Barrington.jpg'
import davidImg from '../../assets/img/Customer=David Farrington.png'
import jimImg from '../../assets/img/Customer=Jim McLean.png'
import harinderImg from '../../assets/img/Customer=Harinder Kulkarni.png'

// ─── Icons ───────────────────────────────────────────────────

const ChevronLeftIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
  </svg>
)
const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <path d="M5 12l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const PauseIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="5" width="4" height="14" rx="1"/>
    <rect x="14" y="5" width="4" height="14" rx="1"/>
  </svg>
)
const PlayIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z"/>
  </svg>
)
const RetryIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <path d="M18 3v4h-4M6 21v-4h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
  </svg>
)
const ShieldIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1.06 14.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.65z"/>
  </svg>
)
const StopCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3 12H9V9h6v6z"/>
  </svg>
)
const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm3 11c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
  </svg>
)
const UsersIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
  </svg>
)
// Filled, to sit with the other filled icons in the Consent list (Shield /
// Stop / Lock) — ClockIcon below is the outlined one used in the limit banners.
const FormIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 3h7l5 5v12a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M14 3v5h5M9 13h6M9 17h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const ClockFilledIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7-.8 1.3z"/>
  </svg>
)
const WarningIcon = ({ size = 22 }) => (
  // Rounded corners come from a round-joined stroke on the triangle; the
  // exclamation mark is drawn on top in the banner's own background colour
  // (#fdf1f0, see .cb-storage-banner) rather than cut out, since a stroke
  // would otherwise thin the cut-out until the bar disappeared.
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5.5 5 18.5h14L12 5.5Z" fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
    <rect x="11" y="9.5" width="2" height="5" rx="1" fill="#fdf1f0" />
    <circle cx="12" cy="17" r="1.2" fill="#fdf1f0" />
  </svg>
)

const ClockIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)
const MicIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3z" stroke="currentColor" strokeWidth="1.6"/>
    <path d="M19 11a7 7 0 01-14 0M12 18v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
)
// A live level-meter, not a pre-recorded clip: every bar stays in its own
// fixed slot and pulses in place, the way a real "recording…" indicator
// looks (Voice Memos, WhatsApp) — nothing slides across the screen, and
// there's no earlier/later portion to shade differently, so a single
// colour is the honest choice, not a stylistic one.
//
// The row's base heights trace a real amplitude envelope rather than
// uniform noise: near-silent at both ends, a quick rise into a front-loaded
// loud stretch, then a long, gradual taper back down — matching how a
// spoken utterance actually looks (quick to start, slow to trail off), not
// symmetric. Fixed/hand-authored (not Math.random) so the shape is stable
// across re-renders (this screen re-renders every second, on the record
// clock).
const WAVE_HEIGHTS = [
  3, 4, 3,                              // quiet — nothing said yet
  10, 19,                               // quick rise
  28, 33, 30, 34, 29, 32, 27, 31, 28,   // front-loaded, sustained peak
  22, 18, 24, 19, 21, 17, 20,           // stepping down
  13, 10, 14, 9, 12, 8, 11,
  9, 7, 8, 5, 6, 4,                     // long, gradual taper — more
  4, 3,                                 // bars here than the rise had
]
// The near-silent bars at both ends (matching the quiet heights above)
// barely move at all, rather than pulsing through the same wide range as
// the loud stretch — a flat line is what real silence looks like.
const QUIET_INDICES = new Set([0, 1, 2, 34, 35])
// Bars pulse in groups of 3, not independently — neighbours share a
// duration and are within a few hundredths of a second of each other in
// phase, so a cluster visibly breathes together, the way adjacent moments
// of the same word do. Groups themselves get a scrambled (not left→right
// increasing) delay order specifically so nothing reads as travelling
// across the row — that's the one thing this must not look like.
const GROUP_SIZE = 3
const GROUP_DELAYS = [0, -0.6, -0.3, -0.75, -0.15, -0.5, -0.9, -0.2, -0.65, -0.4, -0.1, -0.55]
const GROUP_DURATIONS = [0.7, 0.85, 0.65, 0.95, 0.75, 0.8]
const BAR_JITTER = [0, -0.04, -0.08]
// `size="small"` is the same 36-bar shape at half scale (see
// .cb-live-wave--small) — reused as-is on Consent's mic-check card rather
// than a second waveform built from scratch, so "this is what CareBridge
// will sound like recording" and "this is what you just heard back" are
// visibly the same visual language.
//
// `playing` defaults to true for the record screen's own always-live use.
// When false (the mic-check test, before/after playback), no animation
// name is applied at all — bars sit at their plain authored height, a
// static snapshot of the clip's shape, rather than freezing mid-pulse at
// an arbitrary transform value, which would look broken, not paused.
const LiveWaveform = ({ size, playing = true, label = 'Assessment Hero is listening' }) => (
  <div className={`cb-live-wave${size === 'small' ? ' cb-live-wave--small' : ''}`} role="img" aria-label={label}>
    {WAVE_HEIGHTS.map((h, i) => {
      const quiet = QUIET_INDICES.has(i)
      const group = Math.floor(i / GROUP_SIZE)
      const toneClass = quiet ? 'cb-live-wave-bar--quiet' : `cb-live-wave-bar--${(group % 3) + 1}`
      return (
        <span
          key={i}
          className={`cb-live-wave-bar${playing ? ' ' + toneClass : ''}`}
          style={playing ? {
            height: `${h}px`,
            animationDuration: quiet ? '1.6s' : `${GROUP_DURATIONS[group % GROUP_DURATIONS.length]}s`,
            animationDelay: `${GROUP_DELAYS[group % GROUP_DELAYS.length] + BAR_JITTER[i % BAR_JITTER.length]}s`,
          } : { height: `${h}px` }}
        />
      )
    })}
  </div>
)

// ─── Data ────────────────────────────────────────────────────

// The customer is created in PASS during the phone enquiry, so this is a
// picker of people with an assessment due — each carries the suggested
// template (in a real build, pre-suggested from inbound HubSpot data).
const CUSTOMERS = [
  { id: 'arthur',   name: 'Arthur Barrington', img: arthurImg,   due: 'initial',  dueLabel: 'Initial assessment due' },
  { id: 'harinder', name: 'Harinder Kulkarni', img: harinderImg, due: 'review2',  dueLabel: '2-week review due' },
  { id: 'jim',      name: 'Jim McLean',        img: jimImg,      due: 'review6',  dueLabel: '6-week review due' },
  { id: 'david',    name: 'David Farrington',  img: davidImg,    due: 'review6m', dueLabel: '6-month review due' },
]

// Real PASS assessment documents (Bluebird references removed). Each doc is a
// set of sections (grouped, like the PASS sub-nav) that each hold many fields.
// `fields` = inputs in that section; `target` = how many CareBridge fills from
// the conversation (omitted = all → section completes). This drives the live
// recording progress and the end-of-visit completion indicators.
const TEMPLATES = [
  // Mirrors the web platform's own "Personal Care / Moving and Handling"
  // demo document (PersonalCareMovingHandlingDocumentPage) — a single-page
  // Assessment Hero draft, not the full multi-section Care & Support Plan
  // below. Section field/target counts loosely match that document's real
  // content: 8 of 8 personal-care fields captured, 0 of 2 products/risk
  // fields (both left blank there too), 5 of 17 moving-and-handling fields,
  // 0 of 1 COSHH field — same "honest gaps" split as the real draft, not
  // invented to look more complete than Claire's actual recording was.
  { id: 'personal-care', name: 'Personal Care / Moving and Handling', short: 'Personal Care & M&H', created: '05/09/2026',
    sections: [
      { name: 'What personal care support do I require?', fields: 8 },
      { name: 'Use of products and objects to support me', fields: 2, target: 0 },
      { name: 'How to support with moving and handling?', fields: 17, target: 5 },
      { name: 'COSHH Assessment', fields: 1, target: 0 },
    ] },
  // Sections mirror the live PASS template exactly (see carePlanForm.js,
  // transcribed from PASS); `fields` = answerable fields in each (rich text
  // and headings excluded).
  { id: 'careplan', name: 'Customer Care and Support Plan', short: 'Care & Support Plan', created: '30/12/2026',
    sections: [
      { group: 'Hospital passport', name: 'Personal details', fields: 21 },
      { group: 'Hospital passport', name: 'Section 1 - Profile and background', fields: 1 },
      { group: 'Hospital passport', name: 'Agreed Activities', fields: 1 },
      { group: 'Care plan', name: 'Section 2 - Personal care', fields: 1 },
      { group: 'Care plan', name: 'Section 3 - Activities, exercise and socialising', fields: 1 },
      { group: 'Care plan', name: 'Section 4 - Nutrition and hydration', fields: 1 },
      { group: 'Care plan', name: 'Section 5 - Mobility', fields: 1 },
      { group: 'Care plan', name: 'Section 6 - Health and medication', fields: 6, target: 5 },
      { group: 'Care plan', name: 'Section 7 - Domestic support', fields: 1 },
      { group: 'Care plan', name: 'Section 8 - Financial support', fields: 1 },
      { group: 'Care plan', name: 'Section 9 - Live in care', fields: 5, target: 1 },
      { group: 'Care plan', name: 'Section 10 - Additional support', fields: 1 },
      { group: 'Assessments', name: 'Needs assessment', fields: 25, target: 18 },
      { group: 'Assessments', name: 'Moving and positioning assessment', fields: 15, target: 11 },
      { group: 'Assessments', name: 'Companionship/home help/financial assessment', fields: 12, target: 8 },
      { group: 'Assessments', name: 'Home environment assessment', fields: 4, target: 2 },
      { group: 'Assessments', name: 'RAG rating assessment', fields: 12 },
    ] },
  { id: 'consent-care', name: 'Consent to Care', short: 'Consent to Care', created: '20/12/2026',
    sections: [
      { name: 'Consent to care & support', fields: 6 },
      { name: 'Decision-making & capacity', fields: 5 },
      { name: 'Information sharing', fields: 4, target: 3 },
    ] },
  { id: 'confirm-receipt', name: 'Confirmation of Receipt', short: 'Confirmation of Receipt', created: '20/12/2026',
    sections: [
      { name: 'Documents received', fields: 5 },
      { name: 'Understanding confirmed', fields: 3 },
    ] },
  { id: 'confirm-instructions', name: 'Confirmation of Instructions', short: 'Confirmation of Instructions', created: '20/12/2026',
    sections: [
      { name: 'Care plan accuracy', fields: 8 },
      { name: 'Agreed visits & tasks', fields: 6 },
      { name: 'Outcomes & goals', fields: 5, target: 3 },
      { name: 'Consent to plan', fields: 4 },
    ] },
  { id: 'privacy', name: 'Privacy Policy', short: 'Privacy Policy', created: '20/12/2026',
    sections: [
      { name: 'Privacy explained', fields: 4 },
      { name: 'How data is used', fields: 3 },
    ] },
  { id: 'terms', name: 'Terms and Conditions of Business', short: 'Terms & Conditions', created: '20/12/2026',
    sections: [
      { name: 'Terms explained', fields: 5 },
      { name: 'Fees & charges', fields: 4 },
      { name: 'Cancellation', fields: 3 },
    ] },
  { id: 'customer-guide', name: 'Customer Guide – Windsor & Maidenhead', short: 'Customer Guide', created: '20/12/2026',
    sections: [
      { name: 'Guide provided', fields: 3 },
      { name: 'Key contacts', fields: 3 },
    ] },
  // Other Documents' own pack (BBC SD09(2) Best Interest Decision Making
  // Framework, applied to three separate decisions, plus two ad hoc
  // reviews) — offered by "Record with CareBridge" alongside the
  // Assessments pack above, since a recording links to a document from
  // either source in that picker.
  { id: 'best-interest-consent', name: 'Best Interest Decision Making - Consent to care', short: 'Best Interest · Consent to Care', created: '10/08/2026',
    sections: [
      { name: 'Decision context', fields: 5 },
      { name: 'Best interests reached', fields: 4 },
    ] },
  { id: 'best-interest-cotsides', name: 'Best Interest Decision Making - Cot Sides', short: 'Best Interest · Cot Sides', created: '28/07/2026',
    sections: [
      { name: 'Decision context', fields: 5 },
      { name: 'Best interests reached', fields: 4 },
    ] },
  { id: 'best-interest-medication', name: 'Best Interest Decision Making - Medication', short: 'Best Interest · Medication', created: '05/07/2026',
    sections: [
      { name: 'Decision context', fields: 5 },
      { name: 'Best interests reached', fields: 4 },
    ] },
  { id: 'communication-chart', name: 'Communication Chart', short: 'Communication Chart', created: '01/05/2026',
    sections: [
      { name: 'Communication preferences', fields: 6 },
      { name: 'Support strategies', fields: 5, target: 4 },
    ] },
  { id: 'waterlow', name: 'Waterlow Score Assessment', short: 'Waterlow Score', created: '01/12/2025',
    sections: [
      { name: 'Risk factors', fields: 8 },
      { name: 'Score & plan', fields: 4 },
    ] },
  // Blank-form templates from customer-documents' "Add document" list
  // (DOCUMENT_TEMPLATES there) and its optional assessments
  // (OPTIONAL_ASSESSMENT_TEMPLATES) — a document created from one is a
  // fresh, empty instance meant to be filled from a recording, so each only
  // needs a generic section shape here, not real field-level content.
  ...[
    ['interests', 'Interests and Activities', 'Interests & Activities'],
    ['personal-goals', 'Personal Goals and Aspirations', 'Personal Goals'],
    ['falls-risk', 'Falls Risk Assessment', 'Falls Risk'],
    ['nutrition', 'Nutrition and Hydration Assessment', 'Nutrition & Hydration'],
    ['sleep', 'Sleep Assessment', 'Sleep'],
    ['skin-integrity', 'Skin Integrity Assessment', 'Skin Integrity'],
    ['oral-health', 'Oral Health Assessment', 'Oral Health'],
    ['mental-capacity', 'Mental Capacity Assessment', 'Mental Capacity'],
    ['accident', 'Accident', 'Accident'],
    ['falls-register', 'BBC SD15(7) Falls Register', 'Falls Register'],
    ['complaint', 'Complaint', 'Complaint'],
    ['covid-screening', 'COVID-19 Screening - DO NOT EDIT', 'COVID-19 Screening'],
    ['info-governance', 'Information Governance Incident', 'Info Governance Incident'],
    ['medication-incident', 'Medication Incident', 'Medication Incident'],
    ['safeguarding-incident', 'Safeguarding Incident', 'Safeguarding Incident'],
    ['financial-transaction', 'SD16(1) Financial Transaction Sheet and Audit', 'Financial Transaction'],
    ['medication-disposal', 'SD18(5) Medication Disposal Form', 'Medication Disposal'],
    ['repositioning-chart', 'SD20(2) Customer Repositioning Chart', 'Repositioning Chart'],
    ['fluid-balance-chart', 'SD21(6) Fluid Balance Chart', 'Fluid Balance Chart'],
    ['food-chart', 'SD21(7) Food chart', 'Food Chart'],
  ].map(([id, name, short]) => ({
    id, name, short, created: 'Today',
    sections: [
      { name: 'Details', fields: 6 },
      { name: 'Outcome and actions', fields: 4 },
    ],
  })),
]

// Which document to surface first, based on where the customer is in the cadence.
const SUGGEST_MAP = { initial: 'careplan', review2: 'careplan', review6: 'confirm-instructions', review6m: 'careplan' }

const templateById = (id) => TEMPLATES.find(t => t.id === id)

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

// "Mon 21 Aug 2026" — the reference recording-card design's date style
// ("Mon 3 Aug") plus a year, since a title (unlike a card sitting in a
// dated list) can persist somewhere without other date context next to it.
// Built from fixed arrays rather than toLocaleDateString so it reads the
// same regardless of the browser's locale (some locales insert a comma —
// "Mon, 21 Aug" — that reference doesn't have).
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const formatTitleDate = (d) => `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`

// Reads ?customer=<id>&templates=<id,id,...> — the deep link a customer's
// own Documents/Assessments picker (mobile/customer-documents) hands off
// to, once the reviewer has chosen which documents this recording is for.
// Parsed once via lazy useState init (not an effect) so a deep-linked visit
// never flashes the Customer/Template steps before jumping to Consent.
function parseDeepLink() {
  const params = new URLSearchParams(window.location.search)
  const customerId = params.get('customer')
  const templateIds = (params.get('templates') || '').split(',').filter(Boolean)
  if (!customerId || templateIds.length === 0) return null
  const customer = CUSTOMERS.find(c => c.id === customerId)
  const templates = templateIds.map(templateById).filter(Boolean)
  if (!customer || templates.length === 0) return null
  return { customer, templates }
}

// Per-section capture at a given progress fraction (0→1), across every
// selected document (usually one, but a recording can cover several — see
// parseDeepLink above). CareBridge fills up to each section's target;
// sections with no target fill completely. A document's own internal
// groups are kept (e.g. the Care & Support Plan's "Hospital passport" /
// "Care plan" / "Assessments"); a flatter document with none falls back to
// its own name as the group, so multiple documents still read as distinct
// sections in the end-of-visit review rather than one undifferentiated list.
const sectionStates = (docs, progress) => docs.flatMap(doc => (doc?.sections || []).map(s => {
  const target = s.target ?? s.fields
  const captured = Math.min(s.fields, Math.round(target * progress))
  return { group: s.group || doc?.short || doc?.name || 'Sections', name: s.name, fields: s.fields, captured, complete: captured >= s.fields }
}))

// Roll section states up into their groups, preserving order.
const groupStates = (states) => {
  const order = []
  const map = {}
  states.forEach(s => {
    if (!map[s.group]) { map[s.group] = { name: s.group, fields: 0, captured: 0, sections: [] }; order.push(s.group) }
    map[s.group].fields += s.fields
    map[s.group].captured += s.captured
    map[s.group].sections.push(s)
  })
  return order.map(g => map[g])
}

const sumFields = (states, key) => states.reduce((n, s) => n + s[key], 0)
const RECORD_RAMP = 24 // seconds to a full first-pass capture (simulated)

// How long the "introduce everyone" prompt holds the record screen's
// subtitle before handing it back to the normal "set the phone aside" line.
// Feedback: transcription can only label speakers by name if someone says
// them out loud, and the moment recording actually starts — not the Consent
// screen, a step earlier and a tap removed from anyone actually talking — is
// when that's still actionable. Keyed off `seconds` itself (not a step
// change or a separate timer) so it naturally never reappears after a
// pause/resume once the session is already under way.
const SPEAKER_INTRO_WINDOW = 8

// Maximum recording length and when the "stopping soon" warning starts. In
// the real app both come from server config (so the limit can change
// without an app release); here they're a mocked response of that config.
// `?maxMinutes=` on the URL stands in for the server changing the value, so
// the demo can show a different limit without touching code. The same limit
// applies to every office type (Residential / Domiciliary / CPO).
const DEFAULT_RECORDING_LIMITS = { maxSeconds: 90 * 60, warnSecondsBefore: 5 * 60 }
function loadRecordingLimits() {
  const minutes = Number(new URLSearchParams(window.location.search).get('maxMinutes'))
  return minutes > 0
    ? { ...DEFAULT_RECORDING_LIMITS, maxSeconds: Math.round(minutes * 60) }
    : DEFAULT_RECORDING_LIMITS
}

// Inline warning that a recording is about to be stopped automatically.
// Amber (same family as Documents' selection-limit banner) rather than red
// — it's a heads-up with a few minutes to act on, not an error. The ticking
// countdown is aria-hidden so a screen reader isn't interrupted every
// second; the polite live region instead carries a static sentence that
// only changes once a minute.
function RecordingLimitBanner({ remaining, maxSeconds }) {
  const minutesLeft = Math.max(1, Math.ceil(remaining / 60))
  return (
    <div className="cb-limit-banner" role="status">
      <span className="cb-limit-banner-icon"><ClockIcon size={22} /></span>
      <div className="cb-limit-banner-body">
        <div className="cb-limit-banner-title" aria-hidden="true">Recording stops in {fmt(remaining)}</div>
        <span className="cb-sr-only">Recording will stop automatically in {minutesLeft} {minutesLeft === 1 ? 'minute' : 'minutes'} or less.</span>
        <div className="cb-limit-banner-text">Recordings stop automatically after {Math.round(maxSeconds / 60)} minutes, then you’ll be asked to send it.</div>
      </div>
    </div>
  )
}

// Minimum free device storage needed to start a recording (AIOP-24761 iOS
// twin AIOP-24760; agreed with the team at 50 MB — a 17-minute recording is
// roughly 28 MB in testing). It's checked when the Consent screen
// opens, not only when Start is tapped: by then the care manager has just
// asked the customer for verbal consent, so finding out afterwards that
// nothing can be saved is the worst moment to learn it. The real app would
// also re-check on Start (space can change in between) and log a blocked
// attempt to Bugfender; here `?lowStorage=1` / the demo toggle stand in for
// the device reading, and the log is a console line.
const MIN_FREE_STORAGE_MB = 50

function LowStorageBanner() {
  return (
    <div className="cb-storage-banner" role="alert">
      <span className="cb-storage-banner-icon"><WarningIcon /></span>
      <div className="cb-storage-banner-body">
        <div className="cb-storage-banner-title">Not enough free space</div>
        <div className="cb-storage-banner-text">
          Assessment Hero needs at least {MIN_FREE_STORAGE_MB} MB free to record. Free up some space on your device, then come back to start.
        </div>
      </div>
    </div>
  )
}

// Temporarily off — the per-section completion checklist on the "Before
// You Finish" review screen (X of Y sections complete, the field-count
// badges, the grouped section list) is a later-phase feature, not
// necessarily committed to. All the underlying tracking (sectionStates,
// groupStates, the states passed into ReviewScreen) is untouched — this
// only gates what ReviewScreen renders, so flipping it back to true is the
// entire job of restoring it. See memory: carebridge-completion-checklist.
const SHOW_COMPLETION_CHECKLIST = false

// Exploratory: the form view's sheet can also list the person's other
// documents (behind a collapsed "Show … other documents" row), so a
// reviewer can check e.g. last month's assessment mid-conversation. Not yet
// agreed with the app team (needs every document type viewable read-only,
// and offline). Set to false to show only the recording's own forms.
const SHOW_OTHER_DOCUMENTS = true

// ─── Screen 1: choose customer ───────────────────────────────

function CustomerScreen({ onPick, onBack }) {
  return (
    <div className="cb-screen">
      <StatusBar />
      <AppHeader title="New Assessment" onBack={onBack} />
      <div className="cb-body">
        <div className="menu-section-label">Assessments due</div>
        <div className="cb-list">
          {CUSTOMERS.map(c => (
            <button key={c.id} className="cb-crow" onClick={() => onPick(c)}>
              <img className="cb-avatar" src={c.img} alt="" />
              <div className="cb-crow-main">
                <div className="cb-crow-name">{c.name}</div>
                <div className="cb-crow-sub">{c.dueLabel}</div>
              </div>
              <div className="cb-crow-chev"><ChevronRightIcon /></div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Screen 2: choose template (fast, low-tap) ───────────────

function TemplateRow({ t, onPick }) {
  return (
    <button className="cb-trow" onClick={() => onPick(t)}>
      <span className="cb-doc-todo" />
      <div className="cb-trow-main">
        <div className="cb-trow-title">{t.name}</div>
      </div>
      <div className="cb-trow-date">Created Date {t.created}</div>
      <div className="cb-crow-chev"><ChevronRightIcon /></div>
    </button>
  )
}

function TemplateScreen({ customer, onBack, onPick }) {
  const [query, setQuery] = useState('')
  const suggested = customer ? templateById(SUGGEST_MAP[customer.due]) : null

  const q = query.trim().toLowerCase()
  const filtered = q
    ? TEMPLATES.filter(t => t.name.toLowerCase().includes(q))
    : TEMPLATES

  return (
    <div className="cb-screen">
      <StatusBar />
      <AppHeader title="Choose Document" onBack={onBack} />
      {customer && (
        <div className="cb-context-bar">
          <img className="cb-avatar cb-avatar-sm" src={customer.img} alt="" />
          <span className="cb-context-name">{customer.name}</span>
        </div>
      )}
      <div className="cb-body">
        {!q && suggested && (
          <>
            <div className="menu-section-label">Suggested</div>
            <button className="cb-suggested" onClick={() => onPick(suggested)}>
              <div className="cb-suggested-top">
                <AssessmentHeroIcon size={16} />
                <span className="cb-suggested-tag">Suggested for {customer.name.split(' ')[0]}</span>
              </div>
              <div className="cb-suggested-name">{suggested.name}</div>
              <div className="cb-suggested-desc">Created Date {suggested.created}</div>
            </button>
          </>
        )}

        <div className="cb-search">
          <SearchIcon />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search documents"
          />
        </div>

        <div className="menu-section-label">{q ? 'Results' : 'Assessment documents'}</div>
        <div className="cb-list">
          {filtered.length === 0
            ? <div className="cb-empty">No templates match “{query}”.</div>
            : filtered.map(t => <TemplateRow key={t.id} t={t} onPick={onPick} />)}
        </div>
        <div className="cb-body-pad" />
      </div>
    </div>
  )
}

// ─── Screen 3: consent ───────────────────────────────────────

function ConsentScreen({ customer, template, docsLabel, docCount, consent, setConsent, limits, lowStorage, onBack, onStart, onPreviewForm }) {
  const first = customer?.name.split(' ')[0] || 'the customer'
  const [platform] = usePlatform()
  const [micTest, setMicTest] = useState('idle') // idle | testing | ok
  // Whether the seeded test clip (public/audio-test.m4a — a stand-in for
  // "what was just recorded", since there's no real capture here) is
  // currently playing back, so the reviewer can actually hear the mic
  // worked rather than just being told so.
  const [playingBack, setPlayingBack] = useState(false)
  const audioRef = useRef(null)
  // The screen stays mounted across a template switch (all steps render in a
  // single sliding track), so reset the test whenever a fresh visit begins.
  useEffect(() => {
    setMicTest('idle')
    setPlayingBack(false)
    audioRef.current?.pause()
  }, [template])
  const testMic = () => { setMicTest('testing'); setTimeout(() => setMicTest('ok'), 1400) }
  // Re-runs the test from scratch — stop any playback in progress first, so
  // it can't keep playing under the new "testing" state.
  const retryMicTest = () => {
    audioRef.current?.pause()
    setPlayingBack(false)
    testMic()
  }
  const toggleListenBack = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playingBack) {
      audio.pause()
    } else {
      audio.currentTime = 0
      audio.play()
    }
    setPlayingBack(p => !p)
  }
  return (
    <div className="cb-screen">
      <StatusBar />
      <AppHeader title="Consent to Record" onBack={onBack} />
      <div className="cb-body cb-body-flush">
        {lowStorage && <LowStorageBanner />}
        <div className="cb-consent-intro">
          With consent, <strong>Assessment Hero</strong> records the conversation, then
          drafts the {docsLabel} once it's uploaded — so you can focus on {first}, not
          paperwork.
        </div>

        {/* Lets a newer carer skim the questions before pressing record —
            arguably more useful than reading them mid-conversation. Same
            read-only view as Record's "View form", minus the recording bar. */}
        <button type="button" className="cb-preview-form-link" onClick={onPreviewForm}>
          <FormIcon size={18} />
          {docCount > 1 ? `Preview the ${docCount} forms` : 'Preview the form'}
        </button>

        <div className="cb-consent-points">
          <div className="cb-cpoint">
            <ShieldIcon />
            <div><div className="cb-cpoint-t">Private &amp; secure</div><div className="cb-cpoint-d">Used only to draft this assessment.</div></div>
          </div>
          <div className="cb-cpoint">
            <StopCircleIcon />
            <div><div className="cb-cpoint-t">Stop any time</div><div className="cb-cpoint-d">{first} can ask to pause or delete the recording.</div></div>
          </div>
          <div className="cb-cpoint">
            <LockIcon />
            <div>
              <div className="cb-cpoint-t">Keeps recording</div>
              {/* iOS sustains this with a Live Activity; Android needs a
                  foreground service, which by design always surfaces an
                  ongoing notification the reviewer can stop it from. Worth
                  saying plainly, since it's what they'll actually see. */}
              <div className="cb-cpoint-d">
                {platform === 'android'
                  ? 'Through screen lock and other apps, with a notification you can stop it from. Works offline.'
                  : 'Through screen lock and calls. Works offline.'}
              </div>
            </div>
          </div>
          {/* A fact about how recording works (the limit is server-driven, see
              loadRecordingLimits), so it sits in the same list rather than as
              a separate notice. */}
          <div className="cb-cpoint">
            <ClockFilledIcon />
            <div>
              <div className="cb-cpoint-t">Up to {Math.round(limits.maxSeconds / 60)} minutes</div>
              <div className="cb-cpoint-d">Recordings stop automatically at {Math.round(limits.maxSeconds / 60)} minutes.</div>
            </div>
          </div>
        </div>

        <div className={`cb-mic-check${micTest === 'ok' ? ' ok' : ''}`}>
          <div className="cb-mic-check-row">
            <div className="cb-mic-check-main">
              <span className="cb-mic-check-icon">{micTest === 'ok' ? <CheckIcon /> : <MicIcon />}</span>
              {micTest === 'idle' ? (
                <div className="cb-mic-check-t">Check your microphone</div>
              ) : (
                // One waveform, not two different bar treatments — it
                // pulses live while actually testing, the same visual
                // language "Listen back" reuses below rather than a
                // separate 5-bar meter. Replaces the "Microphone sounds
                // good" / "Say something…" copy entirely: a live mic level
                // and a playable clip both show their own state better
                // than a caption next to them would.
                <LiveWaveform
                  size="small"
                  playing={micTest === 'testing' || playingBack}
                  label={micTest === 'testing' ? 'Testing microphone' : 'Recording preview'}
                />
              )}
            </div>
            {micTest === 'ok' ? (
              // Retry keeps a text label — a redo glyph alone reads as
              // ambiguous (sync? reload?) in a way play/pause doesn't, and
              // "Test again" matches the idle state's own "Test microphone"
              // verb rather than introducing a second one ("Try"). Play/
              // pause stays icon-only: there's still no ambiguity there,
              // and it's the one place condensing actually matters.
              <div className="cb-mic-check-actions">
                <button className="cb-mic-check-btn cb-mic-retry-btn" onClick={retryMicTest}>
                  <RetryIcon size={13} /> Test again
                </button>
                <button className="cb-mic-icon-btn" onClick={toggleListenBack} aria-label={playingBack ? 'Pause' : 'Listen back'}>
                  {playingBack ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
                </button>
              </div>
            ) : (
              <button className="cb-mic-check-btn" disabled={micTest === 'testing'} onClick={testMic}>
                {micTest === 'testing' ? 'Testing…' : 'Test microphone'}
              </button>
            )}
          </div>
          {/* Stand-in for "what was just recorded" — there's no real
              capture in this prototype, so the test always plays back the
              same seeded clip regardless of what was actually said. */}
          <audio ref={audioRef} src="/audio-test.m4a" onEnded={() => setPlayingBack(false)} />
        </div>

        <button className={`cb-consent-confirm${consent ? ' on' : ''}`} onClick={() => setConsent(c => !c)}>
          <span className="cb-check">{consent && <CheckIcon />}</span>
          <span className="cb-consent-confirm-text">{first} has given verbal consent to be recorded</span>
        </button>

        <div className="cb-consent-audit">A consent record is saved for audit.</div>
      </div>

      <div className="cb-footer">
        <button className="round-btn primary-btn cb-full-btn" disabled={!consent || lowStorage} onClick={onStart}>
          <CareBridgeIcon size={20} /> Start recording
        </button>
      </div>
    </div>
  )
}

// ─── Screen 4: recording — "set it down and ignore it" ───────

function RecordScreen({ customer, template, docsLabel, docCount, seconds, states, limits, onEnd, onLock, onViewForm }) {
  const first = customer?.name.split(' ')[0] || 'the customer'
  const [platform] = usePlatform()
  const totalFields = sumFields(states, 'fields')
  const capturedFields = sumFields(states, 'captured')
  const pct = totalFields ? Math.round((capturedFields / totalFields) * 100) : 0
  const remaining = limits.maxSeconds - seconds
  const warning = remaining <= limits.warnSecondsBefore
  return (
    <div className="cb-screen cb-screen-record">
      {/* The one screen where the mic is genuinely open, so both platforms'
          OS-level recording indicators apply: Android's green mic chip, and
          iOS's Dynamic Island carrying a compact Live Activity. */}
      <StatusBar recording recordingTime={fmt(seconds)} />
      <AppHeader
        title={docsLabel || 'Recording'}
        right={<button className="app-header-action" onClick={onLock} aria-label="Lock screen"><LockIcon /></button>}
      />
      <div className="cb-record-body">
        <div className="cb-rec-visual">
          <span className="cb-rec-ring" />
          <span className="cb-rec-ring cb-rec-ring-2" />
          <span className="cb-rec-core"><CareBridgeIcon size={30} /></span>
        </div>
        <div className="cb-rec-timer">{fmt(seconds)}</div>
        <LiveWaveform />
        {warning ? (
          <RecordingLimitBanner remaining={remaining} maxSeconds={limits.maxSeconds} />
        ) : seconds < SPEAKER_INTRO_WINDOW ? (
          // Its own tinted card rather than the plain caption below — this is
          // the one thing worth actually noticing in the first few seconds
          // (everything else on this screen is "ignore me, keep talking"),
          // so it borrows the mic-check card's card-not-caption treatment to
          // read as a distinct, brief prompt rather than blend into the
          // normal status text it's about to be replaced by.
          <div className="cb-speaker-tip">
            <UsersIcon size={17} />
            <span>Ask everyone in the room to say their name — it helps tell voices apart later.</span>
          </div>
        ) : (
          <div className="cb-rec-sub">Recording {first}’s assessment. You can set the phone aside.</div>
        )}

        {/* Tied to the same per-section completion tracking as the review
            checklist — temporarily off alongside it, see
            SHOW_COMPLETION_CHECKLIST and memory: carebridge-completion-checklist. */}
        {SHOW_COMPLETION_CHECKLIST && (
          <div className="cb-capture">
            <div className="cb-capture-row">
              <span>Filling the {docsLabel}</span>
            </div>
            <div className="cb-capture-bar"><span style={{ width: `${pct}%` }} /></div>
          </div>
        )}

        <button className="cb-rec-note" onClick={onLock}>
          <LockIcon />
          {platform === 'android'
            ? 'Keeps recording in the background — controls stay in your notifications'
            : 'Keeps recording through screen lock and calls — tap to preview'}
        </button>
      </div>
      {/* "View form" sits above Pause as the secondary action — it's the
          thing you might reach for mid-conversation, Pause the thing you
          reach for when the conversation stops. */}
      <div className="cb-footer cb-footer-stack">
        <button className="round-btn secondary-btn cb-full-btn" onClick={onViewForm}>
          <FormIcon size={18} /> {docCount > 1 ? `View forms (${docCount})` : 'View form'}
        </button>
        <button className="round-btn cb-end-btn cb-full-btn" onClick={onEnd}>
          <PauseIcon size={18} /> Pause recording
        </button>
      </div>
    </div>
  )
}

// Simulated lock screen — shows the recording persists discreetly once the
// phone is set down and locked.
//
// This is the one screen where the two platforms genuinely diverge rather
// than just look different. iOS keeps a background recording alive with a
// Live Activity — a frosted, glanceable pill that carries no controls.
// Android requires a foreground service to hold the mic, and the OS
// *mandates* that service post an ongoing notification, conventionally
// with its own actions. So Android gets a real notification card with
// Pause/Stop on it, plus the green mic privacy indicator. Same moment in
// the flow, materially different affordances.
function LockScreen({ customer, seconds, remaining, onUnlock }) {
  const [platform] = usePlatform()
  if (platform === 'android') {
    return (
      <div className="cb-lock cb-lock--android" onClick={onUnlock}>
        <div className="cb-lock-android-status">
          <span className="cb-lock-android-mic" title="Microphone in use">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zm7-3a7 7 0 01-6 6.92V22h-2v-3.08A7 7 0 015 12h2a5 5 0 0010 0h2z"/>
            </svg>
          </span>
        </div>

        <div className="cb-lock-clock cb-lock-clock--android">
          <div className="cb-lock-time">9:41</div>
          <div className="cb-lock-date">Thu, 17 July</div>
        </div>

        {/* Material notification, not a Live Activity — app row, content,
            then the actions the foreground service is required to expose. */}
        <div className="cb-lock-notif" onClick={e => e.stopPropagation()}>
          <div className="cb-lock-notif-app">
            <span className="cb-lock-notif-icon"><CareBridgeIcon size={12} /></span>
            <span className="cb-lock-notif-appname">Assessment Hero</span>
            <span className="cb-lock-notif-sep">•</span>
            <span className="cb-lock-notif-elapsed">{fmt(seconds)}</span>
          </div>
          <div className="cb-lock-notif-title">{remaining != null ? `Recording stops in ${fmt(remaining)}` : 'Recording assessment'}</div>
          <div className="cb-lock-notif-body">{customer?.name || 'Assessment'}{remaining != null && ' · time limit approaching'}</div>
          <div className="cb-lock-notif-actions">
            <button type="button" className="cb-lock-notif-action">Pause</button>
            <button type="button" className="cb-lock-notif-action">Stop</button>
          </div>
        </div>

        <div className="cb-lock-bottom">
          <div className="cb-lock-hint">Swipe up to unlock</div>
        </div>
      </div>
    )
  }
  return (
    <div className="cb-lock" onClick={onUnlock}>
      <div className="cb-lock-top"><LockIcon /></div>
      <div className="cb-lock-clock">
        <div className="cb-lock-time">9:41</div>
        <div className="cb-lock-date">Thursday 17 July</div>
      </div>
      {/* A Live Activity, not a notification banner — the two are visually
          distinct on iOS and this is genuinely the former (ActivityKit),
          not a system notification that happens to persist. Same anatomy
          every real one has: an attribution row naming both the specific
          thing and the app behind it (an Activity has no icon of its own
          in the tray the way a notification does, so the app still has to
          say who it is), a bold glanceable headline, a muted detail line,
          and — the part every Live Activity is actually built around — a
          bespoke visual specific to what's happening (a delivery app draws
          a route; this one reuses the same waveform "Listen back" and the
          record screen itself use, since that's the real content of a
          recording in a way a generic progress bar wouldn't be). */}
      <div className="cb-lock-activity">
        <div className="cb-lock-activity-row">
          <span className="cb-lock-activity-app">{customer?.name || 'Assessment'}</span>
          <span className="cb-lock-activity-brand"><CareBridgeIcon size={12} /> Assessment Hero</span>
        </div>
        <div className="cb-lock-activity-headline">
          <span className={`cb-lock-dot${remaining != null ? ' cb-lock-dot--warn' : ''}`} />
          {remaining != null
            ? <>Stops in <span className="cb-lock-activity-timer">{fmt(remaining)}</span></>
            : <>Recording <span className="cb-lock-activity-timer">{fmt(seconds)}</span></>}
        </div>
        <div className="cb-lock-activity-sub">{remaining != null ? 'Recording time limit approaching' : 'Assessment audio · captured in the background'}</div>
        <LiveWaveform playing label="Recording in progress" />
      </div>
      <div className="cb-lock-bottom">
        <div className="cb-lock-hint">Tap to unlock</div>
        <div className="cb-lock-home" />
      </div>
    </div>
  )
}

// ─── Android: app backgrounded, recording continues ──────────
//
// What Android's system back actually does from the root of a task: it
// moves the app to the background. It does *not* stop the work — the
// foreground service holding the mic keeps running, which is the entire
// reason this flow uses one. So back here isn't a destructive action to
// guard against with a confirm dialog; it's the feature, and showing the
// ongoing notification still ticking is the clearest way to demonstrate
// that. iOS has no equivalent (its back is purely in-app), so this surface
// is Android-only.
function BackgroundedScreen({ customer, seconds, remaining, onReturn }) {
  return (
    <div className="cb-bg">
      <div className="cb-bg-status">
        <span className="cb-bg-time">9:41</span>
        <span className="cb-bg-mic" title="Microphone in use">
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zm7-3a7 7 0 01-6 6.92V22h-2v-3.08A7 7 0 015 12h2a5 5 0 0010 0h2z"/>
          </svg>
        </span>
      </div>

      {/* The notification shade, pulled down far enough to show the ongoing
          notification the service posts — same card as the lock screen. */}
      <button type="button" className="cb-lock-notif cb-bg-notif" onClick={onReturn}>
        <div className="cb-lock-notif-app">
          <span className="cb-lock-notif-icon"><CareBridgeIcon size={12} /></span>
          <span className="cb-lock-notif-appname">Assessment Hero</span>
          <span className="cb-lock-notif-sep">•</span>
          <span className="cb-lock-notif-elapsed">{fmt(seconds)}</span>
        </div>
        <div className="cb-lock-notif-title">{remaining != null ? `Recording stops in ${fmt(remaining)}` : 'Recording assessment'}</div>
        <div className="cb-lock-notif-body">{customer?.name || 'Assessment'}{remaining != null && ' · time limit approaching'}</div>
        <div className="cb-lock-notif-actions">
          <span className="cb-lock-notif-action">Pause</span>
          <span className="cb-lock-notif-action">Stop</span>
        </div>
      </button>

      <div className="cb-bg-hint">
        Still recording in the background.<br />Tap the notification to come back.
      </div>
    </div>
  )
}

// ─── Screen 5: end-of-visit coverage check ───────────────────

function ReviewScreen({ customer, template, docs = [], seconds, states, title, setTitle, limitReached, maxSeconds, onResume, onFinish, onDelete, onViewForm }) {
  const groups = groupStates(states)
  const totalFields = sumFields(states, 'fields')
  const capturedFields = sumFields(states, 'captured')
  const incomplete = states.filter(s => !s.complete)
  const completeCount = states.length - incomplete.length

  return (
    <div className="cb-screen">
      <StatusBar />
      {/* No way back into a recording that's already at its limit — it would
          just stop again immediately. */}
      <AppHeader title="Before You Finish" onBack={limitReached ? undefined : onResume} />
      <div className="cb-body">
        {limitReached && (
          <div className="cb-limit-banner cb-limit-banner--review" role="status">
            <span className="cb-limit-banner-icon"><ClockIcon size={22} /></span>
            <div className="cb-limit-banner-body">
              <div className="cb-limit-banner-title">Recording stopped automatically</div>
              <div className="cb-limit-banner-text">It reached the {Math.round(maxSeconds / 60)}-minute limit. Everything up to that point is kept — send it below.</div>
            </div>
          </div>
        )}
        <div className="cb-review-summary">
          <div className="cb-review-check"><AssessmentHeroIcon size={26} /></div>
          <div>
            {SHOW_COMPLETION_CHECKLIST ? (
              <>
                <div className="cb-review-title">{completeCount} of {states.length} sections complete</div>
                <div className="cb-review-sub">Assessment Hero filled {capturedFields} of {totalFields} fields · {fmt(seconds)} recorded</div>
              </>
            ) : (
              <>
                <div className="cb-review-title">{limitReached ? 'Recording stopped' : 'Recording paused'}</div>
                <div className="cb-review-sub">{fmt(seconds)} recorded</div>
              </>
            )}
          </div>
        </div>

        {/* The forms this recording is for, each opening the read-only view
            (with a "Paused" bar to come back). Here in the body, not as a
            fourth footer button: checking what was covered is what this
            screen is for, and the footer stays Resume / Finish / Delete. */}
        {docs.length > 0 && (
          <div className="cb-forms-card">
            <div className="cb-forms-card-label">{docs.length > 1 ? `Forms in this recording (${docs.length})` : 'Form in this recording'}</div>
            <ul>
              {docs.map(d => (
                <li key={d.id}>
                  <button type="button" className="cb-forms-row" onClick={() => onViewForm(d.id)} aria-label={`View ${d.name}`}>
                    <span className="cb-forms-row-icon"><FormIcon size={20} /></span>
                    <span className="cb-forms-row-name">{d.name}</span>
                    <span className="cb-forms-row-chev"><ChevronRightIcon /></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Optional — worth naming now the conversation's actually happened
            (guessing beforehand, on Consent, would just be a worse version
            of the same pre-filled default), and before it's sent off. */}
        <div className="cb-title-field">
          <label htmlFor="cb-recording-title">Recording title <span className="cb-title-optional">(optional)</span></label>
          <input
            id="cb-recording-title"
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Fall risk discussion"
          />
        </div>

        <div className="cb-check-intro">
          {SHOW_COMPLETION_CHECKLIST
            ? 'Scan for anything left incomplete, then resume the conversation or finish up.'
            : limitReached
              ? 'Give this recording a title, then finish up.'
              : 'Give this recording a title, then resume the conversation or finish up.'}
        </div>

        {SHOW_COMPLETION_CHECKLIST && groups.map(group => (
          <div key={group.name}>
            <div className="menu-section-label">{group.name}</div>
            <div className="cb-sec-list">
              {group.sections.map(s => (
                <div key={s.name} className={`cb-sec-row${s.complete ? '' : ' incomplete'}`}>
                  <span className={`cb-sec-badge${s.complete ? ' done' : ''}`}>
                    {s.complete ? <CheckIcon /> : `${s.captured}/${s.fields}`}
                  </span>
                  <div className="cb-sec-name">{s.name}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="cb-body-pad" />
      </div>

      <div className="cb-footer cb-footer-stack">
        {!limitReached && (
          <button className="round-btn secondary-btn cb-full-btn" onClick={onResume}>
            <CareBridgeIcon size={18} /> Resume recording
          </button>
        )}
        <button className="round-btn primary-btn cb-full-btn" onClick={onFinish}>
          Finish and Send
        </button>
        {/* A distinct action, not the consent checkbox re-surfaced and
            unticked — see memory: carebridge-delete-recording for why.
            Deliberately quiet relative to the two buttons above: this is
            the rare, destructive path, not a third equally-weighted
            choice. */}
        <button type="button" className="cb-delete-link" onClick={onDelete}>
          Delete recording
        </button>
      </div>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────

const STEPS = ['customer', 'template', 'consent', 'record', 'review']

export default function App() {
  // Computed once — a deep link from customer-documents' "Record with
  // CareBridge" picker (?customer=&templates=) preselects the customer and
  // every chosen document and jumps straight to Consent, skipping the
  // Customer/Template steps that only exist to make those two choices.
  const [deepLink] = useState(parseDeepLink)
  const [step, setStep] = useState(() => deepLink ? 'consent' : 'customer')
  const [customer, setCustomer] = useState(() => deepLink?.customer ?? null)
  const [template, setTemplate] = useState(() => deepLink?.templates[0] ?? null)
  // Any documents selected beyond the primary `template` — same recording,
  // drafting several documents from the one conversation (how CareBridge
  // really works; the picker upstream allows multi-select for this reason).
  const [extraTemplates, setExtraTemplates] = useState(() => deepLink?.templates.slice(1) ?? [])
  const [consent, setConsent] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [locked, setLocked] = useState(false)
  const [limits] = useState(loadRecordingLimits)
  // Demo stand-in for the device reporting under MIN_FREE_STORAGE_MB free.
  const [lowStorage, setLowStorage] = useState(() =>
    new URLSearchParams(window.location.search).get('lowStorage') === '1'
  )
  useEffect(() => {
    if (lowStorage && step === 'consent') {
      console.warn(`[Assessment Hero] Recording blocked: under ${MIN_FREE_STORAGE_MB} MB free storage`)
    }
  }, [lowStorage, step])
  // Set when the recording was stopped by the time limit rather than by the
  // user — changes the Before You Finish screen (notice, no Resume).
  const [limitReached, setLimitReached] = useState(false)
  // Android only: the app moved to the background but the foreground
  // service is still recording. Deliberately not a step change — the
  // record clock keys off `step`, so leaving it on 'record' is what keeps
  // the timer running underneath, which is the whole point.
  const [backgrounded, setBackgrounded] = useState(false)
  // Confirming a delete, requested from the paused/review screen — see
  // memory: carebridge-delete-recording for why this is its own button
  // rather than the consent checkbox re-surfaced and unticked. This one
  // needs a Cancel path back to Review rather than always resolving forward.
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  // Read-only form view (FormView.jsx), opened from Consent ("Preview the
  // form") or Record ("View form"). `formMounted` stays true once opened so
  // scroll position / open sections survive closing and reopening —
  // `formOpen` only drives the slide.
  const [formOpen, setFormOpen] = useState(false)
  const [formMounted, setFormMounted] = useState(false)
  // Which document the view shows. Kept here so "Before You Finish" can open
  // it on a particular form; null means the recording's first form.
  const [formDocId, setFormDocId] = useState(null)
  // Called as a click handler too, so only a string counts as a document id.
  const openForm = (id) => {
    if (typeof id === 'string') setFormDocId(id)
    setFormMounted(true)
    setFormOpen(true)
  }
  const closeForm = () => setFormOpen(false)
  const [entering] = useState(() =>
    new URLSearchParams(window.location.search).get('transition') === '1'
  )

  // Recording clock runs only while on the record step (resumes where it left off).
  useEffect(() => {
    if (step !== 'record') return
    const id = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [step])

  // Reaching the maximum length stops the recording and goes straight to
  // Before You Finish — even from the lock screen or with the app in the
  // background (the notification would take them there).
  useEffect(() => {
    if (step === 'record' && seconds >= limits.maxSeconds) {
      setLocked(false)
      setBackgrounded(false)
      setFormOpen(false)
      setLimitReached(true)
      setStep('review')
    }
  }, [step, seconds, limits.maxSeconds])
  const remaining = limits.maxSeconds - seconds
  // Only while actually recording and still inside the warning window —
  // passed to the lock-screen/notification surfaces so they carry the same
  // warning as the in-app banner.
  const warnRemaining = step === 'record' && remaining <= limits.warnSecondsBefore ? remaining : null

  // CareBridge fills every selected document automatically as the
  // conversation flows.
  const allTemplates = [template, ...extraTemplates].filter(Boolean)
  // The person's other documents, for reference from the form view's sheet
  // (never filled in by this recording). Arthur is the only customer with a
  // Documents list in these prototypes, so it's taken from there, named as
  // that list names them.
  const otherDocs = SHOW_OTHER_DOCUMENTS && customer?.id === 'arthur'
    ? [
        ...ASSESSMENTS.map(a => ({ tid: a.carebridgeTemplateId, name: a.name })),
        ...OTHER_DOCUMENTS.map(d => ({ tid: d.carebridgeTemplateId, name: d.title })),
      ]
        .map(x => { const t = templateById(x.tid); return t ? { ...t, name: x.name } : null })
        .filter(t => t && !allTemplates.some(a => a.id === t.id))
    : []
  const recStates = sectionStates(allTemplates, Math.min(1, seconds / RECORD_RAMP))
  const finalStates = sectionStates(allTemplates, 1)
  const idx = STEPS.indexOf(step)
  // What to call "the document(s)" in copy across Consent/Record/the finish
  // overlay — the primary template's short name, plus a count when more
  // than one was selected.
  const docsLabel = allTemplates.length > 1
    ? `${template?.short || template?.name} +${allTemplates.length - 1} more`
    : (template?.short || template?.name)

  // Optional recording title — editable on the review screen, once there's
  // an actual conversation to name (guessing beforehand, on Consent, would
  // just be a worse version of this same default). Pre-filled the first
  // time review is reached so most visits need zero taps; once the
  // reviewer has typed their own, resuming to record more and coming back
  // to review again won't stomp it.
  //
  // A single document names itself fine ("Arthur's Consent to Care"), but
  // docsLabel's "+1 more" is UI chrome, not something you'd want inside an
  // actual title — so once more than one is selected, fall back to
  // "Recording with Arthur" rather than trying to cram every document name
  // in. Deliberately not "Arthur's Visit" — Visit is already a real, fairly
  // loaded concept elsewhere in the platform (a scheduled visit record with
  // its own cadence/duration), so a recording titled that way would read
  // like it *is* one of those rather than a CareBridge session that
  // happened to occur during one. Also deliberately not the customer's
  // dueLabel (e.g. "Initial assessment due") — that's a fixed property of
  // the customer, not of what was actually picked in this recording, so
  // it'd claim something we don't actually know (a demo customer's
  // dueLabel could read "Initial assessment" while the reviewer selected
  // two Other Documents with nothing to do with an assessment).
  //
  // Both cases get a date suffix — even a single specific document name
  // would otherwise collide with a second recording of the same document
  // on a different day.
  const [title, setTitle] = useState('')
  useEffect(() => {
    if (step === 'review' && !title && customer) {
      const first = customer.name.split(' ')[0]
      const what = allTemplates.length > 1 ? `Recording with ${first}` : `${first}’s ${docsLabel}`
      setTitle(`${what} – ${formatTitleDate(new Date())}`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  // Where every exit from this flow (backing out via Customer's header
  // arrow, or finishing via the "Done" overlay button) lands — a
  // deep-linked visit came from customer-documents' own "Record and Draft
  // with CareBridge" banner, so it should return there rather than to
  // Account, which has no relation to how this recording began.
  const entryPointHref = deepLink ? '../customer-documents/' : '../account/'

  // A different document set means a different form: drop the kept-alive
  // view so it doesn't reopen on the previous document's scroll position.
  const resetForm = () => { setFormOpen(false); setFormMounted(false); setFormDocId(null) }
  const pickCustomer = (c) => { resetForm(); setCustomer(c); setTemplate(null); setExtraTemplates([]); setConsent(false); setSeconds(0); setLimitReached(false); setTitle(''); setStep('template') }
  const pickTemplate = (t) => { resetForm(); setTemplate(t); setExtraTemplates([]); setConsent(false); setSeconds(0); setLimitReached(false); setTitle(''); setStep('consent') }
  // No blocking "uploading" modal — the app can't rely on a user staying put
  // for one, especially on a poor connection. Write the recording as queued
  // and leave immediately; the Recordings list on the far end is the
  // confirmation. See memory: project_carebridge_mobile.
  const finish = () => {
    addRecording(customer?.id || 'arthur', { title: title || docsLabel })
    window.location.href = deepLink ? `${entryPointHref}?showRecordings=1` : entryPointHref
  }

  // Android's system back exists on every screen whether or not the app
  // draws its own affordance. Transient surfaces register as back layers so
  // they're dismissed one press at a time; the step machine below is the
  // fallback for when there's nothing overlaid.
  useBackHandler(backgrounded, () => {})         // already at the home screen
  useBackHandler(locked, () => setLocked(false))
  // Back closes the form and returns to whatever's underneath (record or
  // consent) — never backgrounds the app from here.
  useBackHandler(formOpen, closeForm)

  const systemBack = () => handleSystemBack(() => {
    if (step === 'review') { if (!limitReached) setStep('record'); return }
    // NOT "stop and go to review": back from the root of a task backgrounds
    // the app, and the foreground service keeps the mic open. Stopping the
    // recording here would contradict the capability this whole flow is
    // built to demonstrate.
    if (step === 'record') { setBackgrounded(true); return }
    if (step === 'consent') {
      if (deepLink) { window.location.href = entryPointHref } else { setStep('template') }
      return
    }
    if (step === 'template') { setStep('customer'); return }
    window.location.href = entryPointHref
  })

  return (
    <>
      <a href="/" className="back-link"><ChevronLeftIcon size={16} /> Prototypes</a>
      {/* Demo-only, outside the phone and deliberately faint (full strength
          on hover/focus): jumps the clock so the time-limit warning and the
          automatic stop can be shown without waiting an hour. */}
      {(step === 'customer' || step === 'template' || step === 'consent') && (
        <div className="cb-demo-controls">
          <button type="button" aria-pressed={lowStorage} onClick={() => setLowStorage(v => !v)}>
            Demo: low storage {lowStorage ? 'on' : 'off'}
          </button>
        </div>
      )}
      {step === 'record' && (
        <div className="cb-demo-controls">
          <button type="button" onClick={() => setSeconds(s => Math.max(s, limits.maxSeconds - limits.warnSecondsBefore))}>Demo: warning (5 min left)</button>
          <button type="button" onClick={() => setSeconds(s => Math.max(s, limits.maxSeconds - 10))}>Demo: stop (10 s left)</button>
        </div>
      )}
      <PhoneFrame onSystemBack={systemBack}>
        <div className={`screen-area page-slide ${entering ? 'slide-entering' : ''}`}>
          <div className="cb-track" style={{ width: `${STEPS.length * 100}%`, transform: `translateX(-${idx * (100 / STEPS.length)}%)` }}>
            <div className="cb-track-item" style={{ width: `${100 / STEPS.length}%` }}>
              <CustomerScreen onPick={pickCustomer} onBack={() => { window.location.href = entryPointHref }} />
            </div>
            <div className="cb-track-item" style={{ width: `${100 / STEPS.length}%` }}>
              <TemplateScreen customer={customer} onBack={() => setStep('customer')} onPick={pickTemplate} />
            </div>
            <div className="cb-track-item" style={{ width: `${100 / STEPS.length}%` }}>
              <ConsentScreen
                customer={customer} template={template} docsLabel={docsLabel} docCount={allTemplates.length}
                consent={consent} setConsent={setConsent} limits={limits} lowStorage={lowStorage}
                // A deep-linked visit never went through Customer/Template
                // (those steps only exist to make the choices the picker
                // upstream already made) — so backing out of Consent should
                // exit straight to the entry point, not reveal them.
                onBack={() => { if (deepLink) { window.location.href = entryPointHref } else { setStep('template') } }}
                onStart={() => setStep('record')}
                onPreviewForm={openForm}
              />
            </div>
            <div className="cb-track-item" style={{ width: `${100 / STEPS.length}%` }}>
              <RecordScreen customer={customer} template={template} docsLabel={docsLabel} docCount={allTemplates.length} onViewForm={openForm} seconds={seconds} states={recStates} limits={limits} onEnd={() => { setLocked(false); setStep('review') }} onLock={() => setLocked(true)} />
            </div>
            <div className="cb-track-item" style={{ width: `${100 / STEPS.length}%` }}>
              <ReviewScreen customer={customer} template={template} docs={allTemplates} onViewForm={openForm} seconds={seconds} states={finalStates} title={title} setTitle={setTitle} limitReached={limitReached} maxSeconds={limits.maxSeconds} onResume={() => setStep('record')} onFinish={finish} onDelete={() => setConfirmingDelete(true)} />
            </div>
          </div>

          {formMounted && (step === 'consent' || step === 'record' || step === 'review') && (
            <div className={`cb-modal-slide${formOpen ? ' cb-modal-active' : ''}`} aria-hidden={!formOpen} inert={!formOpen ? '' : undefined}>
              <FormView
                docs={allTemplates}
                otherDocs={otherDocs}
                activeId={formDocId ?? allTemplates[0]?.id}
                onActiveChange={setFormDocId}
                customer={customer}
                recording={
                  step === 'record' ? { seconds, remaining: warnRemaining, state: 'recording' }
                  : step === 'review' ? { seconds, state: limitReached ? 'stopped' : 'paused' }
                  : null
                }
                fmt={fmt}
                onClose={closeForm}
              />
            </div>
          )}

          {locked && step === 'record' && (
            <LockScreen customer={customer} seconds={seconds} remaining={warnRemaining} onUnlock={() => setLocked(false)} />
          )}

          {backgrounded && step === 'record' && (
            <BackgroundedScreen customer={customer} seconds={seconds} remaining={warnRemaining} onReturn={() => setBackgrounded(false)} />
          )}

          {confirmingDelete && (
            <div className="cb-overlay">
              <div className="cb-overlay-card">
                <div className="cb-overlay-title">Delete this recording?</div>
                <div className="cb-overlay-text">
                  This can't be undone. Nothing will be sent to PASS.
                </div>
                {/* Same iOS-stacked / Android-text-row pattern as the finish
                    overlay's own .cb-overlay-actions, just with two actions
                    instead of one. Delete is deliberately not the button in
                    the "primary" position either platform's eye lands on
                    first (bottom of an iOS stack, trailing on an Android
                    row) — Cancel is. */}
                <div className="cb-overlay-actions">
                  <button
                    type="button"
                    className="round-btn secondary-btn cb-full-btn"
                    onClick={() => setConfirmingDelete(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="round-btn cb-full-btn cb-delete-confirm-btn"
                    onClick={() => { window.location.href = entryPointHref }}
                  >
                    Delete recording
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </PhoneFrame>
    </>
  )
}
