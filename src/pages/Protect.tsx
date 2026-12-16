import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useApp } from '../context'
import { Field, Sim } from '../components/ui'
import { claimStatus, fmt } from '../shipment'
import type { Data } from '../App'
const OPT = { basic: { rate: 0.02, cover: 0.5 }, standard: { rate: 0.04, cover: 0.8 }, premium: { rate: 0.06, cover: 1 } } as const
const REASONS = ['r_late', 'r_wrong', 'r_damaged', 'r_notrec', 'r_fraud']
export default function Protect({ d, go }: { d: Data; go: (t: string) => void }) {
  const { tr, store } = useApp()
  const [amt, setAmt] = useState('30'); const [lvl, setLvl] = useState<keyof typeof OPT>('standard')
  const [pid, setPid] = useState(''); const [reason, setReason] = useState('r_late'); const [det, setDet] = useState(''); const [msg, setMsg] = useState('')
  const a = parseFloat(amt) || 0; const o = OPT[lvl]
  const locked = d.plan === 'free' && d.claims.length >= 2
  async function submit() {
    if (locked) return setMsg(tr('limitClaims'))
    await store!.addClaim({ purchase_id: pid || null, reason, details: det }); setDet(''); setMsg(''); d.refresh()
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><h1 className="text-xl font-bold">{tr('protect')}</h1><Sim /></div>
      <div className="card space-y-3"><h2 className="font-bold"><Icon name="calc" size={20} /> {tr('calc')}</h2>
        <Field label={tr('amount')}><input className="inp" type="number" min="0" value={amt} onChange={e => setAmt(e.target.value)} /></Field>
        <div className="grid grid-cols-3 gap-2">{(Object.keys(OPT) as (keyof typeof OPT)[]).map(k => <button key={k} onClick={() => setLvl(k)} className={`rounded-xl py-3 text-sm font-semibold border ${lvl === k ? 'bg-brand text-white border-brand' : 'bg-white text-brand border-blue-200'}`}>{tr(k)}</button>)}</div>
        <div className="grid grid-cols-2 gap-3 text-center"><div className="bg-brand-light rounded-xl p-3"><div className="text-xs text-slate-500">{tr('fee')}</div><div className="font-bold text-brand">{fmt(a * o.rate)} {tr('kwd')}</div></div><div className="bg-brand-light rounded-xl p-3"><div className="text-xs text-slate-500">{tr('upTo')}</div><div className="font-bold text-brand">{fmt(a * o.cover)} {tr('kwd')}</div></div></div>
        <p className="text-xs text-slate-500">{tr('protectNote')}</p></div>
      <div className="card space-y-3"><h2 className="font-bold"><Icon name="claim" size={20} /> {tr('fileClaim')}</h2>
        <Field label={tr('purchase')}><select className="inp" value={pid} onChange={e => setPid(e.target.value)}><option value="">—</option>{d.purchases.map(p => <option key={p.id} value={p.id}>{p.item} ({p.store})</option>)}</select></Field>
        <Field label={tr('reason')}><select className="inp" value={reason} onChange={e => setReason(e.target.value)}>{REASONS.map(r => <option key={r} value={r}>{tr(r)}</option>)}</select></Field>
        <Field label={tr('details')}><textarea className="inp" rows={2} value={det} onChange={e => setDet(e.target.value)} /></Field>
        {msg && <p className="text-sm text-amber-700">{msg} <button className="underline font-semibold" onClick={() => go('plans')}>{tr('upgrade')}</button></p>}
        <button className="btn w-full" onClick={submit}>{tr('submit')}</button></div>
      <div className="space-y-2"><h2 className="font-bold">{tr('claimStatus')}</h2>
        {d.claims.map(c => { const s = claimStatus(c.created_at); const p = d.purchases.find(x => x.id === c.purchase_id)
          return <div key={c.id} className="card flex justify-between items-center"><div><div className="font-semibold">{tr(c.reason)}</div><div className="text-xs text-slate-500">{p?.item || '—'}</div></div><span className={`text-xs font-bold rounded-full px-3 py-1 ${s === 'approved' ? 'bg-green-100 text-green-700' : 'bg-brand-light text-brand'}`}>{tr(s)}</span></div> })}</div>
    </div>
  )
}
