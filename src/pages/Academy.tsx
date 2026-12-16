import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useApp } from '../context'
import { LESSONS, Lesson } from '../academy'
import { Logo } from '../components/ui'
import type { Data } from '../App'
export default function Academy({ d }: { d: Data }) {
  const { tr, lang, store } = useApp()
  const [cur, setCur] = useState<Lesson | null>(null); const [step, setStep] = useState(-1); const [ans, setAns] = useState<number[]>([]); const [done, setDone] = useState<boolean | null>(null)
  const [cert, setCert] = useState(false); const [name, setName] = useState('')
  const all = LESSONS.every(l => d.progress.includes(l.id)); const pct = Math.round((LESSONS.filter(l => d.progress.includes(l.id)).length / LESSONS.length) * 100)
  const open = (l: Lesson) => { setCur(l); setStep(-1); setAns([]); setDone(null) }
  async function finish(a: number[]) {
    const ok = cur!.quiz.every((q, i) => a[i] === q.correct); setDone(ok)
    if (ok) { await store!.passLesson(cur!.id); d.refresh() }
  }
  if (cert) return (
    <div className="space-y-3"><div className="card text-center py-10 border-4 border-brand space-y-3"><div className="flex justify-center"><Logo size={56} /></div><h1 className="text-2xl font-bold text-brand">{tr('certTitle')}</h1>
      <p className="text-xl font-bold border-b-2 border-brand-light inline-block px-6">{name || '________'}</p><p className="text-sm text-slate-600 px-4">{tr('certText')}</p><p className="text-xs text-slate-400">{new Date().toLocaleDateString(lang === 'ar' ? 'ar-KW' : 'en-GB')}</p></div>
      <div className="noprint flex gap-2"><button className="btn-o flex-1" onClick={() => setCert(false)}>{tr('back')}</button><button className="btn flex-1" onClick={() => window.print()}>{tr('print')}</button></div></div>
  )
  if (cur) {
    const q = step >= 0 && step < cur.quiz.length ? cur.quiz[step] : null
    return (
      <div className="space-y-3"><button className="text-brand font-semibold" onClick={() => setCur(null)}>← {tr('back')}</button>
        <div className="card space-y-3"><h1 className="text-xl font-bold"><Icon name={cur.icon} /> {cur.title[lang]}</h1>
          {step === -1 && <><ul className="space-y-3">{cur.points.map((p, i) => <li key={i} className="flex gap-3"><span className="text-brand font-bold">{i + 1}</span><span>{p[lang]}</span></li>)}</ul><button className="btn w-full" onClick={() => setStep(0)}>{tr('quiz')} →</button></>}
          {q && <><p className="font-semibold">{q.q[lang]}</p><div className="space-y-2">{q.opts.map((o, i) => <button key={i} className="w-full text-start rounded-xl border border-blue-200 px-4 py-3 hover:bg-brand-light active:scale-[.99]" onClick={() => { const a = [...ans, i]; setAns(a); if (step + 1 >= cur.quiz.length) { setStep(step + 1); finish(a) } else setStep(step + 1) }}>{o[lang]}</button>)}</div></>}
          {done !== null && <div className="text-center space-y-3"><div className="text-5xl"><Icon name={done ? "check" : "alert"} size={44} /></div><p className="font-semibold">{done ? tr('passMsg') : tr('failMsg')}</p>{done ? <button className="btn w-full" onClick={() => setCur(null)}>{tr('back')}</button> : <button className="btn w-full" onClick={() => open(cur)}>{tr('retry')}</button>}</div>}
        </div></div>
    )
  }
  return (
    <div className="space-y-3"><div className="flex justify-between items-center"><h1 className="text-xl font-bold"><Icon name="academy" size={20} /> {tr('academy')}</h1><span className="text-xs font-bold bg-green-100 text-green-700 rounded-full px-3 py-1">{tr('free')}</span></div>
      <div className="card"><div className="flex justify-between text-sm font-semibold"><span>{tr('progress')}</span><span className="text-brand">{pct}%</span></div><div className="h-2 bg-brand-light rounded-full mt-2"><div className="h-2 bg-brand rounded-full transition-all" style={{ width: `${pct}%` }} /></div></div>
      {LESSONS.map(l => <button key={l.id} className="card w-full flex items-center gap-3 text-start active:scale-[.99]" onClick={() => open(l)}><span className="icon-tile"><Icon name={l.icon}/></span><span className="flex-1 font-semibold">{l.title[lang]}</span>{d.progress.includes(l.id) ? <span className="text-green-600 text-sm font-bold">✓ {tr('passed')}</span> : <span className="text-brand">→</span>}</button>)}
      <div className="card space-y-2"><h2 className="font-bold"><Icon name="award" size={20} /> {tr('certificate')}</h2>{all ? <><input className="inp" placeholder={tr('name')} value={name} onChange={e => setName(e.target.value)} /><button className="btn w-full" onClick={() => setCert(true)}>{tr('certificate')}</button></> : <p className="text-sm text-slate-500"><Icon name="lock" size={20} /> {tr('certLocked')}</p>}</div>
    </div>
  )
}
