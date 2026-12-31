import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
// 1. Import typed API client, local preview math, and bilingual field dictionaries
import { request, ApiError, estimate, numeric, loanFields, profileFields, optionFields, enumLabels, labels, type Data, type Field, type Lang } from './loan'
import AnalysisPage from './pages/AnalysisPage'
import ToolsPage from './pages/ToolsPage'
import MarketPage from './pages/MarketPage'
import ScenariosPage from './pages/ScenariosPage'
import AdvisorPage from './pages/AdvisorPage'
import AuthPage from './pages/AuthPage'
import AdminPage from './pages/AdminPage'
import ProfilePage from './pages/ProfilePage'

const LazyResult = lazy(() => import('./components/Result'))

// 2. Inline geometric SVG icon library (consistent stroke weight across sidebar and cards)
const icons: Record<string, ReactNode> = {
  lens: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4M7 12l2.5-3 2 2 2.5-3"/></>,
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1m6 0h1m-8 4h1m6 0h1"/></>,
  market: <><path d="m3 9 9-5 9 5v2H3zm2 2v7m5-7v7m4-7v7m5-7v7M3 20h18"/></>,
  bookmark: <path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4z"/>,
  spark: <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z"/>,
  shield: <><path d="M12 22s7-3.5 7-10V6l-7-3-7 3v6c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  user: <><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  wallet: <><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 8V6l14-3v3m4 5h-6v4h6m-4-2h.1"/></>,
  chart: <path d="M3 3v17h18M7 15l4-5 4 2 5-6"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  download: <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  cross: <path d="m6 6 12 12M18 6 6 18"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></>,
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"/>,
}
function Icon({ name, size = 20 }: {name: string; size?: number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{icons[name] || icons.chart}</svg>
}
// 3. Reusable Tailwind surface tokens matching the LoanLens warm botanical design system (light & dark)
const panel = 'rounded-[28px] border border-line bg-surface shadow-[0_8px_24px_var(--ll-card-shadow)] transition-colors duration-200'
const input = 'min-h-11 w-full rounded-xl border border-[var(--ll-line-input)] bg-surface-alt px-3 text-sm text-ink transition-colors hover:border-[var(--ll-line-hover)] focus:border-accent focus:bg-surface'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3.5 text-sm font-extrabold text-ink transition duration-200 hover:border-[var(--ll-line-btn-hover)] hover:bg-mint-hover motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0 disabled:opacity-60'
const dangerOutline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-danger-border bg-surface px-3.5 text-sm font-extrabold text-danger-text transition duration-200 hover:bg-danger-bg motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0 disabled:opacity-60'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-pine px-4 text-sm font-extrabold text-white shadow-[0_3px_0_var(--ll-pine-shadow)] transition duration-200 hover:bg-pine-hover motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0.5 disabled:opacity-60'
const dangerButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-800 px-4 text-sm font-extrabold text-white shadow-[0_3px_0_#5c1212] transition duration-200 hover:bg-red-900 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0.5 disabled:opacity-60'
// 4. Sidebar workspace routes and calculator tool metadata
const nav = [
  ['analyze', 'dashboard', 'Loan analysis', 'تحليل القروض'],
  ['tools', 'calculator', 'Calculator tools', 'أدوات الحساب'],
  ['market', 'market', 'Market & catalog', 'السوق والكتالوج'],
  ['scenarios', 'bookmark', 'Saved scenarios', 'السيناريوهات المحفوظة'],
  ['advisor', 'spark', 'AI advisor', 'المستشار الذكي'],
] as const
const tools = [
  ['calculate', 'calculator', 'Installment calculator', 'حاسبة القسط', 'Monthly payments and amortization.', 'الأقساط الشهرية وجدول السداد.'],
  ['affordability', 'wallet', 'Affordability', 'القدرة على السداد', 'Compare obligations against monthly income.', 'قارن الالتزامات بالدخل الشهري.'],
  ['stress-test', 'shield', 'Stress testing', 'اختبارات الضغط', 'See how your loan holds up in a crisis.', 'تعرّف على تأثير الأزمات على السداد.'],
  ['monte-carlo', 'chart', 'Monte Carlo simulation', 'محاكاة مونت كارلو', 'Explore default probability over time.', 'استكشف احتمال التعثر بمرور الوقت.'],
  ['borrowing-capacity', 'market', 'Borrowing capacity', 'القدرة الاقتراضية', 'Compare the legal maximum and a safer limit.', 'قارن الحد القانوني بالحد الآمن.'],
  ['rate-sensitivity', 'chart', 'Rate sensitivity', 'حساسية الفائدة', 'See the impact of changes in interest rates.', 'تعرّف على أثر تغيّر أسعار الفائدة.'],
  ['debt-consolidation', 'dashboard', 'Debt consolidation', 'دمج المديونيات', 'Compare existing debts with a single offer.', 'قارن ديونك الحالية بعرض موحّد.'],
  ['compare', 'dashboard', 'Compare scenarios', 'مقارنة سيناريوهين', 'Compare two loan offers side by side.', 'قارن بين عرضين للقروض.'],
] as const
const routeNames = ['analyze', 'tools', 'market', 'scenarios', 'advisor', 'login', 'register', 'forgot-password', 'reset-password', 'profile', 'admin']
const currentPage = () => {
  const path = location.pathname.split('/')[1]
  return routeNames.includes(path) ? path : new URLSearchParams(location.search).has('token') ? 'reset-password' : 'analyze'
}
const localResult = (loan: Data, profile: Data) => {
  const e = estimate(loan, profile)
  return { amortizationSchedule: e.schedule, affordability: e.affordability, riskEvaluation: e.risk }
}
const draftLoan = Object.fromEntries(loanFields.map(f => [f.key, f.initial]))
const draftProfile = Object.fromEntries(profileFields.map(f => [f.key, f.initial]))
const loanPresets = [
  { id: 'car', en: 'Car loan', ar: 'قرض سيارة', loan: { principal: 450000, tenorMonths: 60, annualInterestRatePercentage: 22 } },
  { id: 'home', en: 'Home setup', ar: 'تجهيز شقة', loan: { principal: 200000, tenorMonths: 36, annualInterestRatePercentage: 19.5 } },
  { id: 'cash', en: 'Personal cash', ar: 'قرض شخصي', loan: { principal: 100000, tenorMonths: 24, annualInterestRatePercentage: 21 } },
  { id: 'edu', en: 'Education', ar: 'تعليم ودراسة', loan: { principal: 75000, tenorMonths: 18, annualInterestRatePercentage: 18 } },
] as const
const initialDebt = { debtName: '', remainingPrincipal: '', monthlyInstallment: '', remainingMonths: '', earlySettlementFeePercentage: '' }
const localTools = ['calculate', 'affordability', 'borrowing-capacity', 'rate-sensitivity']

// 5. Editorial animated hero illustration drawn with crisp inline SVG vectors
function PlanningIllustration() {
  return <svg aria-hidden="true" viewBox="0 0 420 260" className="pointer-events-none hidden h-full max-h-65 w-full min-w-0 overflow-visible motion-safe:animate-arrive md:block">
    <defs>
      <linearGradient id="planning-chart" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#a7dec0" className="dark:[stop-color:#2c7d5c]"/><stop offset="1" stopColor="#edf8ef" className="dark:[stop-color:#13241d]"/></linearGradient>
      <pattern id="planning-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#7cac88" className="dark:fill-[#3e7559]"/></pattern>
    </defs>
    <ellipse cx="219" cy="134" rx="155" ry="104" fill="#d0ead2" className="dark:fill-[#162d23]" transform="rotate(-12 219 134)"/>
    <ellipse cx="220" cy="132" rx="183" ry="110" fill="none" stroke="#8ebc99" className="dark:stroke-[#2f5b46]" strokeWidth="1.4" strokeDasharray="4 7" transform="rotate(-12 220 132)"/>
    <rect x="303" y="53" width="78" height="63" fill="url(#planning-dots)" opacity=".7"/>
    <g transform="rotate(-9 207 138)">
      <rect x="111" y="59" width="204" height="155" rx="22" fill="#85aa90" className="dark:fill-[#070f0c]" opacity=".33"/>
      <rect x="105" y="49" width="204" height="155" rx="22" fill="#fffefa" stroke="#95b49c" className="dark:fill-[#15221c] dark:stroke-[#2f5443]" strokeWidth="1.5"/>
      <rect x="122" y="66" width="32" height="32" rx="10" fill="#ddf2df" className="dark:fill-[#1d3b2d]"/>
      <path d="M130 77h16v12h-16z M132 77v-2h10v2 M142 82h4" fill="none" stroke="#1b5e46" className="dark:stroke-[#7ce6b3]" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="165" y="70" width="64" height="6" rx="3" fill="#275b47" className="dark:fill-[#7ce6b3]"/>
      <rect x="165" y="83" width="39" height="5" rx="2.5" fill="#b5c9ba" className="dark:fill-[#385447]"/>
      <path d="M124 118h164m-164 29h164m-164 29h164" stroke="#dce8df" className="dark:stroke-[#263c32]" strokeDasharray="3 4"/>
      <path d="M125 166c17 0 27-24 46-24 14 0 21 9 35 5 16-4 20-25 37-29 11-3 20 6 39-12v72H125Z" fill="url(#planning-chart)"/>
      <path d="M125 166c17 0 27-24 46-24 14 0 21 9 35 5 16-4 20-25 37-29 11-3 20 6 39-12" fill="none" stroke="#2b7859" strokeWidth="3" strokeLinecap="round" pathLength="1" strokeDasharray="1" className="motion-safe:animate-draw dark:stroke-[#6ce0a9]"/>
      <circle cx="282" cy="106" r="4.5" fill="#2b7859" stroke="white" className="dark:fill-[#6ce0a9] dark:stroke-[#15221c]" strokeWidth="2"/>
    </g>
    <g className="motion-safe:animate-float-slow">
      <circle cx="314" cy="63" r="39" fill="#b78d4b" opacity=".22" transform="translate(3 5)"/>
      <circle cx="314" cy="63" r="38" fill="#ffd982" stroke="#be893b" strokeWidth="1.6"/>
      <circle cx="314" cy="63" r="30" fill="#ffe7a8" stroke="#c99549" strokeWidth="1.5" strokeDasharray="2 3"/>
      <path d="M302 59h.01m24 0h.01" stroke="#785019" strokeWidth="4" strokeLinecap="round"/>
      <path d="M307 67q7 9 14 0" fill="none" stroke="#785019" strokeWidth="2.3" strokeLinecap="round"/>
    </g>
    <g className="motion-safe:animate-float-slow [animation-delay:1.4s]">
      <g transform="rotate(8 96 178)">
        <rect x="61" y="154" width="73" height="48" rx="14" fill="#14513e" stroke="#fffefa" className="dark:fill-[#1d664c] dark:stroke-[#2e5d4a]" strokeWidth="2"/>
        <path d="m74 180 6 6 13-16" fill="none" stroke="#d8f6d9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M101 174h18m-18 9h12" stroke="#a2cfb3" strokeWidth="2.6" strokeLinecap="round"/>
      </g>
    </g>
    <path d="M72 91v16m-8-8h16m278 57v18m-9-9h18M163 27v11m-5.5-5.5h11" stroke="#4a8b67" className="dark:stroke-[#5ec492]" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="347" cy="194" r="4" fill="#ebba62"/><circle cx="93" cy="117" r="3" fill="#ebba62"/>
  </svg>
}

// 6. Dynamic form field renderer supporting inline RFC 7807 validation error mapping
function Fields({ fields, values, set, lang, prefix = '', errors = {} }: { fields: Field[]; values: Data; set: (v: Data) => void; lang: Lang; prefix?: string; errors?: Record<string, string[]> }) {
  return <div className="grid grid-cols-1 gap-x-4 gap-y-4 min-[480px]:grid-cols-2">
    {fields.map(f => {
      const value = values[f.key] ?? ''
      const errorKey = Object.keys(errors).find(k => k.toLowerCase() === `${prefix}${f.key}`.toLowerCase() || k.toLowerCase() === f.key.toLowerCase())
      const err = errorKey ? errors[errorKey]?.join(' ') : ''
      const update = (v: string | boolean) => set({ ...values, [f.key]: v })
      return <label key={f.key} className={`block min-w-0 text-sm font-bold ${f.type === 'checkbox' ? 'flex min-h-11 items-center gap-2 self-end' : ''}`}>
        {f.type !== 'checkbox' && <span className="mb-1.5 block">{f.label[lang === 'ar' ? 1 : 0]}</span>}
        {f.options ? <select required={f.required} className={input} value={value} onChange={e => update(e.target.value)} aria-invalid={!!err} aria-description={err}>{f.options.map(o => <option key={o} value={o}>{enumLabels[o]?.[lang === 'ar' ? 1 : 0] || o}</option>)}</select> :
          f.type === 'checkbox' ? <><input type="checkbox" className="size-5 accent-pine" checked={value === true} onChange={e => update(e.target.checked)} aria-invalid={!!err} aria-description={err}/>{f.label[lang === 'ar' ? 1 : 0]}</> :
          <span className="relative block"><input className={`${input} ${f.unit ? 'pe-15' : ''}`} value={value} required={f.required} type={f.type || 'number'} min={f.min} max={f.max} step={f.step ?? (f.type ? undefined : 'any')} minLength={f.minLength} onChange={e => update(e.target.value)} aria-invalid={!!err} aria-description={err}/>{f.unit && <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm font-semibold text-muted">{f.unit === 'EGP' && lang === 'ar' ? 'ج.م' : f.unit === 'mo' && lang === 'ar' ? 'شهر' : f.unit}</span>}</span>}
        {err && <span className="mt-1 block text-sm text-danger-text">{err}</span>}
      </label>
    })}
  </div>
}

function BoxTitle({ icon, title, sub, extra }: {icon: string; title: string; sub: string; extra?: ReactNode}) {
  return <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint-soft text-accent"><Icon name={icon}/></span><div><h2 className="text-[17px] font-extrabold leading-tight">{title}</h2><p className="mt-1 text-sm font-semibold text-muted">{sub}</p></div></div>{extra}</div>
}
// 7. Searchable and paginated data table for amortization schedules and bank rates
function DetailTable({ items, lang }: {items: Data[]; lang: Lang}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const columns = [...new Set(items.flatMap(item => Object.keys(item)))].filter(k => items.some(item => item[k] == null || typeof item[k] !== 'object'))
  const filtered = items.filter(item => !query || Object.values(item).some(v => String(v).toLowerCase().includes(query.toLowerCase())))
  const index = Math.min(page, Math.max(0, Math.ceil(filtered.length / 8) - 1))
  return <div className="min-w-0">
    {items.length > 8 && <input type="search" aria-label={lang === 'ar' ? 'بحث في الجدول' : 'Search table'} placeholder={lang === 'ar' ? 'بحث في الجدول' : 'Search table…'} value={query} onChange={e => { setQuery(e.target.value); setPage(0) }} className={`${input} mb-3 max-w-64`}/>}
    {!filtered.length ? <p className="text-sm text-muted">{lang === 'ar' ? 'لا نتائج.' : 'No results.'}</p> : <div className="overflow-x-auto rounded-xl border border-line" tabIndex={0}><table className="w-full text-start text-sm"><thead className="bg-canvas"><tr>{columns.map(k => <th key={k} className="min-w-25 px-3 py-3 text-start">{label(k, lang)}</th>)}</tr></thead><tbody>{filtered.slice(index * 8, index * 8 + 8).map((item, i) => <tr key={i} className="border-t border-line">{columns.map(k => <td className="px-3 py-3" key={k}>{item[k] != null && typeof item[k] === 'object' ? '—' : format(item[k], k, lang)}</td>)}</tr>)}</tbody></table></div>}
    {filtered.length > 8 && <div className="mt-3 flex items-center justify-between gap-2"><button className={button} disabled={!index} onClick={() => setPage(index - 1)}>{lang === 'ar' ? 'السابق' : 'Previous'}</button><span className="text-sm text-muted">{index + 1} / {Math.ceil(filtered.length / 8)}</span><button className={button} disabled={(index + 1) * 8 >= filtered.length} onClick={() => setPage(index + 1)}>{lang === 'ar' ? 'التالي' : 'Next'}</button></div>}
  </div>
}
const label = (key: string, lang: Lang) => labels[key]?.[lang === 'ar' ? 1 : 0] || key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, s => s.toUpperCase())
const fmt = (n: number, lang: Lang, digits = 1) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', { maximumFractionDigits: digits }).format(n)
function format(value: unknown, key: string, lang: Lang): string {
  if (value == null) return '—'
  if (typeof value === 'boolean') return value ? (lang === 'ar' ? 'نعم' : 'Yes') : (lang === 'ar' ? 'لا' : 'No')
  if (typeof value === 'number') return `${fmt(value, lang, 2)}${/percentage|apr$|dti$/.test(key.toLowerCase()) ? '%' : ''}`
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(new Date(value).getTime())) return new Date(value).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-EG')
  return enumLabels[String(value)]?.[lang === 'ar' ? 1 : 0] || String(value)
}
function Histogram({ values, lang }: {values: [string, number][]; lang: Lang}) {
  const max = Math.max(1, ...values.map(([, v]) => Math.abs(v)))
  return <div className="space-y-2" role="group" aria-label={lang === 'ar' ? 'مخطط النتائج' : 'Results chart'}>{values.map(([k, v]) => <div className="grid grid-cols-[minmax(48px,1fr)_3fr_minmax(45px,auto)] items-center gap-3 text-sm" key={k}><span className="break-words">{k}</span><div className="h-2 rounded-full bg-mint"><div className="h-full origin-left rounded-full bg-pine transition-[width] duration-500 motion-safe:animate-grow rtl:origin-right" style={{width: `${Math.abs(v) / max * 100}%`}}/></div><strong>{fmt(v, lang, 2)}</strong></div>)}</div>
}
// 8. Recursive smart result renderer for all backend report objects and histograms
function ResultLegacy({ data, lang }: {data: unknown; lang: Lang}) {
  if (data == null) return <p className="text-sm text-muted">—</p>
  if (Array.isArray(data)) {
    if (!data.length) return <p className="text-sm text-muted">{lang === 'ar' ? 'لا توجد نتائج.' : 'No results available.'}</p>
    if (data.every(v => typeof v !== 'object')) return <ul className="list-disc space-y-2 ps-5 text-sm">{data.map((v, i) => <li key={i}>{format(v, '', lang)}</li>)}</ul>
    if (data.every(v => v && Object.values(v).every(entry => entry === null || typeof entry !== 'object'))) return <DetailTable items={data} lang={lang}/>
    return <div className="space-y-3">{data.map((item, i) => <div key={i} className="rounded-xl border border-line p-3"><ResultLegacy data={item} lang={lang}/></div>)}</div>
  }
  if (typeof data !== 'object') return <p className="text-sm">{format(data, '', lang)}</p>
  const entries = Object.entries(data).filter(([key]) => !/^(token|password|newPassword|disclaimer|modelUsed|generatedAtUtc)$/i.test(key))
  const basic = entries.filter(([, v]) => v === null || typeof v !== 'object')
  const complex = entries.filter(([, v]) => v !== null && typeof v === 'object')
  const d = data as Data
  const balances = Array.isArray(d.items) && d.items[0]?.endingBalance != null ? (d.items as Data[]) : []
  return <div className="min-w-0 space-y-4">
    {basic.length > 0 && <dl className="grid gap-2.5 sm:grid-cols-2">{basic.map(([k, v]) => <div key={k} className={`rounded-xl border border-transparent bg-canvas p-3 transition duration-200 hover:border-mint-border/70 hover:bg-surface-soft ${typeof v === 'string' && v.length > 55 ? 'sm:col-span-2' : ''}`}><dt className="text-sm font-semibold text-muted">{label(k, lang)}</dt><dd className="mt-1 break-words text-sm font-extrabold">{format(v, k, lang)}</dd></div>)}</dl>}
    {balances.length > 0 && <div className="space-y-3"><Histogram lang={lang} values={[[label('totalPrincipal', lang), Number(d.totalPrincipal)], [label('totalInterest', lang), Number(d.totalInterest)]]}/><svg role="img" aria-label={lang === 'ar' ? 'تناقص الرصيد' : 'Declining loan balance'} viewBox="0 0 300 80" preserveAspectRatio="none" className="h-24 w-full rounded-xl bg-canvas p-2"><path d={`M0 5 ${balances.map((row, i) => `L${(i + 1) / balances.length * 300} ${5 + (1 - Math.max(0, Number(row.endingBalance)) / Math.max(1, Number(d.totalPrincipal))) * 68}`).join(' ')} V80 H0Z`} fill="var(--ll-mint)"/><polyline points={`0,5 ${balances.map((row, i) => `${(i + 1) / balances.length * 300},${5 + (1 - Math.max(0, Number(row.endingBalance)) / Math.max(1, Number(d.totalPrincipal))) * 68}`).join(' ')}`} fill="none" stroke="var(--ll-accent)" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg></div>}
    {d.legalMaxPrincipal != null && <Histogram lang={lang} values={[[label('legalMaxPrincipal', lang), d.legalMaxPrincipal], [label('safeRecommendedPrincipal', lang), d.safeRecommendedPrincipal]]}/>}
    {Array.isArray(d.scenarios) && d.scenarios[0]?.shiftLabel != null && <div className="space-y-4"><Histogram lang={lang} values={d.scenarios.map((v: Data) => [String(v.shiftLabel), Number(v.monthlyInstallment)])}/><Histogram lang={lang} values={d.scenarios.map((v: Data) => [String(v.shiftLabel), Number(v.totalInterestPaid)])}/></div>}
    {complex.map(([k, v]) => <section className="min-w-0" key={k}><h3 className="mb-2 text-sm font-extrabold">{label(k, lang)}</h3>{/(Distribution|Breakdown)$/.test(k) && !Array.isArray(v) ? <Histogram lang={lang} values={Object.entries(v as Data).map(([key, val]) => [format(key, '', lang), Number(val)])}/> : <ResultLegacy data={v} lang={lang}/>}</section>)}
  </div>
}

// Report tables and charts are loaded only when a result is actually rendered.
const Result = LazyResult

// 9. Accessible native <dialog> confirmation modal for destructive Admin actions
function Confirm({ title, text, dismiss, action, lang }: {title: string; text: string; dismiss: () => void; action: () => void; lang: Lang}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close(); prev?.focus() }
  }, [])
  return <dialog ref={ref} onCancel={dismiss} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-6 text-ink shadow-[0_20px_50px_var(--ll-card-shadow-hover)] backdrop:bg-[#050b08]/65 backdrop:backdrop-blur-[2px] motion-safe:animate-pop-in"><h2 className="text-xl font-extrabold">{title}</h2><p className="mt-2 text-sm text-muted">{text}</p><div className="mt-5 flex flex-wrap justify-end gap-2"><button autoFocus className={button} onClick={dismiss}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</button><button className={dangerButton} onClick={action}>{lang === 'ar' ? 'تأكيد الحذف' : 'Confirm deletion'}</button></div></dialog>
}

// Resize & center-crop uploaded avatar to a crisp 256x256 JPEG data URL (~15-25 KB)
function resizeAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image file.'))
      img.onload = () => {
        const size = 256
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) { reject(new Error('Canvas unavailable.')); return }
        const minSide = Math.min(img.width, img.height)
        const sx = (img.width - minSide) / 2
        const sy = (img.height - minSide) / 2
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

// 10. Main LoanLens application orchestrating routing, auth, calculations, and API state
export default function App() {
  const [lang, setLang] = useState<Lang>(new URLSearchParams(location.search).get('lang') === 'ar' ? 'ar' : 'en')
  const tr = (en: string, ar: string) => lang === 'ar' ? ar : en
  const [page, setPage] = useState(currentPage)
  const [menu, setMenu] = useState(false)
  const [loan, setLoan] = useState<Data>(draftLoan)
  const [profile, setProfile] = useState<Data>(draftProfile)
  const [options, setOptions] = useState<Data>({ iterations: 5000 })
  const [analysisTab, setAnalysisTab] = useState('loan')
  const [reportTab, setReportTab] = useState('overview')
  const [report, setReport] = useState<Data | null>(null)
  const [isSample, setIsSample] = useState(false)
  const [submitted, setSubmitted] = useState<Data | null>(null)
  const [session, setSession] = useState<Data | null>(() => { try { return JSON.parse(sessionStorage.getItem('loanlens.session') || 'null') } catch { return null } })
  const activeSession = session && Date.parse(session.expiresAt) > Date.now() ? session : null
  const [me, setMe] = useState<Data | null>(null)
  const [profileForm, setProfileForm] = useState<Data>({})
  const [avatarDraft, setAvatarDraft] = useState<string | null | undefined>(undefined)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [notice, setNotice] = useState<{text: string; error: boolean} | null>(null)
  const [busy, setBusy] = useState('')
  const [analysisExtras, setAnalysisExtras] = useState<Data>({includeAiNarrative: false})
  const [tool, setTool] = useState('')
  const [toolResult, setToolResult] = useState<Data | null>(null)
  const [toolLocal, setToolLocal] = useState(false)
  const [target, setTarget] = useState<Data>({targetInterestRatePercentage: '', targetTenorMonths: '', annualInterestRatePercentage: '', tenorMonths: '', adminFeePercentage: '', calculationMethod: 'Reducing'})
  const [debts, setDebts] = useState<Data[]>([])
  const [loanB, setLoanB] = useState<Data>({...draftLoan})
  const [profileB, setProfileB] = useState<Data>(draftProfile)
  const [marketTab, setMarketTab] = useState('rates')
  const [marketData, setMarketData] = useState<Data | null>(null)
  const [marketFilters, setMarketFilters] = useState<Data>({})
  const [saved, setSaved] = useState<Data[]>([])
  const [savedCount, setSavedCount] = useState(20)
  const [chosen, setChosen] = useState<string[]>([])
  const [savedDetail, setSavedDetail] = useState<Data | null>(null)
  const [savedAi, setSavedAi] = useState<Data | null>(null)
  const [includePdfAi, setIncludePdfAi] = useState(false)
  const [question, setQuestion] = useState('')
  const [auth, setAuth] = useState<Data>(() => Object.fromEntries(new URLSearchParams(location.search).entries()))
  const [registerStep, setRegisterStep] = useState(false)
  const [registerProfile, setRegisterProfile] = useState<Data>({})
  const [ai, setAi] = useState<Data | null>(null)
  const [lastAiRequest, setLastAiRequest] = useState<{analysisRequest: Data; customQuestion?: string; lang: Lang} | null>(null)
  const [adminTab, setAdminTab] = useState('dashboard')
  const [adminData, setAdminData] = useState<Data | Data[] | null>(null)
  const [adminFilters, setAdminFilters] = useState<Data>({})
  const [adminUser, setAdminUser] = useState<Data | null>(null)
  const [editUser, setEditUser] = useState<Data>({})
  const [confirm, setConfirm] = useState<{url: string; name: string} | null>(null)
  const apiUrl = ''
  const [theme, setTheme] = useState<'light' | 'dark'>(() => document.documentElement.classList.contains('dark') ? 'dark' : 'light')

  function go(next: string, replace = false) {
    history[replace ? 'replaceState' : 'pushState']({}, '', next === 'analyze' ? '/' : `/${next}`)
    setPage(next); setMenu(false); setErrors({}); setNotice(null); window.scrollTo(0, 0)
  }
  useEffect(() => { const onPop = () => { setPage(currentPage()); setNotice(null); setErrors({}) }; window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop) }, [])
  // 11. Sync HTML lang, RTL/LTR direction, and browser title when user toggles Arabic/English
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = 'LoanLens — ' + (lang === 'ar' ? 'مساحة تحليل القروض' : 'Loan Intelligence') }, [lang])
  useEffect(() => {
    const isDark = theme === 'dark'
    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.style.colorScheme = theme
    try { localStorage.setItem('loanlens.theme', theme) } catch {}
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', isDark ? '#0b120f' : '#195441')
  }, [theme])

  function signOut() { sessionStorage.removeItem('loanlens.session'); setSession(null); setMe(null); setSaved([]); setSavedDetail(null); setChosen([]); setAdminData(null); setAdminUser(null); setEditUser({}) }
  function fail(error: unknown) {
    if (error instanceof ApiError) {
      if (error.status === 401) { if (activeSession) signOut(); if (!['login', 'register'].includes(page)) go('login') }
      setErrors(error.errors)
      const text: Record<number, string> = {
        0: tr('The LoanLens server is currently unavailable. Please try again in a moment.', 'تعذّر الاتصال بخادم LoanLens حالياً. يرجى المحاولة بعد قليل.'),
        401: tr('Sign in with valid credentials to continue.', 'سجّل الدخول ببيانات صالحة للمتابعة.'),
        403: tr('You do not have permission to perform this action.', 'ليس لديك الصلاحية لتنفيذ هذا الإجراء.'),
        404: tr('The requested item could not be found.', 'لم يتم العثور على العنصر المطلوب.'),
        429: tr('Too many requests. Wait a minute and try again.', 'طلبات كثيرة جداً. انتظر دقيقة ثم أعد المحاولة.'),
      }
      setNotice({text: text[error.status] || error.message, error: true})
    } else setNotice({text: error instanceof Error ? error.message : tr('Something went wrong.', 'حدث خطأ.'), error: true})
  }
  const api = (url: string, body?: Data, method?: string, file?: boolean) => request(apiUrl, lang, activeSession?.token, url, body, method, file)
  async function run<T>(id: string, work: () => Promise<T>) {
    setBusy(id); setErrors({}); setNotice(null)
    try { await work() } catch (err) { fail(err) } finally { setBusy('') }
  }
  function body(l = loan, p = profile) {
    const { iterations, ...advanced } = numeric(options)
    return { profile: numeric(p), loan: numeric(l), language: lang, ...analysisExtras, monteCarloIterations: iterations ?? 5000, monteCarloOptions: { iterations: iterations ?? 5000, ...advanced } }
  }
  const noIncome = (p: Data) => Number(p.monthlyIncome || 0) + Number(p.secondaryIncome || 0) <= 0
  function validateProfile(p: Data, prefix = 'profile.') {
    const requiredKeys = ['monthlyIncome', 'fixedMonthlyExpenses', 'currentMonthlyInstallments', 'savings', 'dependentsCount', 'age']
    const missing = requiredKeys.filter(k => p[k] === '' || p[k] === null || p[k] === undefined)
    if (missing.length > 0) {
      const msg = tr('Please enter your financial details first so the analysis is based on your real situation.', 'من فضلك أدخل بياناتك المالية أولاً علشان التحليل يكون مبني على وضعك الحقيقي.')
      setErrors(Object.fromEntries(missing.map(k => [`${prefix}${k}`, [tr('Required', 'مطلوب')]])))
      setNotice({ text: msg, error: true })
      return false
    }
    if (!noIncome(p)) return true
    const message = tr('Combined income must be greater than zero.', 'يجب أن يكون إجمالي الدخل أكبر من صفر.')
    setErrors({[`${prefix}monthlyIncome`]: [message]})
    setNotice({text: message, error: true})
    return false
  }
  function analyze(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validateProfile(profile)) { setAnalysisTab('profile'); return }
    const payload = body()
    void run('analysis', async () => {
      try { setReport(await api('/api/loans/full-analysis', payload)); setIsSample(false); setSubmitted(payload) }
      catch (error) {
        if (error instanceof ApiError && error.status === 0) { setReport(localResult(loan, profile)); setIsSample(true); setSubmitted(null); return }
        if (error instanceof ApiError && Object.keys(error.errors).some(k => k.toLowerCase().startsWith('profile.'))) setAnalysisTab('profile')
        throw error
      }
    })
  }
  function loadProfile(autofill = false) {
    void run('profile', async () => {
      const data = await api('/api/auth/me')
      setMe(data)
      setProfileForm({
        fullName: data.fullName ?? '',
        ...Object.fromEntries(profileFields.map(f => [f.key, data[f.key] ?? (f.type === 'checkbox' ? false : '')]))
      })
      setAvatarDraft(undefined)
      const savedEntries = Object.fromEntries(
        profileFields
          .filter(f => data[f.key] != null || data.profile?.[f.key] != null)
          .map(f => [f.key, data[f.key] ?? data.profile[f.key]])
      )
      if (Object.keys(savedEntries).length > 0) {
        setProfile(previous => {
          if (autofill) return { ...previous, ...savedEntries }
          const next = { ...previous }
          for (const [k, v] of Object.entries(savedEntries)) {
            if (next[k] === '' || next[k] == null || next[k] === false) next[k] = v
          }
          return next
        })
      }
    })
  }
  function loadMarket(tab = marketTab) { void run('market', async () => setMarketData(await api(tab === 'rates' ? '/api/market-rates' : '/api/loans/catalog'))) }
  async function fetchSaved(count = savedCount) { setSaved(await api(`/api/loans/scenarios?count=${count}`)) }
  async function fetchAdmin(tab = adminTab, filters = adminFilters) {
    if (tab === 'market') { setAdminData(null); return }
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined).map(([k, v]) => [k, String(v)]))
    setAdminData(await api(`/api/admin/${tab}${tab === 'users' ? `?${params}` : tab === 'scenarios' ? `?count=${filters.count || 50}` : ''}`))
  }
  useEffect(() => {
    if (page === 'market') { setMarketData(null); loadMarket() }
    if (page === 'scenarios' && activeSession) void run('saved', fetchSaved)
    if (activeSession && (page === 'profile' || !me)) loadProfile()
    if (page === 'admin' && activeSession?.role === 'Admin') void run('admin', fetchAdmin)
    if (page === 'advisor' && lastAiRequest && lastAiRequest.lang !== lang) {
      const updated = { ...lastAiRequest, analysisRequest: { ...lastAiRequest.analysisRequest, language: lang }, lang }
      setLastAiRequest(updated)
      void run('ai', async () => { setAi(await api('/api/loans/ai-advice', { analysisRequest: updated.analysisRequest, customQuestion: updated.customQuestion })) })
    }
    // Reload server-owned views when locale, connection or account changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, lang, apiUrl, activeSession?.token])

  function download(url: string, name: string, payload?: Data) {
    if (busy) return
    void run(name, async () => {
      const blob = await api(url, payload, undefined, true) as Blob
      const src = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = src; a.download = name; a.click()
      setTimeout(() => URL.revokeObjectURL(src), 1000)
    })
  }
  // 13. Persist scenario to PostgreSQL via POST /api/loans/save-scenario
  // Sends LoanAnalysisRequestDto (submitted ?? body()) — NOT the report response object.
  const save = () => {
    if (!activeSession) { go('login'); setNotice({text: tr('Sign in to save a scenario.', 'سجّل دخولك لحفظ السيناريو.'), error: false}); return }
    if (!validateProfile(profile)) { setAnalysisTab('profile'); return }
    const payload = submitted ? {...submitted, language: lang} : body()
    void run('save', async () => {
      const result = await api('/api/loans/save-scenario', payload)
      setNotice({text: result.message || tr('Scenario saved.', 'تم حفظ السيناريو.'), error: false})
    })
  }
  function runTool(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!['calculate', 'rate-sensitivity'].includes(tool) && !validateProfile(profile)) return
    if (tool === 'compare' && !validateProfile(profileB, 'scenarioB.profile.')) return
    if (tool === 'debt-consolidation' && debts.length === 0) { setNotice({text: tr('Add at least one debt.', 'أضف ديناً واحداً على الأقل.'), error: true}); return }
    let payload: Data = {profile: numeric(profile), loan: numeric(loan), language: lang}
    if (tool === 'calculate') payload = numeric(loan)
    else if (tool === 'rate-sensitivity') payload = {loan: numeric(loan), language: lang}
    if (tool === 'monte-carlo') payload = {...payload, iterations: Number(options.iterations || 5000), options: numeric(options)}
    if (tool === 'borrowing-capacity') payload = {profile: numeric(profile), targetInterestRatePercentage: Number(target.targetInterestRatePercentage), targetTenorMonths: Number(target.targetTenorMonths), calculationMethod: target.calculationMethod, language: lang}
    if (tool === 'compare') payload = {scenarioA: body(), scenarioB: body(loanB, profileB), scenarioAName: target.scenarioAName, scenarioBName: target.scenarioBName, language: lang}
    void run('tool', async () => {
      try { setToolResult(await api(`/api/loans/${tool}`, payload)); setToolLocal(false) }
      catch (error) {
        if (!(error instanceof ApiError) || error.status !== 0 || !localTools.includes(tool)) throw error
        const e = estimate(loan, profile)
        if (tool === 'calculate') setToolResult(e.schedule)
        if (tool === 'affordability') setToolResult(e.affordability)
        if (tool === 'borrowing-capacity') {
          const income = Number(profile.monthlyIncome) + Number(profile.secondaryIncome || 0)
          const existing = Number(profile.currentMonthlyInstallments)
          const disposable = income - Number(profile.fixedMonthlyExpenses) - existing
          const legal = Math.max(0, income * .5 - existing)
          const safe = Math.max(0, Math.min(disposable, income * .35 - existing))
          const unit = estimate({principal: 1, tenorMonths: target.targetTenorMonths, annualInterestRatePercentage: target.targetInterestRatePercentage, calculationMethod: target.calculationMethod}, profile).schedule.monthlyInstallment
          setToolResult({legalMaxPrincipal: legal / unit, legalMaxMonthlyInstallment: legal, legalMaxDtiPercentage: (legal + existing) / income * 100, remainingDisposableIncomeAtMax: disposable - legal, safeRecommendedPrincipal: safe / unit, safeMonthlyInstallment: safe, safeDtiPercentage: (safe + existing) / income * 100, remainingDisposableIncomeAtSafe: disposable - safe, currentDtiPercentage: existing / income * 100, tenorMonthsUsed: Number(target.targetTenorMonths), annualInterestRatePercentage: Number(target.targetInterestRatePercentage)})
        }
        if (tool === 'rate-sensitivity') setToolResult({baseAnnualRatePercentage: Number(loan.annualInterestRatePercentage), baseMonthlyInstallment: e.schedule.monthlyInstallment, baseTotalInterest: e.schedule.totalInterest, scenarios: [-3,-1,0,1,3].map(shift => { const rate = Math.max(0, Math.min(150, Number(loan.annualInterestRatePercentage) + shift)); const change = rate - Number(loan.annualInterestRatePercentage); const s = estimate({...loan, annualInterestRatePercentage: rate}, profile).schedule; return {shiftLabel: `${change > 0 ? '+' : ''}${change} pp`, shiftPercentagePoints: change, resultingAnnualRatePercentage: rate, monthlyInstallment: s.monthlyInstallment, monthlyInstallmentDelta: s.monthlyInstallment - e.schedule.monthlyInstallment, totalInterestPaid: s.totalInterest, totalInterestDelta: s.totalInterest - e.schedule.totalInterest, totalRepaymentAmount: s.totalPayment} })})
        setToolLocal(true)
      }
    })
  }

  const spinner = <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent"/>
  const loading = (text = tr('Working on your results…', 'نعمل على إعداد نتائجك…')) => <div role="status" className="flex items-center gap-2 rounded-xl bg-mint-soft p-3 text-sm font-bold text-accent motion-safe:animate-arrive">{spinner}{text}</div>
  const blank = (icon: string, title: string, sub: string, action?: ReactNode) => <div className={`${panel} grid justify-items-center gap-3 p-8 text-center`}><span className="grid size-12 place-items-center rounded-xl bg-mint text-accent"><Icon name={icon}/></span><h2 className="text-lg font-extrabold">{title}</h2><p className="max-w-md text-sm text-muted">{sub}</p>{action}</div>
  const tab = (value: string, selected: string, set: (v: string) => void, text: string) => <button key={value} type="button" aria-pressed={value === selected} onClick={() => set(value)} className={`min-h-11 rounded-[10px] px-3 text-sm font-extrabold transition duration-200 motion-safe:active:scale-[.98] ${value === selected ? 'bg-surface text-accent shadow-[0_2px_6px_var(--ll-tab-shadow)]' : 'text-muted hover:bg-surface/70 hover:text-ink'}`}>{text}</button>
  const heading = (title: string, sub: string) => <div className="mb-6"><h1 className="text-[clamp(1.7rem,4vw,2.4rem)] font-extrabold tracking-tight">{title}</h1><p className="mt-2 text-sm font-semibold text-muted">{sub}</p></div>
  const formBox = (title: string, fields: ReactNode) => <section className={`${panel} space-y-4 p-5`}><h2 className="text-base font-extrabold">{title}</h2>{fields}</section>
  const loanInput = (extra = false) => <Fields fields={extra ? loanFields : loanFields.slice(0, 5)} values={loan} set={setLoan} lang={lang} errors={errors} prefix={page === 'tools' && tool === 'compare' ? 'scenarioA.loan.' : 'loan.'}/>
  const profileInput = () => <Fields fields={profileFields} values={profile} set={setProfile} lang={lang} errors={errors} prefix={page === 'tools' && tool === 'compare' ? 'scenarioA.profile.' : 'profile.'}/>
  const advanceOptions = () => <details className="rounded-xl border border-line p-3" open={Object.keys(errors).some(k => /montecarlo|options|iterations/i.test(k)) || undefined}><summary className="min-h-11 content-center text-sm font-extrabold">{tr('Advanced simulation settings', 'إعدادات المحاكاة المتقدمة')}</summary><Fields fields={optionFields} values={options} set={setOptions} lang={lang} errors={errors} prefix={page === 'analyze' ? 'monteCarloOptions.' : 'options.'}/></details>
  const currency = tr('EGP', 'ج.م')
  const amount = (v: Data | number | undefined) => typeof v === 'number' && Number.isFinite(v) ? fmt(v, lang, 0) : '—'
  const schedule = report?.amortizationSchedule || {}
  const affordability = report?.affordability || {}
  const risk = report?.riskEvaluation || {}
  const score = Number(risk.totalRiskScore)
  const dti = Number(affordability.dtiPercentage)
  const reportTabs = [['overview', tr('Overview', 'نظرة عامة')], ['amortizationSchedule', tr('Schedule', 'جدول السداد')], ['riskEvaluation', tr('Risk', 'المخاطر')], ['affordability', tr('DTI', 'القدرة على السداد')], ['recommendation', tr('Advice', 'التوصيات')], ['stressTest', tr('Stress', 'الضغط')], ['monteCarlo', 'Monte Carlo'], ['aiNarrative', 'AI']]

  function overview() {
    const safe = risk.category === 'Safe'
    const high = risk.category === 'Critical' || risk.category === 'High'
    const income = Math.max(0, Number(affordability.netMonthlyIncome) || Number(profile.monthlyIncome || 0) + Number(profile.secondaryIncome || 0))
    const newInst = Math.max(0, Number(schedule.monthlyInstallment) || 0)
    const existingInst = Math.max(0, Number(affordability.existingInstallments) || Number(profile.currentMonthlyInstallments || 0))
    const expenses = Math.max(0, Number(profile.fixedMonthlyExpenses || 0))
    const leftover = Math.max(0, income - newInst - existingInst - expenses)
    const denom = Math.max(1, income, newInst + existingInst + expenses)
    const loanPct = newInst / denom * 100
    const billsPct = (existingInst + expenses) / denom * 100
    const leftPct = leftover / denom * 100
    const moodText = safe
      ? tr('This plan looks comfortable alongside your current budget.', 'الخطة دي شكلها مريحة ومتناسبة مع ميزانيتك الحالية.')
      : high
        ? tr('This feels heavy on your monthly income — try a smaller amount or longer tenure.', 'القسط ده تقيل على دخلك الشهري — جرّب تقلّل المبلغ أو تطوّل المدة.')
        : tr('Doable, though a bit tight — keep an eye on your monthly cushion.', 'ممكن تتدبّر بس ضاغطة شوية — حافظ على احتياطي شهري.')
    return <div className="space-y-4">
      <div className="rounded-[22px] border border-mint-border/70 bg-[linear-gradient(135deg,var(--ll-hero-mid)_0%,var(--ll-hero-from)_100%)] p-4.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-accent"><span>{tr('Estimated monthly payment', 'القسط الشهري التقديري')}</span><span className="grid size-8 place-items-center rounded-xl bg-surface/85 text-accent shadow-[0_2px_8px_var(--ll-card-shadow)]"><Icon name="wallet" size={17}/></span></div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1"><strong key={String(schedule.monthlyInstallment)} className="break-all text-[34px] leading-none font-extrabold tracking-[-0.05em] motion-safe:animate-settle">{amount(schedule.monthlyInstallment)}</strong><span className="text-sm font-extrabold text-muted">{currency} {tr('/ mo', '/ شهر')}</span></div>
        <p className="mt-3 rounded-xl bg-surface/75 px-3 py-2 text-xs font-bold leading-relaxed text-[var(--ll-hero-sub)]">{moodText}</p>
      </div>
      {income > 0 && <div className="rounded-2xl border border-line p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-extrabold"><span>{tr('How your monthly income splits', 'توزيع دخلك الشهري')}</span><span className="text-muted">{fmt(income, lang, 0)} {currency}</span></div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-track" role="img" aria-label={tr('Monthly income split', 'توزيع الدخل الشهري')}>
          <div className="h-full bg-[#e3b25a] transition-[width] duration-500" style={{width: `${billsPct}%`}}/>
          <div className="h-full bg-pine transition-[width] duration-500" style={{width: `${loanPct}%`}}/>
          <div className="h-full bg-[#59c592] transition-[width] duration-500" style={{width: `${leftPct}%`}}/>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1.5 text-xs font-bold text-muted">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#e3b25a]"/>{tr('Bills & debts', 'فواتير وأقساط')} · {fmt(existingInst + expenses, lang, 0)}</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-pine"/>{tr('This loan', 'القرض الجديد')} · {fmt(newInst, lang, 0)}</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#59c592]"/>{tr('Left over', 'المتبقي')} · {fmt(leftover, lang, 0)}</span>
        </div>
      </div>}
      <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl border border-line p-3.5 transition-colors hover:border-mint-border"><p className="text-sm font-semibold text-muted">{tr('Total interest', 'إجمالي الفائدة')}</p><p className="mt-1 text-base font-extrabold">{amount(schedule.totalInterest)} <span className="text-sm font-bold text-muted">{currency}</span></p></div><div className="rounded-2xl border border-line p-3.5 transition-colors hover:border-mint-border"><p className="text-sm font-semibold text-muted">{tr('Debt-to-income', 'نسبة الدين للدخل')}</p><p className="mt-1 text-base font-extrabold">{Number.isFinite(dti) ? `${fmt(dti, lang, 1)}%` : '—'}</p></div></div>
      <div className="rounded-2xl border border-line p-3.5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-extrabold">{tr('Loan risk score', 'درجة مخاطر القرض')}</p>{risk.category && <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${safe ? 'bg-mint text-[var(--ll-accent-text)]' : high ? 'bg-danger-bg text-danger-text' : 'bg-warn-bg text-warn-text'}`}><span className="size-1.5 rounded-full bg-current"/> {format(risk.category, '', lang)}</span>}</div><p className="mt-1 text-2xl font-extrabold">{Number.isFinite(score) ? fmt(score, lang, 0) : '—'} <span className="text-sm font-bold text-muted">/ 100</span></p><div className="relative mt-2 h-2.5 rounded-full bg-[linear-gradient(to_right,#52b783,#eed065,#ec8c61,#ce6059)] rtl:bg-[linear-gradient(to_left,#52b783,#eed065,#ec8c61,#ce6059)]">{Number.isFinite(score) && <span className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-surface bg-ink shadow transition-[inset-inline-start] duration-700 ease-out" style={{insetInlineStart: `calc(${Math.max(0, Math.min(100, score))}% - 8px)`}}/>}</div><div className="mt-2 flex justify-between gap-2 text-xs font-bold text-muted"><span>{tr('0 · Safest', '0 · الأكثر أماناً')}</span><span>{tr('100 · Highest risk', '100 · الأعلى خطورة')}</span></div></div>
    </div>
  }

  function analysisView() {
    const hasLoanBasics = Boolean(loan.principal !== '' && loan.tenorMonths !== '' && loan.annualInterestRatePercentage !== '')
    const applyPreset = (preset: typeof loanPresets[number]['loan']) => {
      const next = { ...loan, ...preset }
      setLoan(next)
      setSubmitted(null)
      setErrors({})
      if (validateProfile(profile)) {
        setAnalysisTab('loan')
        setReport(localResult(next, profile))
        setNotice({ text: tr('Loan example loaded and analyzed against your financial profile.', 'تم تحميل مثال القرض وتحليله بناءً على ملفك المالي.'), error: false })
      } else {
        setAnalysisTab('profile')
        setReport(null)
        setNotice({ text: tr('Loan example loaded. Complete your financial profile to analyze it with your real numbers.', 'تم تحميل مثال القرض. أكمل بيانات ملفك المالي لتحليله بناءً على أرقامك الحقيقية.'), error: false })
      }
    }
    return <>
      <section className="grid items-center gap-3 overflow-hidden rounded-[32px] border border-[var(--ll-hero-border)] bg-[linear-gradient(112deg,var(--ll-hero-from)_0%,var(--ll-hero-mid)_55%,var(--ll-hero-to)_100%)] px-6 py-7 shadow-[0_14px_38px_var(--ll-card-shadow)] sm:px-8 sm:py-8 md:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] md:py-5 xl:px-10">
        <div className="max-w-[570px] py-1 motion-safe:animate-arrive">
          <h1 className="text-[clamp(2rem,4.25vw,3.6rem)] leading-[1.08] font-extrabold tracking-[-.055em] rtl:tracking-normal">{tr('What would this', 'كم سيكلّفني')}<br/><span className="text-[var(--ll-accent-soft)]">{tr('loan really cost?', 'هذا القرض فعلاً؟')}</span></h1>
          <p className="mt-3 max-w-[440px] text-sm leading-relaxed font-semibold text-[var(--ll-hero-sub)] sm:text-[15px]">{tr('Enter your loan terms and personal finances to see what you’d pay each month, what you’d pay in interest, and how the loan fits your real budget.', 'أدخل شروط القرض وبياناتك المالية الحقيقية علشان تعرف قسطك الشهري، وإجمالي الفائدة، ومدى ملاءمة القرض لميزانيتك.')}</p>
          <div className="mt-5 flex flex-wrap gap-2.5"><button type="button" className={primary} onClick={() => document.getElementById('loan-planner')?.scrollIntoView({behavior:'smooth', block:'start'})}><Icon name="calculator" size={17}/>{tr('Start calculating', 'ابدأ الحساب')}</button><button type="button" className={button} onClick={() => go('tools')}><Icon name="chart" size={17}/>{tr('Explore tools', 'استكشف الأدوات')}</button></div>
        </div>
        <PlanningIllustration/>
      </section>
      <div id="loan-planner" className="scroll-mt-24 mt-6 mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-[25px] leading-tight font-extrabold tracking-[-.035em]">{tr('360° Loan Analysis', 'تحليل القرض 360°')}</h2><p className="mt-1.5 text-sm font-semibold text-muted">{tr('Model a loan against your real finances and analyze the outcome.', 'حلّل القرض بناءً على وضعك المالي الحقيقي وافهم النتيجة.')}</p></div></div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold text-muted">{tr('Quick loan examples:', 'أمثلة سريعة للقروض:')}</span>
        {loanPresets.map(p => <button key={p.id} type="button" onClick={() => applyPreset(p.loan)} className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3.5 text-xs font-extrabold text-ink transition duration-200 hover:border-accent/60 hover:bg-mint-hover hover:text-accent motion-safe:hover:-translate-y-0.5">{tr(p.en, p.ar)}</button>)}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.19fr)_minmax(0,1fr)]">
        <form onSubmit={analyze} onInvalidCapture={e => {
          const field = e.target as HTMLElement
          const tabContent = field.closest('[data-analysis-section]') as HTMLElement | null
          if (tabContent?.dataset.analysisSection) {
            tabContent.hidden = false
            setAnalysisTab(tabContent.dataset.analysisSection)
          }
          for (let parent = field.parentElement; parent && parent !== e.currentTarget; parent = parent.parentElement) {
            if (parent instanceof HTMLDetailsElement) parent.open = true
          }
        }} className={`${panel} min-w-0 p-4 sm:p-5`}>
          <BoxTitle icon="calculator" title={tr('Your loan details', 'بيانات قرضك')} sub={tr('Enter the loan terms from your bank.', 'أدخل شروط القرض من البنك.')}/>
          <div className="my-4 flex flex-wrap gap-1 rounded-xl bg-surface-track p-1">{tab('loan', analysisTab, setAnalysisTab, tr('Loan details', 'بيانات القرض'))}{tab('profile', analysisTab, setAnalysisTab, tr('Financial profile', 'الملف المالي'))}</div>
          <div className="motion-safe:animate-arrive" data-analysis-section="loan" hidden={analysisTab !== 'loan'}>{loanInput()}<details className="mt-3 border-t border-line" open={Object.keys(errors).some(k => /adminFee|earlyRepayment|latePayment|customerName|customQuestion|monteCarlo/i.test(k)) || undefined}><summary className="min-h-11 content-center text-sm font-extrabold text-accent">{tr('Fees & advanced options', 'الرسوم والإعدادات المتقدمة')}</summary><div className="space-y-4 pb-3"><Fields fields={loanFields.slice(5)} values={loan} set={setLoan} lang={lang} errors={errors} prefix="loan."/><Fields fields={[{key:'customerName',label:['Customer name','اسم المقترض'],type:'text'}, {key:'customQuestion',label:['Question for the advisor','سؤال للمستشار'],type:'text'}, {key:'includeAiNarrative',label:['Include AI advice','أضف نصيحة المستشار الذكي'],type:'checkbox'}]} values={analysisExtras} set={setAnalysisExtras} lang={lang} errors={errors}/>{advanceOptions()}</div></details></div>
          <div className="motion-safe:animate-arrive" data-analysis-section="profile" hidden={analysisTab !== 'profile'}>{activeSession && <button type="button" disabled={!!busy} onClick={() => loadProfile(true)} className={`${button} mb-4`}>{tr('Fill from my profile', 'ملء من ملفي المالي')}</button>}{profileInput()}</div>
          <button className={`${primary} mt-4 w-full`} disabled={!!busy}>{busy === 'analysis' ? spinner : <Icon name="spark" size={17}/>} {busy === 'analysis' ? tr('Checking your numbers…', 'نراجع الأرقام…') : tr('See my loan analysis', 'اعرض تحليل قرضي')}</button>
        </form>
        <section className={`${panel} min-w-0 p-4 sm:p-5`} aria-busy={busy === 'analysis'}>
          <BoxTitle icon="chart" title={tr('Analysis snapshot', 'ملخص التحليل')} sub={tr('Your repayment and risk at a glance.', 'نظرة سريعة على السداد والمخاطر.')} extra={report ? <span className="rounded-full border border-mint-border/70 bg-mint-soft px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-accent">{isSample ? tr('Offline estimate', 'تقدير محلي') : tr('Live analysis', 'تحليل فعلي')}</span> : undefined}/>
          {report ? <>
            <div className="my-4 flex flex-wrap gap-1 rounded-xl bg-surface-track p-1">{reportTabs.slice(0, 3).map(([k, t]) => tab(k, reportTab, setReportTab, t))}<label className="sr-only" htmlFor="report-section">{tr('More report sections', 'أقسام التقرير الأخرى')}</label><select id="report-section" className="min-h-11 max-w-full rounded-lg bg-transparent px-2 text-sm font-extrabold text-muted" value={reportTabs.slice(3).some(([key]) => key === reportTab) ? reportTab : ''} onChange={e => setReportTab(e.target.value || 'overview')}><option value="">{tr('More', 'المزيد')}</option>{reportTabs.slice(3).map(([k,t]) => <option key={k} value={k}>{t}</option>)}</select></div>
            {busy === 'analysis' && <div className="mb-4">{loading(analysisExtras.includeAiNarrative ? tr('Analyzing and preparing AI advice… this can take up to 30 seconds.', 'جارٍ التحليل وإعداد النصيحة… قد يستغرق ذلك حتى 30 ثانية.') : undefined)}</div>}
            <div key={reportTab} className="min-w-0 motion-safe:animate-arrive">{reportTab === 'overview' ? overview() : report[reportTab] ? <LazyResult data={report[reportTab]} lang={lang}/> : <p className="rounded-xl bg-canvas p-4 text-sm text-muted">{tr('This section requires a connected report with the relevant options enabled.', 'يتطلب هذا القسم تقريراً متصلاً بالخادم مع تفعيل الخيارات المناسبة.')}</p>}</div>
          </> : <div className="my-5 grid justify-items-center gap-3 rounded-2xl border border-dashed border-mint-border bg-canvas/70 px-5 py-9 text-center">
            {busy === 'analysis' ? loading(analysisExtras.includeAiNarrative ? tr('Analyzing and preparing AI advice… this can take up to 30 seconds.', 'جارٍ التحليل وإعداد النصيحة… قد يستغرق ذلك حتى 30 ثانية.') : undefined) : <>
              <span className="grid size-12 place-items-center rounded-2xl bg-mint text-accent"><Icon name="wallet" size={22}/></span>
              <h3 className="text-base font-extrabold">{tr('Ready for your real numbers', 'جاهز لتحليل أرقامك الحقيقية')}</h3>
              <p className="max-w-sm text-sm text-muted">{tr('Enter your loan terms and financial profile (income, expenses, savings, age) to get a personalized analysis — nothing is pre-filled or static.', 'أدخل بيانات القرض وملفك المالي (الدخل، المصاريف، المدخرات، السن) علشان تاخد تحليل حقيقي ومخصص ليك — مفيش أي أرقام ثابتة.')}</p>
              <button type="button" className={button} onClick={() => setAnalysisTab('profile')}><Icon name="user" size={16}/>{tr('Fill financial profile', 'أدخل ملفك المالي')}</button>
            </>}
          </div>}
          <div className="mt-4 flex flex-wrap gap-2"><button className={button} disabled={!!busy || !report} onClick={save}>{busy === 'save' ? spinner : <Icon name="bookmark" size={16}/>} {tr('Save', 'حفظ')}</button><button className={button} disabled={!!busy || !report} onClick={() => download('/api/loans/export-pdf', 'loanlens.pdf', submitted ? {...submitted, language: lang} : body())}>{busy === 'loanlens.pdf' ? spinner : <Icon name="download" size={16}/>} PDF</button><button className={button} disabled={!!busy || !hasLoanBasics} onClick={() => download('/api/loans/export-excel', 'loanlens.xlsx', {loan: submitted?.loan ?? numeric(loan), customerName: submitted?.customerName ?? analysisExtras.customerName, language: lang})}>{busy === 'loanlens.xlsx' ? spinner : <Icon name="download" size={16}/>} Excel</button><button className={button} onClick={() => go('advisor')}><Icon name="spark" size={16}/> {tr('Ask AI', 'اسأل المستشار')}</button></div>
        </section>
      </div>
      <p className="mt-4 flex items-start gap-2 text-sm font-semibold text-muted"><Icon name="info" size={16}/>{tr('Estimates are for planning only, not a lending offer or financial advice.', 'التقديرات للتخطيط فقط، وليست عرض إقراض أو نصيحة مالية.')}</p>
    </>
  }

  function toolView() {
    const selected = tools.find(t => t[0] === tool)
    if (!selected) return <>{heading(tr('Calculator tools', 'أدوات الحساب'), tr('Explore an individual part of your borrowing decision.', 'استكشف جزءاً محدداً من قرار الاقتراض.'))}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{tools.map(([key, icon, en, ar, desc, descAr], idx) => <button key={key} style={{animationDelay: `${idx * 45}ms`}} className={`${panel} group p-5 text-start transition duration-250 hover:border-accent/60 hover:bg-surface-soft hover:shadow-[0_14px_30px_var(--ll-card-shadow-hover)] motion-safe:animate-arrive motion-safe:hover:-translate-y-1`} onClick={() => {setTool(key); setToolResult(null); setErrors({}); setNotice(null)}}><BoxTitle icon={icon} title={tr(en, ar)} sub={tr(desc, descAr)}/><span className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-accent">{tr('Open calculator', 'افتح الحاسبة')}<span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1 rtl:rotate-180 rtl:motion-safe:group-hover:-translate-x-1"><Icon name="arrow" size={16}/></span></span></button>)}</div></>
    const usesLoan = !['borrowing-capacity', 'debt-consolidation'].includes(tool)
    const usesProfile = !['calculate', 'rate-sensitivity'].includes(tool)
    const termFields = tool === 'borrowing-capacity' ? [{...loanFields[2], key:'targetInterestRatePercentage'}, {...loanFields[1], key:'targetTenorMonths'}, loanFields[3]] : [{key:'providerName',label:['Provider name', 'اسم البنك'] as [string,string], type:'text',required:true}, loanFields[2], loanFields[1], loanFields[5], loanFields[3]]
    return <><button className={`${button} mb-4`} onClick={() => {setTool(''); setErrors({}); setNotice(null)}}>{tr('← All tools', 'جميع الأدوات ←')}</button>{heading(tr(selected[2], selected[3]), tr(selected[4], selected[5]))}<div className="grid items-start gap-4 xl:grid-cols-2"><form className="min-w-0 space-y-4" onSubmit={runTool}>
      {tool === 'compare' && formBox(tr('Scenario names', 'أسماء السيناريوهات'), <Fields lang={lang} fields={[{key:'scenarioAName',label:['Scenario A','السيناريو أ'],type:'text'}, {key:'scenarioBName',label:['Scenario B','السيناريو ب'],type:'text'}]} values={target} set={setTarget}/>)}
      {usesLoan && formBox(tool === 'compare' ? tr('Loan A', 'القرض أ') : tr('Loan terms', 'شروط القرض'), loanInput(true))}
      {usesProfile && formBox(tool === 'compare' ? tr('Financial profile A', 'الملف المالي أ') : tr('Financial profile', 'الملف المالي'), <>{activeSession && <button type="button" className={button} onClick={() => loadProfile(true)} disabled={!!busy}>{tr('Fill from my profile', 'ملء من ملفي المالي')}</button>}{profileInput()}</>)}
      {tool === 'compare' && <>{formBox(tr('Loan B', 'القرض ب'), <Fields lang={lang} fields={loanFields} values={loanB} set={setLoanB} errors={errors} prefix="scenarioB.loan."/>)}{formBox(tr('Financial profile B', 'الملف المالي ب'), <Fields lang={lang} fields={profileFields} values={profileB} set={setProfileB} errors={errors} prefix="scenarioB.profile."/>)}</>}
      {!usesLoan && formBox(tr('Target offer', 'العرض المستهدف'), <Fields fields={termFields} values={target} set={setTarget} lang={lang} errors={errors} prefix={tool === 'borrowing-capacity' ? '' : 'targetOffer.'}/>)}
      {tool === 'monte-carlo' && advanceOptions()}
      {tool === 'debt-consolidation' && formBox(tr('Existing debts', 'الديون الحالية'), <>{debts.length === 0 && <p className="text-sm text-muted">{tr('No debts yet. Add at least one to compare offers.', 'لا توجد ديون بعد. أضف ديناً واحداً على الأقل لمقارنة العروض.')}</p>}{debts.map((debt, i) => <div key={i} className="space-y-2 border-b border-line pb-4"><Fields fields={[{key:'debtName',label:['Debt name','اسم الدين'],type:'text',required:true},{...loanFields[0],key:'remainingPrincipal',label:['Remaining principal','المبلغ المتبقي']},{...loanFields[0],key:'monthlyInstallment',label:['Monthly installment','القسط الشهري']},{...loanFields[1],key:'remainingMonths',label:['Remaining months','الأشهر المتبقية']},{...loanFields[6],key:'earlySettlementFeePercentage',max:25}]} values={debt} set={value => setDebts(debts.map((d,j) => i === j ? value : d))} lang={lang} errors={errors} prefix={`existingDebts[${i}].`}/><button className={button} type="button" onClick={() => setDebts(debts.filter((_, j) => i !== j))}>{tr('Remove debt', 'حذف الدين')}</button></div>)}<button type="button" className={button} onClick={() => setDebts([...debts, {...initialDebt}])}><Icon name="plus" size={16}/>{tr('Add debt', 'أضف ديناً')}</button></>)}
      <button className={primary} disabled={!!busy}>{busy === 'tool' && spinner}{tr('Calculate', 'احسب')}</button>
    </form><section className={`${panel} min-w-0 space-y-4 p-5`}><h2 className="font-extrabold">{tr('Results', 'النتائج')}</h2>{busy === 'tool' ? loading() : toolResult ? <>{toolLocal && <p className="rounded-xl bg-mint p-3 text-sm font-bold text-accent">{tr('Local estimate, not a server result.', 'تقدير محلي، وليس نتيجة من الخادم.')}</p>}<LazyResult data={toolResult} lang={lang}/></> : <p className="text-sm text-muted">{tr('Submit the inputs to see your results here.', 'أرسل المدخلات لعرض نتائجك هنا.')}</p>}</section></div></>
  }

  function marketView() {
    const catalog = marketTab === 'catalog'
    const items: Data[] = catalog ? Array.isArray(marketData) ? marketData : marketData?.products || [] : marketData?.rates || []
    const bankKey = catalog ? 'providerName' : 'bankName'
    const filtered = items.filter(item => (!marketFilters.category || item.category === marketFilters.category) && (!marketFilters.bank || item[bankKey] === marketFilters.bank) && (!marketFilters.rateType || item.rateType === marketFilters.rateType) && (!marketFilters.income || Number(item.minMonthlyIncomeRequired) <= Number(marketFilters.income)) && (!marketFilters.age || Number(item.maxAgeAllowed) >= Number(marketFilters.age)) && (!marketFilters.search || [item.productName, item[bankKey], item.bankNameAr].some(v => String(v || '').toLowerCase().includes(String(marketFilters.search).toLowerCase()))))
    const selectFilter = (key: string, text: string, values: string[]) => <label className="text-sm font-bold">{text}<select className={`${input} mt-1`} value={marketFilters[key] || ''} onChange={e => setMarketFilters({...marketFilters,[key]: e.target.value})}><option value="">{tr('All', 'الكل')}</option>{values.map(v => <option key={v} value={v}>{format(v, '', lang)}</option>)}</select></label>
    return <>{heading(tr('Market & catalog', 'السوق والكتالوج'), tr('Explore Egyptian bank rates and loan products.', 'استعرض أسعار البنوك المصرية ومنتجات القروض.'))}<div className="mb-4 flex flex-wrap items-center gap-2">{tab('rates', marketTab, v => {setMarketTab(v); setMarketFilters({}); setMarketData(null); loadMarket(v)}, tr('Market rates', 'أسعار السوق'))}{tab('catalog', marketTab, v => {setMarketTab(v); setMarketFilters({}); setMarketData(null); loadMarket(v)}, tr('Loan catalog', 'كتالوج القروض'))}<button className={`${button} ms-auto`} disabled={!!busy} onClick={() => loadMarket()}>{tr('Reload', 'إعادة التحميل')}</button></div>
      {busy === 'market' ? loading() : marketData ? <div className="space-y-4">{!catalog && formBox(tr('Central bank & averages', 'البنك المركزي والمتوسطات'), <Result lang={lang} data={Object.fromEntries(Object.entries(marketData).filter(([k]) => k !== 'rates' && k !== (lang === 'ar' && marketData.marketStatusAr ? 'marketStatus' : 'marketStatusAr')))}/>)}{formBox(tr('Filters', 'الفلاتر'), <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{selectFilter('category', tr('Category', 'الفئة'), [...new Set(items.map(i => i.category).filter(Boolean))])}{selectFilter('bank', tr('Bank', 'البنك'), [...new Set(items.map(i => i[bankKey]).filter(Boolean))])}{!catalog && selectFilter('rateType', tr('Rate type', 'نوع الفائدة'), [...new Set(items.map(i => i.rateType).filter(Boolean))])}<Fields fields={catalog ? [{key:'search',label:['Search','بحث'],type:'search'},{key:'income',label:['Monthly income','الدخل الشهري'],min:0},{key:'age',label:['Age','السن'],min:18,max:85}] : [{key:'search',label:['Search','بحث'],type:'search'}]} values={marketFilters} set={setMarketFilters} lang={lang}/></div>)}
        {!filtered.length ? blank('market', tr('No matches', 'لا توجد نتائج'), tr('Try changing the filters.', 'جرّب تغيير الفلاتر.')) : catalog ? <div className="grid gap-4 lg:grid-cols-2">{filtered.map(item => <div key={item.id || item.productName} className={`${panel} space-y-3 p-5`}><BoxTitle icon="market" title={item.productName} sub={item.providerName}/><Result data={Object.fromEntries(Object.entries(item).filter(([key]) => !['id','productName','providerName'].includes(key)))} lang={lang}/><button className={primary} onClick={() => {setLoan({...draftLoan, principal: item.minPrincipal ?? draftLoan.principal, tenorMonths: item.minTenorMonths ?? draftLoan.tenorMonths, annualInterestRatePercentage: item.annualInterestRatePercentage ?? draftLoan.annualInterestRatePercentage, calculationMethod: item.calculationMethod ?? draftLoan.calculationMethod, adminFeePercentage: item.adminFeePercentage ?? draftLoan.adminFeePercentage, earlyRepaymentFeePercentage: item.earlySettlementFeePercentage ?? draftLoan.earlyRepaymentFeePercentage, latePaymentPenaltyPercentage: item.latePenaltyPercentage ?? draftLoan.latePaymentPenaltyPercentage}); setTool('calculate'); setToolResult(null); go('tools')}}>{tr('Calculate with this product', 'احسب على هذا المنتج')}</button></div>)}</div> : <DetailTable lang={lang} items={filtered.map(({bankNameAr, notesAr, source: _source, ...item}) => ({...item, bankName: lang === 'ar' ? bankNameAr || item.bankName : item.bankName, notes: lang === 'ar' ? notesAr || item.notes : item.notes}))}/>}
      </div> : blank('market', tr('No market data loaded', 'لم تُحمّل بيانات السوق'), tr('Connect to the LoanLens API to see current prices and products.', 'اتصل بخادم LoanLens لعرض الأسعار والمنتجات الحالية.'))}
    </>
  }

  function savedView() {
    const id = savedDetail?.id
    if (!activeSession) return <>{heading(tr('Saved scenarios', 'السيناريوهات المحفوظة'), tr('Reopen, compare, and export previous analyses.', 'اعرض التحليلات السابقة وقارنها وصدّرها.'))}{blank('bookmark', tr('Sign in to view your scenarios', 'سجّل الدخول لعرض سيناريوهاتك'), tr('Your saved reports will appear here.', 'ستظهر تقاريرك المحفوظة هنا.'), <button className={primary} onClick={() => go('login')}>{tr('Sign in', 'تسجيل الدخول')}</button>)}</>
    return <>{heading(tr('Saved scenarios', 'السيناريوهات المحفوظة'), tr('Reopen, compare, and export previous analyses.', 'اعرض التحليلات السابقة وقارنها وصدّرها.'))}<form className="mb-4 flex flex-wrap items-end gap-2" onSubmit={e => {e.preventDefault(); void run('saved', fetchSaved)}}><label className="text-sm font-bold">{tr('Results limit', 'عدد النتائج')}<input className={`${input} mt-1 block w-24`} type="number" min="1" max="100" required value={savedCount || ''} onChange={e => setSavedCount(Number(e.target.value))}/></label><button disabled={!!busy} className={button}>{tr('Refresh list', 'تحديث القائمة')}</button><button type="button" className={primary} disabled={chosen.length !== 2 || !!busy} onClick={() => void run('saved-compare', async () => {setSavedDetail({report: await api(`/api/loans/scenarios/compare?id1=${encodeURIComponent(chosen[0])}&id2=${encodeURIComponent(chosen[1])}`)}); setSavedAi(null)})}>{tr('Compare selected', 'مقارنة المحدد')} ({chosen.length}/2)</button></form>
      {busy.startsWith('saved') && loading()}
      <div className="space-y-3">{saved.length ? saved.map(item => <article key={item.id} className={`${panel} p-4`}><div className="flex flex-wrap items-center gap-3"><label className="flex min-h-11 flex-1 items-center gap-2 text-sm font-extrabold"><input className="size-5 accent-pine" type="checkbox" checked={chosen.includes(String(item.id))} disabled={chosen.length >= 2 && !chosen.includes(String(item.id))} onChange={() => setChosen(chosen.includes(String(item.id)) ? chosen.filter(id => id !== String(item.id)) : [...chosen,String(item.id)])}/>{item.customerName || tr('Saved scenario', 'سيناريو محفوظ')}</label><button className={button} disabled={!!busy} onClick={() => void run('saved-detail', async () => {setSavedDetail({id: item.id, report: await api(`/api/loans/scenarios/${encodeURIComponent(item.id)}`)}); setSavedAi(null)})}>{tr('Open report', 'فتح التقرير')}</button></div><Result data={Object.fromEntries(Object.entries(item).filter(([k]) => k !== 'id' && k !== 'userId'))} lang={lang}/></article>) : !busy && blank('bookmark', tr('No saved scenarios', 'لا سيناريوهات محفوظة'), tr('Run a connected analysis and save it to see it here.', 'نفّذ تحليلاً متصلاً واحفظه لتراه هنا.'))}{savedDetail && <section className={`${panel} space-y-4 p-5`}><h2 className="text-lg font-extrabold">{id ? tr('Scenario report', 'تقرير السيناريو') : tr('Scenario comparison', 'مقارنة السيناريوهات')}</h2>{id && <><div className="flex flex-wrap items-center gap-2"><label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input className="size-5 accent-pine" type="checkbox" checked={includePdfAi} onChange={e => setIncludePdfAi(e.target.checked)}/>{tr('Include AI in PDF', 'ضمّن الذكاء الاصطناعي في PDF')}</label><button className={button} disabled={!!busy} onClick={() => download(`/api/loans/scenarios/${encodeURIComponent(id)}/pdf?includeAi=${includePdfAi}`, 'scenario.pdf')}>{busy === 'scenario.pdf' ? spinner : <Icon name="download" size={16}/>}PDF</button><button className={button} disabled={!!busy} onClick={() => download(`/api/loans/scenarios/${encodeURIComponent(id)}/excel`, 'scenario.xlsx')}>{busy === 'scenario.xlsx' ? spinner : <Icon name="download" size={16}/>}Excel</button></div><form className="flex flex-wrap items-end gap-2" onSubmit={e => {e.preventDefault(); void run('saved-ai', async () => setSavedAi(await api(`/api/loans/scenarios/${encodeURIComponent(id)}/ai-advice?question=${encodeURIComponent(question)}`)))}}><label className="flex-1 text-sm font-bold">{tr('Question for the advisor', 'سؤال للمستشار')}<input className={`${input} mt-1`} value={question} onChange={e => setQuestion(e.target.value)}/></label><button className={primary} disabled={!!busy}>{tr('Ask AI', 'اسأل المستشار')}</button></form>{savedAi && <Result data={savedAi} lang={lang}/>}</>}<Result data={savedDetail.report} lang={lang}/></section>}</div></>
  }

  function advisorView() {
    const directAnswer = ai?.directQuestionAnswer
    const restAi = ai ? Object.fromEntries(Object.entries(ai).filter(([k]) => k !== 'directQuestionAnswer')) : null
    return <>{heading(tr('AI advisor', 'المستشار الذكي'), tr('Ask about your loan terms, financial profile, and alternatives in Egypt.', 'اسأل عن شروط القرض وملفك المالي والبدائل في مصر.'))}<div className="grid items-start gap-4 xl:grid-cols-2"><form className={`${panel} min-w-0 space-y-4 p-5`} onSubmit={e => {e.preventDefault(); if (validateProfile(profile)) { const payload = {analysisRequest: body(), customQuestion: question.trim() || undefined}; setLastAiRequest({...payload, lang}); void run('ai', async () => {setAi(await api('/api/loans/ai-advice', payload))}) }}}><BoxTitle icon="spark" title={tr('Ask a question', 'اطرح سؤالاً')} sub={tr('The advisor uses your current loan setup.', 'يستخدم المستشار إعدادات القرض الحالية.')}/><label className="block text-sm font-bold">{tr('Your question (optional)', 'سؤالك (اختياري)')}<textarea className={`${input} mt-2 min-h-28 py-3`} value={question} onChange={e => setQuestion(e.target.value)} placeholder={tr('What would make this loan safer for me?', 'كيف يمكنني جعل هذا القرض أكثر أماناً؟')}/>{errors.customQuestion && <span className="text-danger-text">{errors.customQuestion.join(' ')}</span>}</label><details open={Object.keys(errors).some(k => /loan|profile/i.test(k)) || undefined}><summary className="min-h-11 content-center text-sm font-extrabold">{tr('Loan and financial profile', 'بيانات القرض والملف المالي')}</summary><div className="space-y-4"><Fields fields={loanFields} values={loan} set={setLoan} lang={lang} errors={errors} prefix="analysisRequest.loan."/><Fields fields={profileFields} values={profile} set={setProfile} lang={lang} errors={errors} prefix="analysisRequest.profile."/></div></details><button className={primary} disabled={!!busy}>{busy === 'ai' ? spinner : <Icon name="spark" size={17}/>} {tr('Get AI advice', 'احصل على النصيحة')}</button></form><section className={`${panel} min-w-0 space-y-4 p-5`}><h2 className="font-extrabold">{tr('Advisor response', 'رد المستشار')}</h2>{busy === 'ai' ? loading(tr('Preparing your advice. This can take up to 30 seconds.', 'جارٍ إعداد النصيحة. قد يستغرق ذلك حتى 30 ثانية.')) : ai ? <div className="space-y-4">{directAnswer && <div className="rounded-2xl border border-mint-border bg-[linear-gradient(135deg,var(--ll-hero-mid)_0%,var(--ll-hero-from)_100%)] p-4 shadow-[0_4px_14px_var(--ll-card-shadow)] motion-safe:animate-pop-in"><div className="flex items-center gap-2 text-xs font-extrabold text-accent"><Icon name="spark" size={15}/><span>{tr('Direct answer to your question', 'إجابة مباشرة على سؤالك')}</span></div>{lastAiRequest?.customQuestion && <p className="mt-1.5 text-xs font-semibold text-muted">“{lastAiRequest.customQuestion}”</p>}<p className="mt-2 text-sm leading-relaxed font-bold text-ink">{String(directAnswer)}</p></div>}{restAi && <Result data={restAi} lang={lang}/>}</div> : <p className="text-sm text-muted">{tr('Submit your loan details to generate personalized advice.', 'أرسل بيانات القرض لإنشاء نصيحة مخصصة.')}</p>}</section></div></>
  }

  function authView() {
    const login = page === 'login', register = page === 'register', forgot = page === 'forgot-password', reset = page === 'reset-password'
    const title = login ? tr('Sign in', 'تسجيل الدخول') : register ? tr('Create an account', 'إنشاء حساب') : forgot ? tr('Forgot password', 'نسيت كلمة المرور') : tr('Reset password', 'إعادة تعيين كلمة المرور')
    const fields: Field[] = [{key:'email',label:['Email address','البريد الإلكتروني'],required:true,type:'email'}]
    if (register) fields.unshift({key:'fullName',label:['Full name','الاسم الكامل'],required:true,type:'text',minLength:2})
    if (reset) fields.push({key:'token',label:['Reset token','رمز إعادة التعيين'],required:true,type:'text'})
    if (!forgot) fields.push({key:reset?'newPassword':'password',label:reset?['New password','كلمة المرور الجديدة']:['Password','كلمة المرور'],required:true,type:'password',minLength:login?undefined:6})
    function submitAuth(e: FormEvent<HTMLFormElement>) {
      e.preventDefault()
      if (register && !registerStep) {setRegisterStep(true); return}
      const account = Object.fromEntries(fields.map(f => [f.key, auth[f.key]]))
      const payload = register && Object.keys(numeric(registerProfile)).length ? {...account, ...numeric(registerProfile)} : account
      void run('auth', async () => {
        const data = await api(`/api/auth/${page}`, payload)
        if (login || register) { sessionStorage.setItem('loanlens.session', JSON.stringify(data)); setSession(data); setAuth({}); setRegisterProfile({}); setRegisterStep(false); go('analyze'); return }
        setNotice({error: false, text: data.message || tr('Request received.', 'تم استلام الطلب.')})
      })
    }
    return <div className="mx-auto max-w-xl">{heading(title, login ? tr('Access your financial profile and saved scenarios.', 'اعرض ملفك المالي وسيناريوهاتك المحفوظة.') : tr('Manage your access to LoanLens.', 'أدر وصولك إلى LoanLens.'))}<form onSubmit={submitAuth} className={`${panel} space-y-4 p-5 sm:p-6`}>
      {register && <p className="text-sm font-extrabold text-accent">{registerStep ? tr('Step 2 of 2 · Optional financial profile', 'الخطوة 2 من 2 · ملف مالي اختياري') : tr('Step 1 of 2 · Account details', 'الخطوة 1 من 2 · بيانات الحساب')}</p>}
      {register && registerStep ? <Fields fields={profileFields.map(f => ({...f, required:false, ...(f.options ? {options:['', ...f.options]} : {})}))} values={registerProfile} set={setRegisterProfile} lang={lang} errors={errors}/> : <Fields fields={fields} values={auth} set={setAuth} lang={lang} errors={errors}/>}
      <div className="flex flex-wrap gap-2"><button className={primary} disabled={!!busy}>{busy === 'auth' && spinner}{register && !registerStep ? tr('Continue', 'متابعة') : register && registerStep && !Object.keys(numeric(registerProfile)).length ? tr('Skip & create account', 'تخطّ وأنشئ الحساب') : forgot ? tr('Send reset instructions', 'أرسل تعليمات إعادة التعيين') : title}</button>{register && registerStep && <button className={button} type="button" onClick={() => setRegisterStep(false)}>{tr('Back', 'رجوع')}</button>}</div>
      <div className="flex flex-wrap gap-2">{login ? <><button className={button} type="button" onClick={() => go('forgot-password')}>{tr('Forgot password?', 'نسيت كلمة المرور؟')}</button><button className={button} type="button" onClick={() => {setRegisterStep(false); go('register')}}>{tr('Create account', 'إنشاء حساب')}</button></> : <button className={button} type="button" onClick={() => go('login')}>{tr('Back to sign in', 'العودة لتسجيل الدخول')}</button>}</div>
    </form></div>
  }

  function adminView() {
    if (activeSession?.role !== 'Admin') return blank('shield', tr('Access restricted', 'وصول مقيّد'), tr('Only administrators can access this workspace.', 'هذه المساحة مخصصة للمشرفين فقط.'))
    const pick = (v: string) => {setAdminTab(v); setAdminData(null); setAdminUser(null); setAdminFilters({}); void run('admin', () => fetchAdmin(v, {}))}
    const destructive = (url: string, name: string) => setConfirm({url, name})
    return <>{heading(tr('Administration', 'الإدارة'), tr('Manage users, scenarios, and the live market cache.', 'أدر المستخدمين والسيناريوهات وذاكرة أسعار السوق.'))}<div className="mb-4 flex flex-wrap gap-2">{[['dashboard','Overview','نظرة عامة'], ['users','Users','المستخدمون'], ['scenarios','Scenarios','السيناريوهات'], ['market','Market operations','إدارة السوق']].map(([k,en,ar]) => tab(k,adminTab,pick,tr(en,ar)))}</div>
      {(adminTab === 'users' || adminTab === 'scenarios') && <form className={`${panel} mb-4 space-y-3 p-4`} onSubmit={e => {e.preventDefault(); void run('admin', fetchAdmin)}}><Fields fields={adminTab === 'users' ? [{key:'search',label:['Search','بحث'],type:'search'},{key:'role',label:['Role','الدور'],options:['','User','Admin']},{key:'isActive',label:['Status','الحالة'],options:['','true','false']}] : [{key:'count',label:['Results limit','عدد النتائج'],min:1,max:100,step:1}]} values={adminFilters} set={setAdminFilters} lang={lang}/><button className={primary} disabled={!!busy}>{tr('Apply', 'تطبيق')}</button></form>}
      {adminTab === 'market' && <div className="mb-4 flex flex-wrap gap-2">{[['refresh','Refresh rate cache','حدّث ذاكرة الأسعار'],['scrape','Run market scraper','شغّل استخلاص الأسعار']].map(([key,en,ar]) => <button key={key} className={primary} disabled={!!busy} onClick={() => void run(key, async () => setAdminData(await api(`/api/market-rates/${key}`, undefined, 'POST')))}>{busy === key && spinner}{tr(en,ar)}</button>)}</div>}
      {busy && loading(busy === 'scrape' ? tr('Checking market sources. This can take several seconds.', 'جارٍ التحقق من مصادر السوق. قد يستغرق ذلك عدة ثوانٍ.') : undefined)}
      {adminData && (Array.isArray(adminData) ? <div className="space-y-3">{adminData.length ? adminData.map(item => <article key={item.userId || item.id} className={`${panel} space-y-3 p-4`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold">{item.fullName || item.customerName || item.id}</h2><div className="flex flex-wrap gap-2">{adminTab === 'users' && <button className={button} disabled={!!busy} onClick={() => void run('admin-user', async () => {const data = await api(`/api/admin/users/${encodeURIComponent(item.userId)}`); setAdminUser({...data,userId: data.userId ?? item.userId}); setEditUser({});})}>{tr('Details & edit', 'التفاصيل والتعديل')}</button>}<button className={dangerOutline} disabled={!!busy} onClick={() => destructive(`/api/admin/${adminTab}/${encodeURIComponent(adminTab === 'users' ? item.userId : item.id)}`, item.fullName || item.customerName || item.id)}>{tr('Delete', 'حذف')}</button></div></div><Result data={item} lang={lang}/></article>) : blank('dashboard', tr('No results', 'لا نتائج'), tr('No records match this query.', 'لا توجد سجلات تطابق البحث.'))}</div> : <section className={`${panel} min-w-0 p-5`}><Result data={adminData} lang={lang}/></section>)}
      {adminUser && <form className={`${panel} mt-4 space-y-4 p-5`} onSubmit={e => {e.preventDefault(); void run('admin-edit', async () => {const url = `/api/admin/users/${encodeURIComponent(adminUser.userId)}`; await api(url, numeric(editUser), 'PUT'); setAdminUser(await api(url)); setEditUser({}); await fetchAdmin(); setNotice({text: tr('User updated.', 'تم تحديث المستخدم.'),error:false})})}}><h2 className="font-extrabold">{adminUser.fullName}</h2><Result data={adminUser} lang={lang}/><h3 className="font-extrabold">{tr('Update only the fields you enter', 'حدّث الحقول التي تملؤها فقط')}</h3><Fields fields={[{key:'fullName',label:['Full name','الاسم الكامل'],type:'text',minLength:2},{key:'email',label:['Email','البريد الإلكتروني'],type:'email'},{key:'role',label:['Role','الدور'],options:['','User','Admin']},{key:'isActive',label:['Active','نشط'],options:['','true','false']},{key:'newPassword',label:['New password','كلمة مرور جديدة'],type:'password',minLength:6},...profileFields.map(f => ({...f, required:false, type:f.key==='hasHealthInsurance'?undefined:f.type, options:f.key==='hasHealthInsurance'?['','true','false']:f.options?['',...f.options]:undefined}))]} values={editUser} set={setEditUser} lang={lang} errors={errors}/><button className={primary} disabled={!!busy || !Object.keys(numeric(editUser)).length}>{tr('Save changes', 'حفظ التغييرات')}</button><button className={`${button} ms-2`} type="button" onClick={() => setAdminUser(null)}>{tr('Close', 'إغلاق')}</button></form>}
    </>
  }

  function profileView() {
    if (!activeSession) {
      return <>{heading(tr('My profile', 'ملفي الشخصي'), tr('Manage your account, photo, and financial profile.', 'أدر حسابك وصورتك وبياناتك المالية.'))}{blank('user', tr('Sign in to view your profile', 'سجّل الدخول لعرض ملفك'), '', <button className={primary} onClick={() => go('login')}>{tr('Sign in', 'تسجيل الدخول')}</button>)}</>
    }
    const displayName = me?.fullName || activeSession.fullName || activeSession.email || ''
    const initials = displayName.trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]?.toUpperCase() || '').join('') || 'U'
    const currentAvatar = avatarDraft === undefined ? (me?.avatarDataUrl || null) : avatarDraft
    const persistAvatar = (nextAvatar: string | null) => {
      setAvatarDraft(nextAvatar)
      void run('avatar', async () => {
        const updated = await api('/api/auth/me', nextAvatar === null ? { removeAvatar: true } : { avatarDataUrl: nextAvatar }, 'PUT')
        setMe(updated)
        setAvatarDraft(undefined)
        setNotice({
          text: nextAvatar === null
            ? tr('Profile photo removed.', 'تم حذف صورة البروفايل.')
            : tr('Profile photo updated!', 'تم تحديث صورة البروفايل بنجاح!'),
          error: false
        })
      })
    }
    const onPickAvatar = async (file?: File) => {
      if (!file) return
      if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
        setNotice({ text: tr('Please choose a JPEG, PNG, or WebP image.', 'اختر صورة بصيغة JPEG أو PNG أو WebP.'), error: true })
        return
      }
      try {
        const resized = await resizeAvatar(file)
        persistAvatar(resized)
      } catch {
        setNotice({ text: tr('Could not load that image. Try another file.', 'تعذّر قراءة الصورة. جرّب صورة أخرى.'), error: true })
      }
    }
    const saveProfile = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const cleaned = numeric(profileForm)
      void run('profile-save', async () => {
        const updated = await api('/api/auth/me', cleaned, 'PUT')
        setMe(updated)
        setProfileForm({
          fullName: updated.fullName ?? '',
          ...Object.fromEntries(profileFields.map(f => [f.key, updated[f.key] ?? (f.type === 'checkbox' ? false : '')]))
        })
        if (updated.fullName && activeSession.fullName !== updated.fullName) {
          const nextSession = { ...activeSession, fullName: updated.fullName }
          sessionStorage.setItem('loanlens.session', JSON.stringify(nextSession))
          setSession(nextSession)
        }
        setNotice({ text: tr('Profile saved successfully!', 'تم حفظ بيانات ملفك الشخصي بنجاح!'), error: false })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      })
    }
    return <>
      {heading(tr('My profile', 'ملفي الشخصي'), tr('Update your photo, name, and financial details.', 'عدّل صورتك واسمك وبياناتك المالية.'))}
      <div className="mx-auto max-w-3xl space-y-4">
        <section className={`${panel} flex flex-wrap items-center gap-5 p-5 sm:p-6`}>
          <div className="relative">
            {currentAvatar ? (
              <img src={currentAvatar} alt={displayName} className="size-24 rounded-full border-2 border-mint-border object-cover shadow-[0_6px_18px_var(--ll-card-shadow)]"/>
            ) : (
              <div className="grid size-24 place-items-center rounded-full border-2 border-mint-border bg-mint text-2xl font-extrabold text-accent shadow-[0_6px_18px_var(--ll-card-shadow)]">{initials}</div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-extrabold">{displayName}</h2>
              <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-extrabold text-[var(--ll-accent-text)]">{format(me?.role || activeSession.role, '', lang)}</span>
            </div>
            <p className="truncate text-sm font-semibold text-muted" dir="ltr">{me?.email || activeSession.email}</p>
            {me?.totalSavedScenarios != null && <p className="text-xs font-bold text-muted">{tr('Saved scenarios:', 'السيناريوهات المحفوظة:')} {fmt(me.totalSavedScenarios, lang, 0)}</p>}
            <div className="flex flex-wrap gap-2 pt-2">
              <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { void onPickAvatar(e.target.files?.[0]); e.target.value = '' }}/>
              <button type="button" className={button} disabled={!!busy} onClick={() => avatarInputRef.current?.click()}>{busy === 'avatar' ? spinner : <Icon name="user" size={16}/>}{busy === 'avatar' ? tr('Saving photo…', 'جارٍ حفظ الصورة…') : currentAvatar ? tr('Change photo', 'تغيير الصورة') : tr('Upload photo', 'رفع صورة')}</button>
              {currentAvatar && <button type="button" className={dangerOutline} disabled={!!busy} onClick={() => persistAvatar(null)}>{tr('Remove photo', 'حذف الصورة')}</button>}
            </div>
          </div>
        </section>

        <form onSubmit={saveProfile} className={`${panel} space-y-5 p-5 sm:p-6`}>
          <BoxTitle icon="user" title={tr('Account & financial details', 'بيانات الحساب والملف المالي')} sub={tr('Changes are saved to your account and ready for loan analysis.', 'يتم حفظ التعديلات على حسابك لاستخدامها في التحليل.')}/>
          {busy === 'profile' && loading()}
          <Fields fields={[{key:'fullName', label:['Full name', 'الاسم الكامل'], type:'text', minLength:2, required:true}]} values={profileForm} set={setProfileForm} lang={lang} errors={errors}/>
          <Fields fields={profileFields.map(f => ({...f, required:false, ...(f.options ? {options:['', ...f.options]} : {})}))} values={profileForm} set={setProfileForm} lang={lang} errors={errors}/>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <button type="submit" className={primary} disabled={!!busy}>{busy === 'profile-save' ? spinner : <Icon name="check" size={17}/>} {busy === 'profile-save' ? tr('Saving…', 'جارٍ الحفظ…') : tr('Save changes', 'حفظ التغييرات')}</button>
            <button type="button" className={button} onClick={() => {signOut(); go('analyze')}}>{tr('Sign out', 'تسجيل الخروج')}</button>
          </div>
        </form>
      </div>
    </>
  }

  const name = nav.find(item => item[0] === page)
  const headerTitle = name ? tr(name[2], name[3]) : page === 'admin' ? tr('Administration', 'الإدارة') : tr('Account', 'الحساب')
  const navDisplayName = activeSession ? (me?.fullName || activeSession.fullName || activeSession.email || '') : ''
  const navInitials = navDisplayName.trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]?.toUpperCase() || '').join('') || 'U'
  return <div className="min-h-screen bg-canvas">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-surface focus:p-3 focus:text-ink">{tr('Skip to content', 'انتقل إلى المحتوى')}</a>
    {menu && <button className="fixed inset-0 z-20 bg-[#050b08]/55 xl:hidden" aria-label={tr('Close navigation', 'إغلاق التنقل')} onClick={() => setMenu(false)}/>}
    <aside className={`fixed inset-y-0 start-0 z-30 ${menu ? 'flex' : 'hidden'} w-[260px] flex-col overflow-y-auto border-e border-line bg-surface px-4 py-5 shadow-[0_20px_50px_var(--ll-card-shadow-hover)] xl:hidden`}>
      <div className="flex items-center justify-between gap-2">
        <button className="flex min-h-11 items-center rounded-xl px-0.5 py-1 text-start" onClick={() => go('analyze')} aria-label="LoanLens"><img src={theme === 'dark' ? '/logo-dark.png' : '/logo-light.png'} alt="LoanLens" className="h-9 w-auto object-contain select-none" draggable={false}/></button>
        <button type="button" className={`${button} px-2.5`} aria-label={tr('Close navigation', 'إغلاق التنقل')} onClick={() => setMenu(false)}><Icon name="cross" size={18}/></button>
      </div>
      <nav aria-label={tr('Workspace', 'مساحة العمل')} className="mt-6 space-y-1">
        {nav.map(([key, icon, en, ar]) => <button key={key} aria-current={page === key ? 'page' : undefined} className={`group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start text-sm font-extrabold transition-colors duration-200 ${page === key ? 'bg-mint-active text-accent' : 'text-muted hover:bg-canvas hover:text-ink'}`} onClick={() => go(key)}><Icon name={icon} size={18}/>{tr(en, ar)}{page === key && <span className="ms-auto size-1.5 shrink-0 rounded-full bg-accent"/>}</button>)}
        {activeSession?.role === 'Admin' && <button className={`${button} mt-3 w-full justify-start`} onClick={() => go('admin')}><Icon name="shield" size={18}/>{tr('Administration', 'الإدارة')}</button>}
      </nav>
    </aside>
    <header className="sticky top-0 z-10 border-b border-line/80 bg-surface/88 backdrop-blur-md transition-colors">
      <div className="mx-auto flex min-h-[72px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" className={`${button} px-2.5 xl:hidden`} aria-label={tr('Open navigation', 'فتح التنقل')} aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="menu"/></button>
          <button type="button" className="flex shrink-0 items-center rounded-xl py-1 transition duration-200 hover:opacity-95 motion-safe:hover:scale-[1.02]" onClick={() => go('analyze')} aria-label="LoanLens"><img src={theme === 'dark' ? '/logo-dark.png' : '/logo-light.png'} alt="LoanLens — Analyze • Plan • Borrow Smart" className="h-9 w-auto object-contain select-none sm:h-10" draggable={false}/></button>
        </div>
        <nav aria-label={tr('Workspace', 'مساحة العمل')} className="hidden items-center gap-1 rounded-2xl border border-line/70 bg-surface-track/80 p-1 xl:flex">
          {nav.map(([key, icon, en, ar]) => <button key={key} aria-current={page === key ? 'page' : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-extrabold whitespace-nowrap transition duration-200 ${page === key ? 'bg-surface text-accent shadow-[0_2px_8px_var(--ll-tab-shadow)]' : 'text-muted hover:bg-surface/60 hover:text-ink'}`} onClick={() => go(key)}><Icon name={icon} size={16}/>{tr(en, ar)}</button>)}
          {activeSession?.role === 'Admin' && <button aria-current={page === 'admin' ? 'page' : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-extrabold whitespace-nowrap transition duration-200 ${page === 'admin' ? 'bg-surface text-accent shadow-[0_2px_8px_var(--ll-tab-shadow)]' : 'text-muted hover:bg-surface/60 hover:text-ink'}`} onClick={() => go('admin')}><Icon name="shield" size={16}/>{tr('Admin', 'الإدارة')}</button>}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className={`${button} shrink-0 px-3`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? tr('Switch to light mode', 'التبديل للوضع الفاتح') : tr('Switch to dark mode', 'التبديل للوضع الداكن')} title={theme === 'dark' ? tr('Light mode', 'الوضع الفاتح') : tr('Dark mode', 'الوضع الداكن')}><span key={theme} className="inline-flex motion-safe:animate-pop-in"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17}/></span><span className="hidden sm:inline">{theme === 'dark' ? tr('Light', 'فاتح') : tr('Dark', 'داكن')}</span></button>
          <button type="button" className={`${button} shrink-0`} onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}><Icon name="globe" size={17}/><span lang={lang === 'en' ? 'ar' : 'en'}>{tr('العربية', 'English')}</span></button>
          {activeSession ? <button type="button" aria-label={tr('My profile', 'ملفي الشخصي')} onClick={() => go('profile')} className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full border py-1 ps-1 pe-3.5 text-sm font-extrabold text-ink transition duration-200 hover:border-accent/60 hover:bg-surface-soft ${page === 'profile' ? 'border-accent/70 bg-mint-soft' : 'border-line bg-surface'}`}>{me?.avatarDataUrl ? <img src={me.avatarDataUrl} alt={navDisplayName} className="size-8 rounded-full border border-mint-border object-cover"/> : <span className="grid size-8 place-items-center rounded-full bg-mint text-xs font-extrabold text-accent">{navInitials}</span>}<span className="hidden max-w-[110px] truncate sm:inline">{navDisplayName}</span></button> : <button type="button" className={`${primary} shrink-0`} onClick={() => go('login')}><Icon name="user" size={17}/>{tr('Sign in', 'تسجيل الدخول')}</button>}
        </div>
      </div>
    </header>
    <main id="main-content" className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10 lg:py-7">
      {notice && <div role={notice.error ? 'alert' : 'status'} className={`mb-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-0.5 text-sm font-bold shadow-[0_6px_18px_var(--ll-card-shadow)] motion-safe:animate-pop-in ${notice.error ? 'border-danger-border bg-danger-bg text-danger-text' : 'border-mint-border bg-mint text-[var(--ll-accent-text)]'}`}><span>{notice.text}</span><button className="grid size-11 shrink-0 place-items-center rounded-lg" aria-label={tr('Dismiss message', 'إغلاق الرسالة')} onClick={() => setNotice(null)}><Icon name="cross" size={17}/></button></div>}
      <Suspense fallback={<div role="status" className="rounded-xl bg-mint-soft p-3 text-sm font-bold text-accent">{tr('Loading report tools…', 'جارٍ تحميل أدوات التقرير…')}</div>}>
        <div key={page} className={page === 'analyze' ? undefined : 'motion-safe:animate-arrive'}>
          {page === 'analyze' ? <AnalysisPage>{analysisView()}</AnalysisPage> : page === 'tools' ? <ToolsPage>{toolView()}</ToolsPage> : page === 'market' ? <MarketPage>{marketView()}</MarketPage> : page === 'scenarios' ? <ScenariosPage>{savedView()}</ScenariosPage> : page === 'advisor' ? <AdvisorPage>{advisorView()}</AdvisorPage> : page === 'admin' ? <AdminPage>{adminView()}</AdminPage> : page === 'profile' ? <ProfilePage>{profileView()}</ProfilePage> : <AuthPage>{authView()}</AuthPage>}
        </div>
      </Suspense>
    </main>
    {confirm && <Confirm title={tr('Delete this record?', 'حذف هذا السجل؟')} text={`${confirm.name} — ${tr('This action cannot be undone.', 'لا يمكن التراجع عن هذا الإجراء.')}`} lang={lang} dismiss={() => setConfirm(null)} action={() => {const {url} = confirm; setConfirm(null); void run('delete', async () => {await api(url, undefined, 'DELETE'); setAdminUser(null); await fetchAdmin(); setNotice({text:tr('Record deleted.', 'تم حذف السجل.'),error:false})})}}/>}
  </div>
}
