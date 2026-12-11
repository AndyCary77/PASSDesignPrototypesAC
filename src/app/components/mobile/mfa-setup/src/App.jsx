import { useEffect, useRef, useState } from 'react'
import StatusBar from '../../assets/StatusBar'
import AppHeader from '../../assets/AppHeader'
import PhoneFrame from '../../assets/PhoneFrame'
import logoWhite from '../../assets/img/pass-logo-white.png'
import videoGuideSrc from '../media/mfa-video-3.mp4'
import videoGuidePoster from '../media/mfa-video-3-poster.jpg'

// MFA set-up in the PASS carer app, rebuilt from the design team's screens (login, sync, "Verify your
// identity", email set-up) for the MFA rollout videos. The authenticator-app steps had no designs yet, so
// those screens are a proposal in the same style, and the authenticator itself is a plain made-up app
// (no real app's look or logo) so a video can show the round trip without favouring one.
//
// Everything is mocked: no email is sent and no real one-time code is checked. Any 6 digits verify.
//
// ?record=1 drops the device bezel and the platform toggle so the screen fills the window exactly,
// for recording footage. ?start=<screen> opens on a given screen (login, verify, auth-intro, …).
//
// ?flow=return is the carer who has already set up both ways and is asked for a code at login (every
// 7 days), for video 3. The code screen copies the real app's screenshot; the "choose how to get your
// code" step before it is a proposal. ?app=home|mail|auth opens on another app, and ?ringLeft=<s> sets
// how many seconds the authenticator's current code has left when the page loads.
//
// The login screen's "Struggling with MFA? Watch the video guide" link, and a "Watch the video guide" link
// under "Having trouble?" on the sign-in code screens, open video 3 full height in the app
// (a proposal for carers who are stuck). ?video=1 opens on it. Record mode hides the link so footage matches.

const PERSON = { name: 'Iris Ainsworth', office: 'EveryLife Care', email: 'iris.ainsworth@example.com' }
const SETUP_KEY = 'JBSW Y3DP EHPK 3PXP'
const AUTH_CODES = ['305 127', '718 064', '926 351']
const EMAIL_CODE = '482 913'
const MASKED_EMAIL = 'iri******@example.com'

const params = new URLSearchParams(window.location.search)
const RECORD = params.get('record') === '1'
const RETURNING = params.get('flow') === 'return'
// The authenticator's 30-second windows are counted from page load, so a recording can start with the
// current code about to run out.
const RING_LEFT = Number(params.get('ringLeft')) || 30
let RING_START = Date.now() - (30 - RING_LEFT) * 1000
const authWindow = (now) => (now - RING_START) / 1000
const authCodeAt = (now) => AUTH_CODES[Math.floor(authWindow(now) / 30) % AUTH_CODES.length]
// Seconds the current code has left, so a recording script can time the changeover.
window.__mfaRingLeft = () => 30 - (authWindow(Date.now()) % 30)
window.__mfaRingSet = (left) => { RING_START = Date.now() - (30 - left) * 1000 }

/* ── Icons ─────────────────────────────────────────────────── */
const MailIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
  </svg>
)
const ShieldIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" />
  </svg>
)
const ChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6 8.6 7.4 13.2 12l-4.6 4.6L10 18l6-6z" /></svg>
)
const Tick = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
)
const EyeIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7zm0 11.5a4.5 4.5 0 110-9 4.5 4.5 0 010 9zm0-2.5a2 2 0 100-4 2 2 0 000 4z" /></svg>
)
const CopyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
)
const BackChevron = () => (
  <svg width="13" height="21" viewBox="0 0 13 21" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M11 2 2.5 10.5 11 19" /></svg>
)
const JunkIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /><path d="M10 11v5M14 11v5" /></svg>
)
const InboxIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></svg>
)
const SentIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 3 10 14" /><path d="m21 3-7 18-4-7-7-4z" /></svg>
)
const PlusIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
)

/* ── Small parts ───────────────────────────────────────────── */

// The iOS "Paste" bubble that appears over a focused field when there's something on the clipboard.
function PasteField({ value, onChange, clipboard, placeholder, v, mono, inputMode }) {
  const [focused, setFocused] = useState(false)
  return (
    <div className="mfa-paste-wrap">
      {focused && clipboard && !value && (
        <button type="button" className="mfa-paste-bubble" data-v={`${v}-paste`}
          onMouseDown={e => e.preventDefault()} onClick={() => onChange(clipboard)}>Paste</button>
      )}
      <input className={`mfa-input${mono ? ' mfa-input--mono' : ''}`} data-v={v} value={value} placeholder={placeholder}
        inputMode={inputMode} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onChange={e => onChange(e.target.value)} />
    </div>
  )
}

function Toast({ text }) {
  return text ? <div className="mfa-toast" role="status">{text}</div> : null
}

function PrimaryButton({ enabled, onClick, children, v }) {
  return (
    <button className={`mfa-primary${enabled ? '' : ' mfa-primary--off'}`} disabled={!enabled} onClick={onClick} data-v={v}>{children}</button>
  )
}

// The home indicator at the bottom of every screen: tapping it goes to the home screen, which is how
// the prototype switches between PASS and the authenticator app (a stand-in for swiping up).
const PlayIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><path d="m10 8 6 4-6 4z" fill="currentColor" />
  </svg>
)
const CloseIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
)
function HomeBar({ onHome, light }) {
  return <button className={`mfa-homebar${light ? ' mfa-homebar--light' : ''}`} aria-label="Home screen" data-v="home" onClick={onHome}><span /></button>
}

/* ── PASS app screens ──────────────────────────────────────── */

function Login({ onLogin, onVideo }) {
  return (
    <div className="mfa-login">
      <StatusBar />
      <img className="mfa-login-logo" src={logoWhite} alt="PASS" />
      <div className="mfa-login-card">
        <label className="mfa-outlined">
          <span>Username</span>
          <input defaultValue={PERSON.name} />
        </label>
        <label className="mfa-outlined mfa-outlined--active">
          <span>Password</span>
          <input type="password" defaultValue="examplepass1" />
          <i className="mfa-eye"><EyeIcon /></i>
        </label>
        <button className="mfa-login-btn" data-v="login" onClick={onLogin}>LOG IN</button>
      </div>
      {onVideo && (
        <button className="mfa-video-link" data-v="video-guide" onClick={onVideo}>
          <PlayIcon />
          <span>Struggling with MFA? <u>Watch the video guide</u></span>
        </button>
      )}
      <p className="mfa-login-version">Version 3.25.0 (10116)</p>
    </div>
  )
}

// Video 3 ("Can't log in? Getting your code"), played in the app from the login screen's link. The file is
// the Motion export; re-export and replace media/mfa-video-3.mp4 if the film changes.
function VideoGuide({ onClose }) {
  const video = useRef(null)
  // Opened by a tap, so the browser lets it start with sound.
  useEffect(() => { video.current?.play().catch(() => {}) }, [])
  return (
    <div className="mfa-video" role="dialog" aria-modal="true" aria-label="Video guide: Can’t log in? Getting your code">
      <StatusBar />
      <div className="mfa-video-bar">
        <p className="mfa-video-title">Video guide</p>
        <button className="mfa-video-close" data-v="video-close" aria-label="Close video" onClick={onClose}><CloseIcon /></button>
      </div>
      <video ref={video} className="mfa-video-player" src={videoGuideSrc} poster={videoGuidePoster}
        controls playsInline preload="auto" />
    </div>
  )
}

function Sync({ onContinue, text = 'From mid-January, PASS will ask you for a code when you log in. Set up now so you’re not held up before a visit.' }) {
  const [done, setDone] = useState(false)
  useEffect(() => { const id = setTimeout(() => setDone(true), 1800); return () => clearTimeout(id) }, [])
  return (
    <div className="mfa-screen mfa-screen--white">
      <StatusBar />
      <div className="mfa-welcome">
        <p className="mfa-welcome-office">{PERSON.office}</p>
        <p className="mfa-welcome-title">Welcome</p>
      </div>
      <div className={`mfa-sync${done ? ' mfa-sync--done' : ''}`}>
        <span className="mfa-sync-icon">{done ? <Tick size={13} /> : '⇅'}</span>
        {done ? 'Sync complete' : 'Sync in progress'}
      </div>
      {text && (
        <div className="mfa-sync-body">
          <p className="mfa-sync-heading">System Message</p>
          <p className="mfa-sync-text">{text}</p>
        </div>
      )}
      <div className="mfa-footer">
        <button className={`mfa-wide${done ? '' : ' mfa-wide--off'}`} disabled={!done} data-v="continue" onClick={onContinue}>Continue</button>
      </div>
    </div>
  )
}

function MethodRow({ icon, label, ok, okText, todoText, onClick, v }) {
  return (
    <button className="mfa-row" onClick={onClick} data-v={v}>
      <span className="mfa-row-icon">{icon}</span>
      <span className="mfa-row-text">
        <span className="mfa-row-label">{label}</span>
        <span className={`mfa-row-status${ok ? ' mfa-row-status--ok' : ''}`}>
          {ok ? <span className="mfa-row-tick"><Tick size={10} /></span> : <span className="mfa-row-dot" />}
          {ok ? okText : todoText}
        </span>
      </span>
      <span className="mfa-row-chevron"><ChevronRight /></span>
    </button>
  )
}

function Verify({ state, onEmail, onAuth, onBack, onDone }) {
  const allDone = state.emailOk && state.authOk
  return (
    <div className="mfa-screen">
      <StatusBar />
      <AppHeader title="Verify your identity" onBack={onBack} />
      <div className="mfa-intro">
        <p className="mfa-h">Additional security verification</p>
        <p className="mfa-p">Your company has requested that you set up this account for additional security verification. Please confirm the following details are correct.</p>
      </div>
      <div className="mfa-rows">
        <MethodRow icon={<MailIcon />} label="Email address" ok={state.emailOk} okText={state.email} todoText={state.email} onClick={onEmail} v="row-email" />
        <MethodRow icon={<ShieldIcon />} label="Authenticator app" ok={state.authOk} okText="Set up" todoText="Not set up" onClick={onAuth} v="row-auth" />
      </div>
      {allDone && (
        <div className="mfa-footer">
          <button className="mfa-wide" data-v="done" onClick={onDone}>Continue</button>
        </div>
      )}
    </div>
  )
}

function EmailEnter({ onBack, onNext }) {
  const [email, setEmail] = useState('')
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  return (
    <div className="mfa-screen">
      <StatusBar />
      <AppHeader title="Update your email" onBack={onBack} />
      <div className="mfa-intro">
        <p className="mfa-h">Enter your email address</p>
        <p className="mfa-p">You can prove who you are by receiving a One Time Passcode to your verified email address. What email address would you like to use?</p>
      </div>
      <div className="mfa-field">
        <p className="mfa-label">New email address</p>
        <input className="mfa-input" data-v="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="mfa-footer"><PrimaryButton enabled={valid} onClick={() => onNext(email)} v="next">Next</PrimaryButton></div>
    </div>
  )
}

// Shared by the email code and the authenticator code: enter 6 digits, Verify, a beat of "Verified".
function CodeEntry({ title, heading, text, clipboard, onBack, onVerified }) {
  const [code, setCode] = useState('')
  const [verified, setVerified] = useState(false)
  const valid = code.replace(/\D/g, '').length === 6
  const verify = () => { setVerified(true); setTimeout(onVerified, 1400) }
  return (
    <div className="mfa-screen">
      <StatusBar />
      <AppHeader title={title} onBack={onBack} />
      <div className="mfa-intro">
        <p className="mfa-h">{heading}</p>
        <p className="mfa-p">{text}</p>
      </div>
      <div className="mfa-field">
        <p className="mfa-label">Enter code here</p>
        <PasteField value={code} onChange={setCode} clipboard={clipboard} v="code" inputMode="numeric" />
      </div>
      <div className="mfa-footer">
        {verified
          ? <p className="mfa-verified" data-v="verified">Verified <Tick size={18} /></p>
          : <PrimaryButton enabled={valid} onClick={verify} v="verify">Verify</PrimaryButton>}
      </div>
    </div>
  )
}

/* ── Logging in once both ways are set up (video 3) ───────── */

// Proposal: the code screen below is from the real app, but how a carer picks the authenticator instead
// of email at login isn't designed yet, so this chooser borrows the set-up list's look.
function SigninChoose({ onEmail, onAuth, onBack }) {
  return (
    <div className="mfa-screen">
      <StatusBar />
      <AppHeader title="Verify your identity" onBack={onBack} />
      <div className="mfa-intro">
        <p className="mfa-hi">Hi, Iris A,</p>
        <p className="mfa-p">To keep care records safe, PASS asks for a code every 7 days. How would you like to get your code?</p>
      </div>
      <div className="mfa-rows">
        <ChoiceRow icon={<MailIcon />} label="Email address" sub={`Send a code to ${MASKED_EMAIL}`} onClick={onEmail} v="choose-email" />
        <ChoiceRow icon={<ShieldIcon />} label="Authenticator app" sub="Use the code your app shows" onClick={onAuth} v="choose-auth" />
      </div>
    </div>
  )
}

function ChoiceRow({ icon, label, sub, onClick, v }) {
  return (
    <button className="mfa-row" onClick={onClick} data-v={v}>
      <span className="mfa-row-icon">{icon}</span>
      <span className="mfa-row-text">
        <span className="mfa-row-label">{label}</span>
        <span className="mfa-row-status">{sub}</span>
      </span>
      <span className="mfa-row-chevron"><ChevronRight /></span>
    </button>
  )
}

// Copies the real app's code screen: greeting, initials, masked address, a resend countdown inside the
// field, Verify, and the "Having trouble?" line.
function SigninCode({ text, clipboard, resend, onBack, onVerified, onVideo }) {
  const [code, setCode] = useState('')
  const [verified, setVerified] = useState(false)
  const [left, setLeft] = useState(59)
  useEffect(() => {
    if (!resend) return undefined
    const id = setInterval(() => setLeft(n => Math.max(0, n - 1)), 1000)
    return () => clearInterval(id)
  }, [resend])
  const valid = code.replace(/\D/g, '').length === 6
  const verify = () => { setVerified(true); setTimeout(onVerified, 1400) }
  return (
    <div className="mfa-screen">
      <StatusBar />
      <AppHeader title="Verify your identity" onBack={onBack} />
      <p className="mfa-hi mfa-hi--top">Hi, Iris A,</p>
      <div className="mfa-avatar">IA</div>
      <p className="mfa-signin-text">{text}</p>
      <div className="mfa-field">
        <p className="mfa-label mfa-label--big">Enter code here</p>
        <div className="mfa-resend-wrap">
          <PasteField value={code} onChange={setCode} clipboard={clipboard} v="code" inputMode="numeric" />
          {resend && !code && <span className="mfa-resend">{left > 0 ? `Resend in ${left}s` : 'Resend code'}</span>}
        </div>
      </div>
      <div className="mfa-footer mfa-footer--signin">
        {verified
          ? <p className="mfa-verified" data-v="verified">Verified <Tick size={18} /></p>
          : <PrimaryButton enabled={valid} onClick={verify} v="verify">Verify</PrimaryButton>}
        <p className="mfa-trouble">Having trouble? Please contact your office or Customer Support</p>
        {onVideo && (
          <button className="mfa-video-link mfa-video-link--on-light" data-v="video-guide" onClick={onVideo}>
            <PlayIcon /><span><u>Watch the video guide</u></span>
          </button>
        )}
      </div>
    </div>
  )
}

function AuthIntro({ onBack, onCopy, onNext, copied }) {
  return (
    <div className="mfa-screen">
      <StatusBar />
      <AppHeader title="Set up authenticator app" onBack={onBack} />
      <div className="mfa-intro">
        <p className="mfa-h">Add PASS to an authenticator app</p>
        <p className="mfa-p">The app gives you a new code every 30 seconds, even with no signal.</p>
      </div>
      <ol className="mfa-steps">
        <li><span>1</span><p>Install an authenticator app, such as Microsoft Authenticator or Google Authenticator.</p></li>
        <li><span>2</span><div>
          <p>Copy this set-up key, then add it in your authenticator app.</p>
          <div className="mfa-key">
            <code data-v="key">{SETUP_KEY}</code>
            <button className="mfa-copy" data-v="copy-key" onClick={onCopy}><CopyIcon /> {copied ? 'Copied' : 'Copy key'}</button>
          </div>
        </div></li>
        <li><span>3</span><p>Come back here and enter the 6-digit code it shows.</p></li>
      </ol>
      <div className="mfa-footer"><PrimaryButton enabled onClick={onNext} v="next">Enter code</PrimaryButton></div>
    </div>
  )
}

/* ── Home screen and the made-up authenticator ─────────────── */

function HomeScreen({ onOpen }) {
  return (
    <div className="mfa-home">
      <StatusBar />
      <div className="mfa-home-grid">
        <button className="mfa-app" data-v="open-pass" onClick={() => onOpen('pass')}>
          <span className="mfa-app-icon mfa-app-icon--pass"><img src={logoWhite} alt="" /></span>
          <span className="mfa-app-name">PASS</span>
        </button>
        <button className="mfa-app" data-v="open-mail" onClick={() => onOpen('mail')}>
          <span className="mfa-app-icon mfa-app-icon--mail"><MailIcon /></span>
          <span className="mfa-app-name">Mail</span>
        </button>
        <button className="mfa-app" data-v="open-auth" onClick={() => onOpen('auth')}>
          <span className="mfa-app-icon mfa-app-icon--auth"><ShieldIcon size={34} /></span>
          <span className="mfa-app-name">Authenticator</span>
        </button>
      </div>
    </div>
  )
}

function useNow(ms = 100) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(id) }, [ms])
  return now
}

function CodeRing({ now }) {
  // A 30-second countdown ring; it turns orange for the last 5 seconds.
  const left = 1 - (authWindow(now) % 30) / 30
  const c = 2 * Math.PI * 11
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" className={`auth-ring${left * 30 <= 5 ? ' auth-ring--low' : ''}`}>
      <circle cx="15" cy="15" r="11" />
      <circle cx="15" cy="15" r="11" className="auth-ring-left" strokeDasharray={c} strokeDashoffset={c * (1 - left)} />
    </svg>
  )
}

function Authenticator({ clipboard, account, onAdd, onCopyCode, toast }) {
  const now = useNow()
  const code = authCodeAt(now)
  const [step, setStep] = useState(account ? 'list' : 'empty')
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  useEffect(() => { if (account) setStep('list') }, [account])
  return (
    <div className="auth">
      <StatusBar />
      {step === 'key' ? (
        <>
          <div className="auth-bar">
            <button className="auth-link" onClick={() => setStep('empty')}>Cancel</button>
            <span className="auth-bar-title">Enter a setup key</span>
            <button className="auth-link auth-link--bold" data-v="auth-add" disabled={!name || key.replace(/\s/g, '').length < 16}
              onClick={() => onAdd({ name })}>Add</button>
          </div>
          <div className="auth-form">
            <p className="auth-label">Account name</p>
            <input className="auth-input" data-v="auth-name" value={name} onChange={e => setName(e.target.value)} placeholder="For example, PASS" />
            <p className="auth-label">Your key</p>
            <PasteField value={key} onChange={setKey} clipboard={clipboard} v="auth-key" mono />
          </div>
        </>
      ) : (
        <>
          <div className="auth-top">
            <p className="auth-title">Authenticator</p>
            <button className="auth-plus" data-v="auth-plus" onClick={() => setStep('choose')} aria-label="Add account"><PlusIcon /></button>
          </div>
          {account ? (
            <button className="auth-card" data-v="auth-code" onClick={() => onCopyCode(code)}>
              <span className="auth-card-name">{account.name}</span>
              <span className="auth-card-user">{PERSON.name}</span>
              <span className="auth-card-code" key={code}>{code}</span>
              <CodeRing now={now} />
            </button>
          ) : (
            <p className="auth-empty">No accounts yet. Tap + to add one.</p>
          )}
          {step === 'choose' && (
            <div className="auth-sheet-back" onClick={() => setStep('empty')}>
              <div className="auth-sheet" onClick={e => e.stopPropagation()}>
                <button className="auth-sheet-item auth-sheet-item--off">Scan a QR code</button>
                <button className="auth-sheet-item" data-v="auth-enter-key" onClick={() => setStep('key')}>Enter a setup key</button>
              </div>
            </div>
          )}
        </>
      )}
      <Toast text={toast} />
    </div>
  )
}

/* ── A plain made-up mail app, with the code email sitting in Junk ── */

const INBOX = [
  { from: 'EveryLife Care', subject: 'Rota for next week', preview: 'Hi Iris, your rota for next week is now in PASS…', time: '08:12' },
  { from: 'Boots', subject: 'Your prescription is ready', preview: 'Your order is ready to collect from…', time: 'Yesterday' },
  { from: 'Leisure Centre', subject: 'Swim times this weekend', preview: 'Lane swimming is open from 7am on…', time: 'Mon' },
]

function MailApp() {
  const [view, setView] = useState('inbox')    // 'inbox' | 'boxes' | 'junk' | 'message'
  const back = { boxes: null, inbox: 'boxes', junk: 'boxes', message: 'junk' }[view]
  const backLabel = { inbox: 'Mailboxes', junk: 'Mailboxes', message: 'Junk' }[view]
  return (
    <div className="mail">
      <StatusBar />
      <div className="mail-bar">
        {back ? <button className="mail-back" data-v={`mail-back-${view}`} onClick={() => setView(back)}><BackChevron /> {backLabel}</button> : <span />}
      </div>
      {view === 'boxes' && (
        <>
          <p className="mail-title">Mailboxes</p>
          <div className="mail-list">
            <button className="mail-box" data-v="box-inbox" onClick={() => setView('inbox')}><InboxIcon /><span>Inbox</span><em /></button>
            <button className="mail-box" data-v="box-junk" onClick={() => setView('junk')}><JunkIcon /><span>Junk</span><em>1</em></button>
            <button className="mail-box"><SentIcon /><span>Sent</span><em /></button>
          </div>
        </>
      )}
      {view === 'inbox' && (
        <>
          <p className="mail-title">Inbox</p>
          <div className="mail-list">
            {INBOX.map(m => (
              <div className="mail-item" key={m.subject}>
                <p className="mail-item-top"><b>{m.from}</b><span>{m.time}</span></p>
                <p className="mail-item-subject">{m.subject}</p>
                <p className="mail-item-preview">{m.preview}</p>
              </div>
            ))}
          </div>
        </>
      )}
      {view === 'junk' && (
        <>
          <p className="mail-title">Junk</p>
          <div className="mail-list">
            <button className="mail-item mail-item--new" data-v="junk-pass" onClick={() => setView('message')}>
              <p className="mail-item-top"><b>PASS</b><span>Now</span></p>
              <p className="mail-item-subject">Your PASS login code</p>
              <p className="mail-item-preview">Your code is {EMAIL_CODE}. It expires in 10 minutes.</p>
            </button>
          </div>
        </>
      )}
      {view === 'message' && (
        <div className="mail-msg">
          <p className="mail-junk-note">This message is in Junk. <b>Move to Inbox</b></p>
          <p className="mail-msg-subject">Your PASS login code</p>
          <p className="mail-msg-from"><b>PASS</b> &lt;no-reply@example.com&gt;</p>
          <div className="mail-msg-body">
            <p>Hi Iris,</p>
            <p>Your PASS login code is:</p>
            <p className="mail-msg-code" data-v="email-code">{EMAIL_CODE}</p>
            <p>It expires in 10 minutes. If you didn’t try to log in, contact your office.</p>
          </div>
        </div>
      )}
    </div>
  )
}

/* ── The flow ──────────────────────────────────────────────── */

export default function App() {
  const [screen, setScreen] = useState(params.get('start') || 'login')
  const [app, setApp] = useState(params.get('app') || 'pass')          // 'pass' | 'home' | 'auth' | 'mail'
  const [dir, setDir] = useState('fwd')
  const [state, setState] = useState({ emailOk: RETURNING, authOk: RETURNING, email: PERSON.email })
  const [clipboard, setClipboard] = useState('')
  const [account, setAccount] = useState(RETURNING ? { name: 'PASS' } : null)
  const [copiedKey, setCopiedKey] = useState(false)
  const [toast, setToast] = useState('')
  const [videoOpen, setVideoOpen] = useState(params.get('video') === '1')
  const toastTimer = useRef(null)

  // Record mode: scale the 393×852 frame to the window's height (see mfa.css).
  useEffect(() => {
    if (!RECORD) return undefined
    const fit = () => document.documentElement.style.setProperty('--mfa-scale', String(window.innerHeight / 852))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const go = (s, back) => { setDir(back ? 'back' : 'fwd'); setScreen(s) }
  const flash = (text) => { setToast(text); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(''), 1600) }

  // Record mode leaves the video links out, so footage still matches the videos.
  const openVideo = RECORD ? undefined : () => setVideoOpen(true)

  const passScreen = {
    login: <Login onLogin={() => go(RETURNING ? 'signin-choose' : 'sync')} onVideo={openVideo} />,
    'signin-choose': <SigninChoose onBack={() => go('login', true)} onEmail={() => go('signin-email')} onAuth={() => go('signin-auth')} />,
    'signin-email': <SigninCode resend clipboard="" onVideo={openVideo} onBack={() => go('signin-choose', true)} onVerified={() => go('welcome')}
      text={<>We have sent a code to<br />{MASKED_EMAIL}.<br />Please input the code you received.</>} />,
    'signin-auth': <SigninCode clipboard={clipboard} onVideo={openVideo} onBack={() => go('signin-choose', true)} onVerified={() => go('welcome')}
      text={<>Open your authenticator app and<br />enter the code it shows for PASS.</>} />,
    welcome: <Sync text={null} onContinue={() => {}} />,
    sync: <Sync onContinue={() => go('verify')} />,
    verify: <Verify state={state} onBack={() => go('login', true)} onEmail={() => go('email')} onAuth={() => go('auth-intro')} onDone={() => go('login', true)} />,
    email: <EmailEnter onBack={() => go('verify', true)} onNext={email => { setState(s => ({ ...s, email })); go('email-code') }} />,
    'email-code': <CodeEntry title="Set up your email" heading="Enter your code" clipboard=""
      text={`We have sent a code to ${state.email}. Please input the code you received.`}
      onBack={() => go('email', true)} onVerified={() => { setState(s => ({ ...s, emailOk: true })); go('verify', true) }} />,
    'auth-intro': <AuthIntro copied={copiedKey} onBack={() => go('verify', true)} onNext={() => go('auth-code')}
      onCopy={() => { setClipboard(SETUP_KEY); setCopiedKey(true); flash('Set-up key copied') }} />,
    'auth-code': <CodeEntry title="Set up authenticator app" heading="Enter the 6-digit code" clipboard={clipboard}
      text="Open your authenticator app and enter the code it shows for PASS."
      onBack={() => go('auth-intro', true)} onVerified={() => { setState(s => ({ ...s, authOk: true })); go('verify', true) }} />,
  }[screen]

  return (
    <div className={RECORD ? 'mfa-record' : undefined}>
      <PhoneFrame>
        <div className={`mfa-app-layer mfa-app-layer--${app}`} key={app}>
          {app === 'pass' && (
            <div key={screen} className={`mfa-page ${dir === 'back' ? 'mfa-page--back' : 'mfa-page--fwd'}`}>
              {passScreen}
              {app === 'pass' && screen !== 'login' && <Toast text={toast} />}
            </div>
          )}
          {app === 'home' && <HomeScreen onOpen={a => setApp(a)} />}
          {app === 'mail' && <MailApp />}
          {app === 'auth' && (
            <Authenticator clipboard={clipboard} account={account} toast={toast}
              onAdd={a => { setAccount(a); flash('Account added') }}
              onCopyCode={code => { setClipboard(code.replace(/\s/g, '')); flash('Code copied') }} />
          )}
        </div>
        {app !== 'home' && <HomeBar light={app === 'pass' && screen === 'login'} onHome={() => setApp('home')} />}
        {videoOpen && <VideoGuide onClose={() => setVideoOpen(false)} />}
      </PhoneFrame>
    </div>
  )
}
