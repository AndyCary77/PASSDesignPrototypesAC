import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Monitor, Search, Smartphone, X } from 'lucide-react';
import { Button } from './buttons/Button';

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
    intro: 'The whole Previous and New answers side by side, differences highlighted — choose one, then edit.',
    items: [
      {
        label: 'What Is Important To Me — every type of conflict',
        to: `${VERA}/documents/wiitm?demo=conflicts`,
        note: 'Vera Bramwell · whole answers compared, from one source or several in one update',
        ticket: 'AIOP-26206',
        isNew: true,
        variants: [{ label: 'From one recording (add it yourself)', to: `${VERA}/documents/wiitm` }],
      },
      {
        label: 'What Is Important To Me — a recording arrives during a conflict',
        to: `${VERA}/documents/wiitm?demo=queued`,
        note: 'Vera Bramwell · not blocked: it waits in the banner and is added once the conflicts are settled',
        ticket: 'AIOP-26206',
        isNew: true,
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

// Mobile's Assessment Hero section is kept apart so the Assessment Hero filter can show it beside the desktop
// screens; everywhere else it's simply the first Mobile section.
// The flow is always Customer → Documents → Assessment Hero banner → select documents → record. The older
// standalone "Assessment capture" start (mobile/carebridge/ on its own) isn't used any more, so it isn't listed;
// carebridge/ only appears as the recording step that flow hands over to.
const M = '/src/app/components/mobile';

const MOBILE_AH: Section[] = [
  {
    title: 'Assessment Hero',
    intro: 'Customer → Documents → Assessment Hero banner → select documents → record.',
    items: [
      {
        label: 'Record from a customer’s documents',
        to: `${M}/customer-documents/`,
        note: 'Arthur Barrington',
        variants: [
          { label: 'Start from Customers', to: `${M}/customers/` },
          { label: 'Select documents open', to: `${M}/customer-documents/?picker=1` },
          { label: 'Recordings list', to: `${M}/customer-documents/?showRecordings=1` },
          { label: 'Offline', to: `${M}/customer-documents/?offline=1` },
        ],
      },
      {
        label: 'Recording — view the form while recording',
        to: `${M}/carebridge/?customer=arthur&templates=careplan`,
        note: 'Arthur Barrington · Care and Support Plan',
      },
      {
        label: 'Allowance warnings',
        ticket: 'AIOP-25747',
        variants: [
          { label: 'Nearly used', to: `${M}/customer-documents/?allowance=near` },
          { label: 'Used up', to: `${M}/customer-documents/?allowance=full` },
        ],
      },
      {
        label: 'Employee documents — Assessment Hero banner',
        to: `${M}/employee-documents/`,
        note: 'David Buckowski · banner not wired up yet',
        variants: [{ label: 'Recordings list', to: `${M}/employee-documents/?showRecordings=1` }],
      },
    ],
  },
];

const MOBILE: Section[] = [
  {
    title: 'Customers',
    items: [
      { label: 'Customers list', to: `${M}/customers/` },
      { label: 'Customer menu', to: `${M}/customer-menu/`, note: 'Arthur Barrington' },
      { label: 'Reasonable adjustments', to: `${M}/customer-adjustments/`, note: 'Arthur Barrington', ticket: 'AIOP-25290' },
    ],
  },
  {
    title: 'Employees',
    items: [
      { label: 'Employees list', to: `${M}/employees/` },
      { label: 'Employee documents', to: `${M}/employee-documents/`, note: 'David Buckowski' },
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
    title: 'MFA',
    items: [
      {
        label: 'Set up MFA in the app',
        to: `${M}/mfa-setup/`,
        note: 'Iris Ainsworth · email and authenticator app · for the MFA rollout videos',
        isNew: true,
        variants: [
          { label: 'Start at Verify your identity', to: `${M}/mfa-setup/?start=verify` },
          { label: 'Stuck at login: video guide', to: `${M}/mfa-setup/?flow=return` },
          { label: 'Recording view', to: `${M}/mfa-setup/?record=1` },
        ],
      },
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

type Platform = 'desktop' | 'mobile';

const PLATFORM_ICON: Record<Platform, React.ReactNode> = {
  desktop: <Monitor aria-hidden="true" className="w-4 h-4" />,
  mobile: <Smartphone aria-hidden="true" className="w-4 h-4" />,
};

function Group({ title, platform, sections, external, columns = 'md:columns-2' }: GroupSpec) {
  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-600 uppercase tracking-widest mb-3">
        {platform && PLATFORM_ICON[platform]}
        {title}
      </h2>
      <div className={`${columns} gap-5`}>
        {sections.map(s => <SectionCard key={s.title} section={s} external={external} />)}
      </div>
    </div>
  );
}

// ─── Filters ──────────────────────────────────────────────────────────────────────────────────────────────────────
// Two independent filters plus a ticket and free-text search, all kept in the URL (?work=&platform=&ticket=&q=) so a
// filtered view can be shared — "here are all the AIOP-24513 screens".
//  • Work: Assessment Hero, or everything else. Assessment Hero is most of the page, so "Everything else" is the
//    quick way to see the rest of PASS without it.
//  • Platform: Desktop or Mobile.
// Search also matches each link's URL, so a customer's name finds every page on them even where the line doesn't.

type Work = 'ah' | 'other';

interface Block {
  key: string;
  work: Work;
  platform: Platform;
  sections: Section[];
}

const BLOCKS: Block[] = [
  { key: 'ah-desktop', work: 'ah', platform: 'desktop', sections: ASSESSMENT_HERO },
  { key: 'ah-mobile', work: 'ah', platform: 'mobile', sections: MOBILE_AH },
  { key: 'product-desktop', work: 'other', platform: 'desktop', sections: PRODUCT },
  { key: 'product-mobile', work: 'other', platform: 'mobile', sections: MOBILE },
  { key: 'components', work: 'other', platform: 'desktop', sections: COMPONENTS },
];

const WORK_OPTIONS: { key: Work | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'ah', label: 'Assessment Hero' },
  { key: 'other', label: 'Everything else' },
];

const PLATFORM_OPTIONS: { key: Platform | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
];

const matches = (b: Block, work: Work | 'all', platform: Platform | 'all') =>
  (work === 'all' || b.work === work) && (platform === 'all' || b.platform === platform);

interface GroupSpec {
  title: string;
  platform?: Platform;
  sections: Section[];
  external?: boolean;
  columns?: string;
}

/**
 * Desktop work in the main column, Mobile and Components in the narrow side column. With only Assessment Hero
 * showing, the headings become Desktop/Mobile, since the workstream is already given by the filter.
 */
function layout(work: Work | 'all', blocks: Record<string, Section[]>): { main: GroupSpec[]; side: GroupSpec[] } {
  const ahOnly = work === 'ah';
  return {
    main: [
      { title: ahOnly ? 'Desktop' : 'Assessment Hero', platform: 'desktop', sections: blocks['ah-desktop'] },
      { title: work === 'other' ? 'Desktop' : 'Product', platform: 'desktop', sections: blocks['product-desktop'] },
    ],
    side: [
      { title: 'Mobile', platform: 'mobile', sections: [...blocks['ah-mobile'], ...blocks['product-mobile']], external: true },
      { title: 'Components', sections: blocks['components'] },
    ],
  };
}

const TICKETS = [...new Set(BLOCKS.flatMap(b => b.sections.flatMap(s => s.items.map(i => i.ticket))).filter((t): t is string => !!t))].sort();

const normalise = (t: string) => t.toLowerCase().replace(/[-_/?=&.]+/g, ' ');

// Words a search should find each block by, beyond its own text.
const BLOCK_WORDS: Record<string, string> = { 'ah-desktop': 'assessment hero', 'ah-mobile': 'assessment hero', components: 'components' };

function itemText(block: Block, section: Section, item: Item) {
  return normalise(
    [BLOCK_WORDS[block.key], block.platform, section.title, section.intro, item.label, item.note, item.ticket, item.to, ...(item.variants ?? []).flatMap(v => [v.label, v.to])]
      .filter(Boolean)
      .join(' '),
  );
}

function filterSections(block: Block, terms: string[], ticket: string): Section[] {
  return block.sections
    .map(section => ({
      ...section,
      items: section.items.filter(
        item => (!ticket || item.ticket === ticket) && terms.every(t => itemText(block, section, item).includes(t)),
      ),
    }))
    .filter(section => section.items.length > 0);
}

const countItems = (sections: Section[]) => sections.reduce((n, s) => n + s.items.length, 0);

const SELECT =
  'h-9 rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-body text-gray-900 focus:outline-none focus:border-[rgb(154,38,214)] focus:ring-1 focus:ring-[rgb(154,38,214)] cursor-pointer';

// Links shared before the Work/Platform split used ?area=; still honour them.
const LEGACY_AREA: Record<string, { work?: Work; platform?: Platform }> = {
  ah: { work: 'ah' },
  desktop: { platform: 'desktop' },
  mobile: { platform: 'mobile' },
  components: { work: 'other', platform: 'desktop' },
};

export function LandingPage() {
  const [params, setParams] = useSearchParams();
  const legacy = LEGACY_AREA[params.get('area') ?? ''] ?? {};
  const workParam = params.get('work') ?? legacy.work;
  const platformParam = params.get('platform') ?? legacy.platform;
  const work: Work | 'all' = workParam === 'ah' || workParam === 'other' ? workParam : 'all';
  const platform: Platform | 'all' = platformParam === 'desktop' || platformParam === 'mobile' ? platformParam : 'all';
  const ticket = TICKETS.includes(params.get('ticket') ?? '') ? params.get('ticket')! : '';
  const query = params.get('q') ?? '';

  const set = (key: string, value: string) =>
    setParams(
      prev => {
        const next = new URLSearchParams(prev);
        // Fold an old ?area= into the new params the first time either filter changes.
        if (next.has('area')) {
          next.delete('area');
          if (legacy.work && key !== 'work') next.set('work', legacy.work);
          if (legacy.platform && key !== 'platform') next.set('platform', legacy.platform);
        }
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  const terms = useMemo(() => normalise(query).split(/\s+/).filter(Boolean), [query]);
  // Every block filtered by search + ticket; Work/Platform then pick which blocks show.
  const filtered = useMemo(
    () => Object.fromEntries(BLOCKS.map(b => [b.key, filterSections(b, terms, ticket)])) as Record<string, Section[]>,
    [terms, ticket],
  );
  const countFor = (w: Work | 'all', p: Platform | 'all') =>
    BLOCKS.filter(b => matches(b, w, p)).reduce((n, b) => n + countItems(filtered[b.key]), 0);
  const total = countFor(work, platform);
  const anyFilter = work !== 'all' || platform !== 'all' || !!ticket || terms.length > 0;

  const shown = Object.fromEntries(BLOCKS.map(b => [b.key, matches(b, work, platform) ? filtered[b.key] : []])) as Record<string, Section[]>;
  const { main, side } = layout(work, shown);
  const visible = (g: GroupSpec) => g.sections.length > 0;
  const hasMain = main.some(visible);
  const hasSide = side.some(visible);

  const optionButton = (selected: boolean, label: string, count: number, onClick: () => void) => (
    <Button key={label} size="sm" variant={selected ? 'primary' : 'tertiary'} aria-pressed={selected} onClick={onClick}>
      {label}
      <span className={`text-sm ${selected ? 'text-white/85' : 'text-gray-500'}`}>{count}</span>
    </Button>
  );

  const group = (g: GroupSpec, columns?: string) => visible(g) && <Group key={g.title} {...g} columns={columns} />;

  return (
    <div className="max-w-[1600px] w-full mx-auto px-8 py-12">
      <h1 className="text-2xl font-bold text-gray-900">PASS UX — Prototypes</h1>
      <p className="mt-1 text-body text-gray-600">
        Grouped by what you’re showing. Chips under a link open the same scenario in another state.
      </p>

      <div className="mt-6 mb-8 flex flex-col gap-3" role="search" aria-label="Filter prototypes">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-96">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={e => set('q', e.target.value)}
              placeholder="Search by page, customer or ticket"
              aria-label="Search prototypes"
              className="w-full h-9 pl-9 pr-3 bg-white border border-gray-200 rounded-lg text-body text-gray-900 placeholder:text-gray-500 focus:outline-none focus:border-[rgb(154,38,214)] focus:ring-1 focus:ring-[rgb(154,38,214)]"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            Ticket
            <select value={ticket} onChange={e => set('ticket', e.target.value)} className={SELECT}>
              <option value="">All tickets</option>
              {TICKETS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          {anyFilter && (
            <Button size="sm" variant="tertiary" icon={<X className="w-4 h-4" />} onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="filter-work">
            <span id="filter-work" className="text-sm font-medium text-gray-700 mr-1">Work</span>
            {WORK_OPTIONS.map(o => optionButton(work === o.key, o.label, countFor(o.key, platform), () => set('work', o.key === 'all' ? '' : o.key)))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="filter-platform">
            <span id="filter-platform" className="text-sm font-medium text-gray-700 mr-1">Platform</span>
            {PLATFORM_OPTIONS.map(o => optionButton(platform === o.key, o.label, countFor(work, o.key), () => set('platform', o.key === 'all' ? '' : o.key)))}
          </div>
        </div>
        {anyFilter && (
          <p className="text-sm text-gray-600" aria-live="polite">
            {total === 1 ? '1 prototype' : `${total} prototypes`}
          </p>
        )}
      </div>

      {total === 0 ? (
        <div className="bg-white rounded-[10px] border border-gray-200 shadow-sm p-8 text-center">
          <p className="text-body text-gray-700">Nothing matches these filters.</p>
          <Button className="mt-4" size="sm" variant="secondary" onClick={() => setParams({}, { replace: true })}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="flex flex-col xl:flex-row gap-8 items-start">
          {hasMain && <div className="flex-1 min-w-0 flex flex-col gap-8">{main.map(g => group(g, hasSide ? 'md:columns-2' : 'md:columns-2 2xl:columns-3'))}</div>}
          {hasSide && (
            // A narrow side column beside the main one; full width when a search leaves only these.
            <div className={`w-full flex flex-col gap-8 ${hasMain ? 'xl:w-80 flex-shrink-0' : ''}`}>
              {side.map(g => group(g, hasMain ? '' : 'md:columns-2 2xl:columns-3'))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
