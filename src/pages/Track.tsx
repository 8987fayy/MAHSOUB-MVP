import { useState } from 'react'
import { useApp } from '../context'
import { Field, Modal, Sim } from '../components/ui'
import ShipMap from '../components/ShipMap'
import { fmt, fraction, stageKey, STAGES } from '../shipment'
import { ORIGINS } from '../types'
import type { Data } from '../App'
export default function Track({ d }: { d: Data }) {
  const { tr, store } = useApp()
  const [adding, setAdding] = useState(false); const [sel, setSel] = useState<string | null>(null)
  const [f, setF] = useState({ store: '', item: '', amount: '', carrier: 'DHL', origin: 'Dubai', eta_days: '7' })
  async function save() {
    await store!.addPurchase({ store: f.store, item: f.item, amount: parseFloat(f.amount), carrier: f.carrier, origin: f.origin, eta_days: parseInt(f.eta_days) || 7 })
    setAdding(false); setF({ ...f, store: '', item: '', amount: '' }); d.refresh()
  }
  const cur = d.purchases.find(p => p.id === sel)
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center"><h1 className="text-xl font-bold">{tr('track')}</h1><button className="btn !py-2" onClick={() => setAdding(true)}>＋ {tr('addPurchase')}</button></div>
      <p className="text-xs text-slate-500"><Sim /> {tr('simNote')}</p>
      {d.purchases.length === 0 && <div className="card text-center text-slate-500">{tr('noPurchases')}</div>}
      {d.purchases.map(p => (
        <button key={p.id} onClick={() => setSel(p.id)} className="card w-full text-start active:scale-[.99] transition">
          <div className="flex justify-between"><div><div className="font-bold">{p.item}</div><div className="text-xs text-slate-500">{p.store} · {p.carrier} · {p.origin}</div></div><div className="text-brand font-bold">{fmt(p.amount)}</div></div>
          <div className="flex justify-between text-xs mt-2 text-brand font-semibold"><span>{tr(stageKey(p))}</span><span>{Math.round(fraction(p) * 100)}%</span></div>
          <div className="h-2 bg-brand-light rounded-full mt-1"><div className="h-2 bg-brand rounded-full" style={{ width: `${fraction(p) * 100}%` }} /></div>
        </button>
      ))}
      {cur && (
        <Modal onClose={() => setSel(null)}>
          <div className="space-y-3"><div className="flex justify-between"><h2 className="font-bold text-lg">{cur.item}</h2><Sim /></div>
            <ShipMap origin={cur.origin} frac={fraction(cur)} />
            <ol className="space-y-1 text-sm">{STAGES.map(([t, s]) => <li key={s} className={fraction(cur) >= t ? 'text-brand font-semibold' : 'text-slate-400'}>{fraction(cur) >= t ? '●' : '○'} {tr(s)}</li>)}</ol>
            <div className="flex gap-2"><button className="btn-o flex-1" onClick={() => setSel(null)}>{tr('back')}</button><button className="btn-o flex-1 !text-red-600 !border-red-300" onClick={async () => { await store!.removePurchase(cur.id); setSel(null); d.refresh() }}>{tr('delete')}</button></div></div>
        </Modal>
      )}
      {adding && (
        <Modal onClose={() => setAdding(false)}>
          <div className="space-y-3"><h2 className="font-bold text-lg">{tr('addPurchase')}</h2>
            <Field label={tr('store')}><input className="inp" value={f.store} onChange={e => setF({ ...f, store: e.target.value })} /></Field>
            <Field label={tr('item')}><input className="inp" value={f.item} onChange={e => setF({ ...f, item: e.target.value })} /></Field>
            <Field label={tr('amount')}><input className="inp" type="number" step="0.001" min="0" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={tr('carrier')}><select className="inp" value={f.carrier} onChange={e => setF({ ...f, carrier: e.target.value })}>{['DHL', 'Aramex', 'FedEx', 'UPS', 'Q8 Post'].map(c => <option key={c}>{c}</option>)}</select></Field>
              <Field label={tr('origin')}><select className="inp" value={f.origin} onChange={e => setF({ ...f, origin: e.target.value })}>{Object.keys(ORIGINS).map(c => <option key={c}>{c}</option>)}</select></Field>
            </div>
            <Field label={tr('eta')}><input className="inp" type="number" min="1" max="60" value={f.eta_days} onChange={e => setF({ ...f, eta_days: e.target.value })} /></Field>
            <div className="flex gap-2"><button className="btn-o flex-1" onClick={() => setAdding(false)}>{tr('cancel')}</button><button className="btn flex-1" disabled={!f.store || !f.item || !(parseFloat(f.amount) > 0)} onClick={save}>{tr('save')}</button></div></div>
        </Modal>
      )}
    </div>
  )
}
