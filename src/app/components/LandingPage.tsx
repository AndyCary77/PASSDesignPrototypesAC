import { Link } from 'react-router';

// The prototype index. Organised by what you're demoing, not by where a page lives:
//  • Assessment Hero first (most of the active work), split into its journeys — drafting from a recording, drafting
//    from files, conflicts, Care Management drafts, usage — then the plain product areas.
//  • One line per scenario. Its states (picker, failures, published…) are small chips on that line rather than
//    separate links, so a section reads as a short list of things to show, not every URL.
//  • Who it's on (customer · document) and the ticket sit in a quieter line underneath, instead of a long label.
// Desktop pages use <Link>; the mobile prototypes are standalone HTML apps, so they're real page navigations.

interface Variant {
  label: string;
  to: string;
}

interface Item {
  label: string;
  /** The main link. Omit when the line is only a set of variants. */
  to?: string;
  /** Who/where, shown quietly underneath — "Arthur Barrington · Care and Support Plan". */
  note?: string;
  ticket?: string;
  isNew?: boolean;
  /** Other states of the same scenario, as chips. */
  variants?: Variant[];
}

interface Section {
  title: string;
  /** One line on what this group is for. */
  intro?: string;
  items: Item[];
}

const ARTHUR = '/customers/arthur-barrington';
const VERA = '/customers/vera-bramwell';
const EDITH = '/customers/edith-caldwell';

const ASSESSMENT_HERO: Section[] = [
  {
    title: 'Conflicts — sources that disagree',
    intro: 'Previous vs New when a source contradicts what a document held.',
    items: [
      {
        label: 'What Is Important To Me — every type of conflict',
        to: `${VERA}/documents/wiitm?demo=conflicts`,
        note: 'Vera Bramwell · two-way, several points in one answer, and several sources in one update',
        ticket: 'AIOP-26206',
        isNew: true,
        variants: [{ label: 'From one recording (add it yourself)', to: `${VERA}/documents/wiitm` }],
      },
      {
        label: 'Care and Support Plan — updated from six files',
        to: `${ARTHUR}/documents/care-plan?demo=conflicts`,
        note: 'Arthur Barrington · single-answer fields, a legal document, a care plan section',
        ticket: 'AIOP-26206',
        variants: [{ label: 'Section 6 (medication)', to: `${ARTHUR}/documents/care-plan?demo=conflicts&section=section-6` }],
      },
      {
        label: 'Nutrition & Hydration — filled from a recording and files',
        to: `${VERA}/documents/nutrition?demo=conflicts`,
        note: 'Vera Bramwell · includes a table',
        ticket: 'AIOP-26206',
      },
    ],
  },
  {
    title: 'Drafting from a recording',
    items: [
      { label: 'Personal Care / Moving and Handling — draft to review', to: `${ARTHUR}/documents/personal-care`, note: 'Arthur Barrington' },
      {
        label: 'Personal Care — Assessment Hero adds whole items',
        to: `${VERA}/documents/personal-care`,
        note: 'Vera Bramwell · blank form, add her recording',
        ticket: 'AIOP-25788',
        variants: [
          { label: 'Already drafted', to: `${VERA}/documents/personal-care?demo=draft` },
          { label: 'Picker open', to: `${VERA}/documents/personal-care?demo=picker` },
        ],
      },
      {
        label: 'What Is Important To Me — before a recording',
        to: `${EDITH}/documents/wiitm`,
        note: 'Edith Caldwell',
        variants: [{ label: 'Drafted', to: `${EDITH}/documents/wiitm?recording=wiitm-followup` }],
      },
      { label: 'About Me — draft', to: `${ARTHUR}/aboutme`, note: 'Arthur Barrington' },
      { label: 'Recording and transcript', to: `${EDITH}/documents/recording/wiitm-followup`, note: 'Edith Caldwell · What Is Important To Me follow-up' },
    ],
  },
  {
    title: 'Drafting from files',
    intro: 'Files from the Files tab as a source.',
    items: [
      {
        label: 'Care and Support Plan — update from files',
        to: `${ARTHUR}/documents/care-plan?demo=picker`,
        note: 'Arthur Barrington',
        ticket: 'AIOP-24513',
        variants: [
          { label: 'Draft', to: `${ARTHUR}/documents/care-plan?demo=draft` },
          { label: 'Unreadable files', to: `${ARTHUR}/documents/care-plan?demo=failures` },
          { label: 'Published', to: `${ARTHUR}/documents/care-plan?demo=published` },
          { label: 'File since deleted', to: `${ARTHUR}/documents/care-plan?demo=deleted` },
        ],
      },
      {
        label: 'Nutrition & Hydration — fill a blank form',
        to: `${VERA}/documents/nutrition?demo=picker`,
        note: 'Vera Bramwell',
        ticket: 'AIOP-24513',
        variants: [{ label: 'Unreadable files', to: `${VERA}/documents/nutrition?demo=failures` }],
      },
      {
        label: 'Medical History — add from files',
        to: `${ARTHUR}/medicalhistory?demo=files`,
        note: 'Arthur Barrington',
        ticket: 'AIOP-24513',
        variants: [{ label: 'Unreadable files', to: `${ARTHUR}/medicalhistory?demo=failures` }],
      },
    ],
  },
  {
    title: 'Care Management drafts',
    items: [
      { label: 'Create a draft from assessments', to: `${VERA}/caremanagement`, note: 'Vera Bramwell' },
      { label: 'Drafted outcomes and tasks to review', to: `${EDITH}/caremanagement`, note: 'Edith Caldwell' },
    ],
  },
  {
    title: 'Usage and allowance',
    intro: 'The office’s monthly drafting allowance.',
    items: [
      {
        label: 'Office → Assessment Hero usage',
        to: '/office/assessment-hero?demo=default',
        ticket: 'AIOP-25747',
        variants: [
          { label: 'Nearly used', to: '/office/assessment-hero?demo=near' },
          { label: 'Used up', to: '/office/assessment-hero?demo=full' },
          { label: 'No allowance set', to: '/office/assessment-hero?demo=none' },
        ],
      },
      {
        label: 'My account — your own usage',
        to: '/account?demo=default',
        variants: [{ label: 'Nearly used', to: '/account?demo=near' }],
      },
      {
        label: 'Warnings on documents — nearly used',
        note: 'Edith Caldwell',
        variants: [
          { label: 'What Is Important To Me', to: `${EDITH}/documents/wiitm?allowance=near` },
          { label: 'Care Management', to: `${EDITH}/caremanagement?allowance=near` },
        ],
      },
      {
        label: 'Warnings on documents — used up',
        variants: [
          { label: 'What Is Important To Me', to: `${EDITH}/documents/wiitm?allowance=full` },
          { label: 'Care Management', to: `${EDITH}/caremanagement?allowance=full` },
          { label: 'Care and Support Plan', to: `${ARTHUR}/documents/care-plan?allowance=full` },
          { label: 'Nutrition & Hydration', to: `${VERA}/documents/nutrition?allowance=full` },
        ],
      },
    ],
  },
];

const PRODUCT: Section[] = [
  {
    title: 'Customer profile',
    items: [
      { label: 'Customers list', to: '/customers/list' },
      { label: 'Rostering — care requirements and service agreement', to: ARTHUR, note: 'Arthur Barrington' },
      { label: 'Care Management — outcomes, tasks, visits and care groups', to: `${ARTHUR}/caremanagement` },
      { label: 'Reasonable adjustments', to: `${ARTHUR}/reasonableadjustments`, ticket: 'AIOP-25290' },
      { label: 'Documents', to: `${ARTHUR}/documents` },
      { label: 'Medical History', to: `${ARTHUR}/medicalhistory` },
      { label: 'Care Notes', to: `${ARTHUR}/carenotes` },
      { label: 'MAR Chart', to: `${ARTHUR}/marchart` },
      { label: 'Customer details', to: `${ARTHUR}/details` },
    ],
  },
  {
    title: 'Employee profile',
    items: [
      { label: 'Employees list', to: '/employees/list' },
      { label: 'Employee profile — roster matching', to: '/employees' },
      { label: 'Employee records', to: '/employees/records' },
    ],
  },
  {
    title: 'Scheduling',
    items: [
      {
        label: 'Schedule — scenario picker',
        to: '/schedule',
        variants: [
          { label: 'Daily timeline', to: '/schedule/timeline' },
          { label: 'Care requirements slide-out', to: '/schedule/care-requirements' },
          { label: 'Assignment conflict', to: '/schedule/conflict-warning' },
          { label: 'Assigned with warning', to: '/schedule/assigned-warning' },
        ],
      },
      { label: 'Bookings', to: '/bookings' },
      { label: 'Alerts — office-wide, with a reasonable adjustments alert', to: '/alerts' },
    ],
  },
  {
    title: 'Office and account',
    items: [
      {
        label: 'Office settings',
        to: '/office/details',
        variants: [
          { label: 'Tags', to: '/office/tags' },
          { label: 'Roster settings', to: '/office/roster-settings' },
          { label: 'Settings and permissions', to: '/office/settings-and-permissions' },
        ],
      },
      { label: 'Enquiries', to: '/enquiries' },
      { label: 'Login screen', to: '/login' },
    ],
  },
];

const MOBILE: Section[] = [
  {
    title: 'Assessment Hero',
    items: [
      { label: 'Capture from documents', to: '/src/app/components/mobile/customer-documents/' },
      { label: 'Assessment capture', to: '/src/app/components/mobile/carebridge/' },
      { label: 'View the form while recording', to: '/src/app/components/mobile/carebridge/?customer=arthur&templates=careplan', note: 'Care and Support Plan' },
    ],
  },
  {
    title: 'Customers and employees',
    items: [
      { label: 'Customers', to: '/src/app/components/mobile/customers/' },
      { label: 'Customer menu', to: '/src/app/components/mobile/customer-menu/', note: 'Arthur Barrington' },
      { label: 'Reasonable adjustments', to: '/src/app/components/mobile/customer-adjustments/', note: 'Arthur Barrington' },
      { label: 'Employees', to: '/src/app/components/mobile/employees/' },
      { label: 'Employee documents', to: '/src/app/components/mobile/employee-documents/', note: 'David Buckowski' },
    ],
  },
  {
    title: 'Everyday',
    items: [
      { label: 'Bookings', to: '/src/app/components/mobile/bookings/' },
      { label: 'Messaging', to: '/src/app/components/mobile/messaging/' },
      { label: 'Notifications', to: '/src/app/components/mobile/notifications/' },
      { label: 'Mileage pay', to: '/src/app/components/mobile/mileage-pay/' },
      { label: 'Account', to: '/src/app/components/mobile/account/' },
    ],
  },
  {
    // A design reference/handoff doc in public/app-icon/, not a running screen.
    title: 'App icon',
    items: [{ label: 'Android icon preview', to: '/app-icon/android-icon-preview.html' }],
  },
];

const COMPONENTS: Section[] = [
  { title: 'Layout — new', items: [{ label: 'Side nav and top nav', to: '/components/new-nav' }] },
  {
    title: 'Layout — legacy',
    items: [
      { label: 'Top nav bar', to: '/components/top-nav-bar' },
      { label: 'Customer info nav', to: '/components/customer-info-nav' },
      { label: 'Employee info nav', to: '/components/employee-info-nav' },
      { label: 'Care Management sub-nav', to: '/components/care-management-subnav' },
    ],
  },
];

const LINK = 'text-body font-medium text-[rgb(109,27,152)] hover:text-[rgb(154,38,214)] hover:underline transition-colors';
const CHIP =
  'inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-sm font-medium text-[rgb(109,27,152)] hover:bg-purple-100 hover:border-purple-300 transition-colors';

/** Desktop routes use the router; the mobile prototypes are separate HTML apps, so they need a full page load. */
function To({ to, external, className, children }: { to: string; external?: boolean; className: string; children: React.ReactNode }) {
  return external ? <a href={to} className={className}>{children}</a> : <Link to={to} className={className}>{children}</Link>;
}

function ItemRow({ item, external }: { item: Item; external?: boolean }) {
  return (
    <li className="py-2.5 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {item.to ? (
          <To to={item.to} external={external} className={LINK}>{item.label}</To>
        ) : (
          <span className="text-body font-medium text-gray-900">{item.label}</span>
        )}
        {item.isNew && <span className="rounded-full bg-[rgb(154,38,214)] px-2 py-0.5 text-sm font-semibold text-white">New</span>}
      </div>
      {(item.note || item.ticket) && (
        <p className="mt-0.5 text-sm text-gray-600">
          {item.note}
          {item.note && item.ticket && ' · '}
          {item.ticket && <span className="font-medium text-gray-700">{item.ticket}</span>}
        </p>
      )}
      {item.variants && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {item.variants.map(v => (
            <To key={v.to} to={v.to} external={external} className={CHIP}>{v.label}</To>
          ))}
        </div>
      )}
    </li>
  );
}

function SectionCard({ section, external }: { section: Section; external?: boolean }) {
  return (
    <section className="break-inside-avoid mb-5 bg-white rounded-[10px] border border-gray-200 shadow-sm p-5">
      <h3 className="text-base font-semibold text-gray-900">{section.title}</h3>
      {section.intro && <p className="mt-0.5 text-sm text-gray-600">{section.intro}</p>}
      <ul className="mt-3 divide-y divide-gray-100">
        {section.items.map(item => <ItemRow key={item.label + (item.to ?? '')} item={item} external={external} />)}
      </ul>
    </section>
  );
}

function Group({ title, sections, external, columns = 'md:columns-2' }: { title: string; sections: Section[]; external?: boolean; columns?: string }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-widest mb-3">{title}</h2>
      <div className={`${columns} gap-5`}>
        {sections.map(s => <SectionCard key={s.title} section={s} external={external} />)}
      </div>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="max-w-[1600px] w-full mx-auto px-8 py-12">
      <h1 className="text-2xl font-bold text-gray-900">PASS UX — Prototypes</h1>
      <p className="mt-1 mb-8 text-body text-gray-600">
        Grouped by what you’re showing. Chips under a link open the same scenario in another state.
      </p>
      <div className="flex flex-col xl:flex-row gap-8 items-start">
        <div className="flex-1 min-w-0 flex flex-col gap-8">
          <Group title="Assessment Hero" sections={ASSESSMENT_HERO} />
          <Group title="Desktop" sections={PRODUCT} />
        </div>
        <div className="w-full xl:w-80 flex-shrink-0 flex flex-col gap-8">
          <Group title="Mobile" sections={MOBILE} external columns="" />
          <Group title="Components" sections={COMPONENTS} columns="" />
        </div>
      </div>
    </div>
  );
}
