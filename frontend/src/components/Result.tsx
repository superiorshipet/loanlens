import { useState } from 'react'
import { enumLabels, labels, type Data, type Lang } from '../loan'

const panel = 'rounded-[28px] border border-line bg-surface shadow-[0_8px_24px_var(--ll-card-shadow)] transition-colors duration-200'
const input = 'min-h-11 w-full rounded-xl border border-[var(--ll-line-input)] bg-surface-alt px-3 text-sm text-ink transition-colors hover:border-[var(--ll-line-hover)] focus:border-accent focus:bg-surface'

const label = (key: string, lang: Lang) => labels[key]?.[lang === 'ar' ? 1 : 0] || key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, s => s.toUpperCase())
const fmt = (n: number, lang: Lang, digits = 1) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', { maximumFractionDigits: digits }).format(n)

function format(value: unknown, key: string, lang: Lang): string {
  if (value == null) return '—'
  if (typeof value === 'boolean') return value ? (lang === 'ar' ? 'نعم' : 'Yes') : (lang === 'ar' ? 'لا' : 'No')
  if (typeof value === 'number') return `${fmt(value, lang, 2)}${/percentage|apr$|dti$/.test(key.toLowerCase()) ? '%' : ''}`
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value) && Number.isFinite(new Date(value).getTime())) return new Date(value).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-EG')
  return enumLabels[String(value)]?.[lang === 'ar' ? 1 : 0] || String(value)
}

function DetailTable({ items, lang }: {items: Data[]; lang: Lang}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const columns = [...new Set(items.flatMap(item => Object.keys(item)))].filter(k => items.some(item => item[k] == null || typeof item[k] !== 'object'))
  const filtered = items.filter(item => !query || Object.values(item).some(v => String(v).toLowerCase().includes(query.toLowerCase())))
  const index = Math.min(page, Math.max(0, Math.ceil(filtered.length / 8) - 1))
  return <div className="min-w-0">
    {items.length > 8 && <input type="search" aria-label={lang === 'ar' ? 'بحث في الجدول' : 'Search table'} placeholder={lang === 'ar' ? 'بحث في الجدول' : 'Search table…'} value={query} onChange={e => { setQuery(e.target.value); setPage(0) }} className={`${input} mb-3 max-w-64`}/>} 
    {!filtered.length ? <p className="text-sm text-muted">{lang === 'ar' ? 'لا نتائج.' : 'No results.'}</p> : <div className="overflow-x-auto rounded-xl border border-line" tabIndex={0}><table className="w-full text-start text-sm"><thead className="bg-canvas"><tr>{columns.map(k => <th key={k} className="min-w-25 px-3 py-3 text-start">{label(k, lang)}</th>)}</tr></thead><tbody>{filtered.slice(index * 8, index * 8 + 8).map((item, i) => <tr key={i} className="border-t border-line">{columns.map(k => <td className="px-3 py-3" key={k}>{item[k] != null && typeof item[k] === 'object' ? '—' : format(item[k], k, lang)}</td>)}</tr>)}</tbody></table></div>}
    {filtered.length > 8 && <div className="mt-3 flex items-center justify-between gap-2"><button className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-3.5 text-sm font-extrabold text-ink disabled:opacity-60" disabled={!index} onClick={() => setPage(index - 1)}>{lang === 'ar' ? 'السابق' : 'Previous'}</button><span className="text-sm text-muted">{index + 1} / {Math.ceil(filtered.length / 8)}</span><button className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-3.5 text-sm font-extrabold text-ink disabled:opacity-60" disabled={(index + 1) * 8 >= filtered.length} onClick={() => setPage(index + 1)}>{lang === 'ar' ? 'التالي' : 'Next'}</button></div>}
  </div>
}

function Histogram({ values, lang }: {values: [string, number][]; lang: Lang}) {
  const max = Math.max(1, ...values.map(([, v]) => Math.abs(v)))
  return <div className="space-y-2" role="group" aria-label={lang === 'ar' ? 'مخطط النتائج' : 'Results chart'}>{values.map(([k, v]) => <div className="grid grid-cols-[minmax(48px,1fr)_3fr_minmax(45px,auto)] items-center gap-3 text-sm" key={k}><span className="break-words">{k}</span><div className="h-2 rounded-full bg-mint"><div className="h-full origin-left rounded-full bg-pine transition-[width] duration-500 motion-safe:animate-grow rtl:origin-right" style={{width: `${Math.abs(v) / max * 100}%`}}/></div><strong>{fmt(v, lang, 2)}</strong></div>)}</div>
}

export default function Result({ data, lang }: {data: unknown; lang: Lang}) {
  if (data == null) return <p className="text-sm text-muted">—</p>
  if (Array.isArray(data)) {
    if (!data.length) return <p className="text-sm text-muted">{lang === 'ar' ? 'لا توجد نتائج.' : 'No results available.'}</p>
    if (data.every(v => typeof v !== 'object')) return <ul className="list-disc space-y-2 ps-5 text-sm">{data.map((v, i) => <li key={i}>{format(v, '', lang)}</li>)}</ul>
    if (data.every(v => v && Object.values(v).every(entry => entry === null || typeof entry !== 'object'))) return <DetailTable items={data} lang={lang}/>
    return <div className="space-y-3">{data.map((item, i) => <div key={i} className="rounded-xl border border-line p-3"><Result data={item} lang={lang}/></div>)}</div>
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
    {complex.map(([k, v]) => <section className="min-w-0" key={k}><h3 className="mb-2 text-sm font-extrabold">{label(k, lang)}</h3>{/(Distribution|Breakdown)$/.test(k) && !Array.isArray(v) ? <Histogram lang={lang} values={Object.entries(v as Data).map(([key, val]) => [format(key, '', lang), Number(val)])}/> : <Result data={v} lang={lang}/>}</section>)}
  </div>
}

