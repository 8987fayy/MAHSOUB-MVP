import { Icon } from '../components/Icon'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context'
import type { Data } from '../App'
interface M { role: 'user' | 'assistant'; content: string }
const key = () => `mahsoub-ai:${new Date().toISOString().slice(0, 10)}`
export default function AI({ d, go }: { d: Data; go: (t: string) => void }) {
  const { tr, lang } = useApp()
  const [msgs, setMsgs] = useState<M[]>([]); const [q, setQ] = useState(''); const [busy, setBusy] = useState(false); const [note, setNote] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])
  async function send() {
    const text = q.trim(); if (!text || busy) return
    const used = parseInt(localStorage.getItem(key()) || '0')
    if (d.plan === 'free' && used >= 5) return setNote(tr('limitAI'))
    localStorage.setItem(key(), String(used + 1)); setNote('')
    const next = [...msgs, { role: 'user' as const, content: text }]; setMsgs(next); setQ(''); setBusy(true)
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next, lang }) })
      const j = await r.json(); if (!r.ok) throw new Error(j.error)
      setMsgs([...next, { role: 'assistant', content: j.reply }])
    } catch { setMsgs([...next, { role: 'assistant', content: tr('aiErr') }]) }
    setBusy(false)
  }
  const chips = lang === 'ar' ? ['وش حقوقي لو وصلني منتج تالف؟', 'كيف أتأكد أن المتجر آمن؟', 'كيف أقدم شكوى؟'] : ['My item arrived damaged. What are my rights?', 'How do I know a store is safe?', 'How do I file a complaint?']
  return (
    <div className="ai-layout">
      <h1 className="text-xl font-bold mb-2"><Icon name="ai" size={20} /> {tr('ai')}</h1>
      <div className="ai-messages space-y-3">
        {msgs.length === 0 && <><div className="card text-sm">{tr('aiHello')}</div><div className="flex flex-wrap gap-2">{chips.map(c => <button key={c} className="text-xs bg-white border border-blue-200 text-brand rounded-full px-3 py-2" onClick={() => setQ(c)}>{c}</button>)}</div></>}
        {msgs.map((m, i) => <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${m.role === 'user' ? 'bg-brand text-white ms-auto' : 'bg-white border border-blue-100'}`}>{m.content}</div>)}
        {busy && <div className="bg-white rounded-2xl px-4 py-3 text-sm w-16 border border-blue-100">…</div>}
        <div ref={end} />
      </div>
      {note && <p className="text-sm text-amber-700">{note} <button className="underline font-semibold" onClick={() => go('plans')}>{tr('upgrade')}</button></p>}
      <p className="text-[11px] text-slate-500 mb-1">{tr('aiNote')}</p>
      <div className="ai-composer"><input className="inp" value={q} placeholder={tr('askAI')} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} /><button className="btn" disabled={busy || !q.trim()} aria-label={tr("send")} onClick={send}><Icon name="send" size={20} /></button></div>
    </div>
  )
}
