import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useApp } from '../context'
import { Modal, Sim } from '../components/ui'
import type { Plan } from '../types'
import type { Data } from '../App'
const PLANS: { id: Plan; price: string; unit: string; feats: string[] }[] = [
  { id: 'free', price: '0.000', unit: 'perMonth', feats: ['f_track', 'f_calc', 'f_claims2', 'f_ai5', 'f_acad'] },
  { id: 'plus', price: '1.500', unit: 'perMonth', feats: ['f_track', 'f_calc', 'f_claimsU', 'f_aiU', 'f_acad'] },
  { id: 'annual', price: '12.000', unit: 'perYear', feats: ['f_claimsU', 'f_aiU', 'f_acad', 'f_save'] },
]
export default function Plans({ d, back }: { d: Data; back: () => void }) {
  const { tr, store } = useApp()
  const [pay, setPay] = useState<Plan | null>(null); const [card, setCard] = useState(''); const [busy, setBusy] = useState(false); const [ok, setOk] = useState(false)
  async function doPay() { setBusy(true); await new Promise(r => setTimeout(r, 1200)); await store!.setPlan(pay!); d.refresh(); setBusy(false); setOk(true) }
  const close = () => { setPay(null); setOk(false); setCard('') }
  return (
    <div className="space-y-3"><button className="text-brand font-semibold" onClick={back}>← {tr('back')}</button><div className="flex justify-between"><h1 className="text-xl font-bold"><Icon name="member" size={20} /> {tr('plans')}</h1><Sim /></div>
      {PLANS.map(p => (
        <div key={p.id} className={`card space-y-2 ${d.plan === p.id ? 'border-2 !border-brand' : ''}`}>
          <div className="flex justify-between items-baseline"><h2 className="font-bold text-lg">{tr(p.id === 'free' ? 'free' : p.id)}</h2><div><span className="text-2xl font-bold text-brand">{p.price}</span> <span className="text-xs text-slate-500">{tr(p.unit)}</span></div></div>
          <ul className="text-sm space-y-1">{p.feats.map(f => <li key={f}>✓ {tr(f)}</li>)}</ul>
          {d.plan === p.id ? <div className="text-center text-sm font-bold text-brand">{tr('current')}</div> : p.id !== 'free' && <button className="btn w-full" onClick={() => setPay(p.id)}>{tr('upgrade')}</button>}
        </div>
      ))}
      {pay && <Modal onClose={close}>{ok ? <div className="text-center space-y-3"><div className="text-5xl"><Icon name="check" size={20} /></div><p className="font-semibold">{tr('paid')}</p><button className="btn w-full" onClick={close}>{tr('back')}</button></div> :
        <div className="space-y-3"><h2 className="font-bold text-lg">{tr('payTitle')} <Sim /></h2><p className="text-sm text-amber-700">{tr('payNote')}</p>
          <input className="inp" dir="ltr" inputMode="numeric" placeholder={tr('cardNo')} value={card} onChange={e => setCard(e.target.value.replace(/\D/g, '').slice(0, 16))} />
          <button className="btn w-full" disabled={busy} onClick={doPay}>{busy ? tr('loading') : `${tr('pay')} · ${pay === 'plus' ? '1.500' : '12.000'} ${tr('kwd')}`}</button></div>}</Modal>}
    </div>
  )
}
