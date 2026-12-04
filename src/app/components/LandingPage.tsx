import { Link } from 'react-router';

const SCREENS = [
  {
    title: 'Auth',
    items: [
      { label: 'Login screen', to: '/login' },
    ],
  },
  {
    // My account is also reachable from the avatar menu (top right) in the new nav.
    title: 'Assessment Hero usage',
    items: [
      { label: 'Office → Assessment Hero — usage (AIOP-25747)', to: '/office/assessment-hero?demo=default' },
      { label: 'Office → Assessment Hero — allowance nearly used', to: '/office/assessment-hero?demo=near' },
      { label: 'Office → Assessment Hero — allowance used up', to: '/office/assessment-hero?demo=full' },
      { label: 'Office → Assessment Hero — no allowance set', to: '/office/assessment-hero?demo=none' },
      { label: 'My account — your own usage', to: '/account?demo=default' },
      { label: 'My account — allowance nearly used (amber warning)', to: '/account?demo=near' },
      { label: 'Allowance nearly used — What Is Important To Me — Edith Caldwell', to: '/customers/edith-caldwell/documents/wiitm?allowance=near' },
      { label: 'Allowance nearly used — Care Management — Edith Caldwell', to: '/customers/edith-caldwell/caremanagement?allowance=near' },
      { label: 'Allowance used up — What Is Important To Me — Edith Caldwell', to: '/customers/edith-caldwell/documents/wiitm?allowance=full' },
      { label: 'Allowance used up — Care Management — Edith Caldwell', to: '/customers/edith-caldwell/caremanagement?allowance=full' },
      { label: 'Allowance used up — Care and Support Plan — Arthur Barrington', to: '/customers/arthur-barrington/documents/care-plan?allowance=full' },
      { label: 'Allowance used up — Nutrition & Hydration — Vera Bramwell', to: '/customers/vera-bramwell/documents/nutrition?allowance=full' },
    ],
  },
  {
    title: 'Customer Profile',
    items: [
      { label: 'Customers List', to: '/customers/list' },
      { label: 'Rostering — Care Requirements & Service Agreement', to: '/customers/arthur-barrington' },
      { label: 'Care Management — Outcomes, Tasks, Visits & Care Groups', to: '/customers/arthur-barrington/caremanagement' },
      { label: 'Care Notes', to: '/customers/arthur-barrington/carenotes' },
      { label: 'Documents', to: '/customers/arthur-barrington/documents' },
      { label: 'MAR Chart', to: '/customers/arthur-barrington/marchart' },
      { label: 'Customer Details', to: '/customers/arthur-barrington/details' },
    ],
  },
  {
    // Links straight into the Documents tab's click-throughs (the standalone
    // draft/recording pages) rather than the main CareBridge tab — that
    // older entry point has been superseded by this flow.
    title: 'Assessment Hero — Drafts',
    items: [
      // Arthur is the demo persona for this flow (see project notes) — his
      // Assessments-list draft is "Personal Care / Moving and Handling", a
      // simple single-page document, rather than his much larger Care and
      // Support Plan (also a genuine pending-review draft, but no longer
      // what the Assessments list actually links to), so that's what this
      // shortcuts to.
      { label: 'Assessment Draft — Arthur Barrington (Personal Care)', to: '/customers/arthur-barrington/documents/personal-care' },
      // Vera's is the same assessment left blank: add her recording on the page and the draft adds whole items (products, risks, equipment) — AIOP-25788.
      { label: 'Assessment Hero adds items — Vera Bramwell (Personal Care, blank)', to: '/customers/vera-bramwell/documents/personal-care' },
        { label: 'Care Management — Create Draft from Assessments — Vera Bramwell', to: '/customers/vera-bramwell/caremanagement' },
      // The newer Care Management draft flow — Outcomes/Tasks drafted from
      // the same initial assessment, reviewed per-record with Accept/Discard,
      // rather than the single free-text document above.
      { label: 'Care Management — Drafted State — Edith Caldwell', to: '/customers/edith-caldwell/caremanagement' },
      { label: 'What Is Important To Me — Edith Caldwell (before a recording is linked)', to: '/customers/edith-caldwell/documents/wiitm' },
      // ?recording= deep-links straight into the drafted state, same as the
      // "Linked to" click-through from the recording page itself.
      { label: 'What Is Important To Me — Edith Caldwell (drafted from a recording)', to: '/customers/edith-caldwell/documents/wiitm?recording=wiitm-followup' },
    ],
  },
  {
    title: 'Assessment Hero — Recordings',
    items: [
      { label: 'What Is Important To Me — Follow-up — Edith Caldwell', to: '/customers/edith-caldwell/documents/recording/wiitm-followup' },
    ],
  },
  {
    title: 'Employee Profile',
    items: [
      { label: 'Employees List', to: '/employees/list' },
      { label: 'Employee Profile — Roster Matching', to: '/employees' },
      { label: 'Employee Records', to: '/employees/records' },
    ],
  },
  {
    title: 'Schedule',
    items: [
      { label: 'Schedule — Scenario picker', to: '/schedule' },
      { label: 'Schedule — Daily timeline (carer restriction warnings)', to: '/schedule/timeline' },
      { label: 'Schedule — Care & Visit Requirements slide-out', to: '/schedule/care-requirements' },
      { label: 'Schedule — Assignment Conflict Warning', to: '/schedule/conflict-warning' },
      { label: 'Schedule — Assigned Today with Warning', to: '/schedule/assigned-warning' },
    ],
  },
  {
    title: 'Alerts',
    items: [{ label: 'Alerts — Office-wide, with Reasonable adjustments alert', to: '/alerts' }],
  },
  {
    title: 'Office',
    items: [
      { label: 'Office — Tags', to: '/office/tags' },
      { label: 'Office — Roster Settings', to: '/office/roster-settings' },
    ],
  },
];

// The mobile prototypes are standalone HTML apps (their own React roots),
// not react-router routes — so these are real page navigations, not <Link>s.
const MOBILE = [
  {
    title: 'Mobile App',
    items: [
      { label: 'Account', to: '/src/app/components/mobile/account/' },
      { label: 'Assessment Hero — Capture from documents', to: '/src/app/components/mobile/customer-documents/' },
      { label: 'Assessment Hero — Assessment capture', to: '/src/app/components/mobile/carebridge/' },
      { label: 'Assessment Hero — View form while recording (Care and Support Plan)', to: '/src/app/components/mobile/carebridge/?customer=arthur&templates=careplan' },
      { label: 'Bookings', to: '/src/app/components/mobile/bookings/' },
      { label: 'Customers', to: '/src/app/components/mobile/customers/' },
      { label: 'Customer menu (Arthur Barrington)', to: '/src/app/components/mobile/customer-menu/' },
      { label: 'Reasonable adjustments (Arthur Barrington)', to: '/src/app/components/mobile/customer-adjustments/' },
      { label: 'Employees', to: '/src/app/components/mobile/employees/' },
      { label: 'Employee Documents (David Buckowski)', to: '/src/app/components/mobile/employee-documents/' },
      { label: 'Messaging', to: '/src/app/components/mobile/messaging/' },
      { label: 'Mileage Pay', to: '/src/app/components/mobile/mileage-pay/' },
      { label: 'Notifications', to: '/src/app/components/mobile/notifications/' },
    ],
  },
  {
    // A design reference/handoff doc, not a running app screen — its own
    // section rather than folded into "Mobile App" above. Lives in
    // public/app-icon/ (a static asset, same as the mobile prototypes
    // themselves), so this is a plain page navigation too.
    title: 'App Icon',
    items: [
      { label: 'Android Icon Preview', to: '/app-icon/android-icon-preview.html' },
    ],
  },
];

const COMPONENTS = [
  {
    title: 'Layout — New',
    items: [
      { label: 'Side Nav + Top Nav', to: '/components/new-nav' },
    ],
  },
  {
    title: 'Layout — Legacy',
    items: [
      { label: 'Top Nav Bar', to: '/components/top-nav-bar' },
      { label: 'Customer Info Nav', to: '/components/customer-info-nav' },
      { label: 'Employee Info Nav', to: '/components/employee-info-nav' },
      { label: 'Care Management Sub-nav', to: '/components/care-management-subnav' },
    ],
  },
];

export function LandingPage() {
  return (
    <div className="max-w-[1600px] w-full mx-auto px-8 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        PASS UX — Prototypes
      </h1>
        <div className="flex gap-6 items-start">
          <div className="bg-white rounded-[10px] border border-gray-200 p-8 flex-1 max-w-2xl">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-6">Screens</h2>
            <div className="space-y-8">
              {SCREENS.map(section => (
                <div key={section.title}>
                  <p className="text-xs font-semibold text-gray-500 mb-2">{section.title}</p>
                  <ul className="space-y-1.5">
                    {section.items.map(item => (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className="text-sm font-medium text-[rgb(109,27,152)] hover:text-[rgb(154,38,214)] hover:underline transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[10px] border border-gray-200 p-8 w-72">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-6">Mobile</h2>
            <div className="space-y-8">
              {MOBILE.map(section => (
                <div key={section.title}>
                  <p className="text-xs font-semibold text-gray-500 mb-2">{section.title}</p>
                  <ul className="space-y-1.5">
                    {section.items.map(item => (
                      <li key={item.to}>
                        <a
                          href={item.to}
                          className="text-sm font-medium text-[rgb(109,27,152)] hover:text-[rgb(154,38,214)] hover:underline transition-colors"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-[10px] border border-gray-200 p-8 w-72">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-6">Components</h2>
            <div className="space-y-8">
              {COMPONENTS.map(section => (
                <div key={section.title}>
                  <p className="text-xs font-semibold text-gray-500 mb-2">{section.title}</p>
                  <ul className="space-y-1.5">
                    {section.items.map(item => (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className="text-sm font-medium text-[rgb(109,27,152)] hover:text-[rgb(154,38,214)] hover:underline transition-colors"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
    </div>
  );
}
