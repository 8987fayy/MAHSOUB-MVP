import { useApp } from '../context'
import { Icon } from '../components/Icon'
import { Stat, Sim } from '../components/ui'
import { fmt, isActive, stageKey, fraction } from '../shipment'
import type { Data } from '../App'
export default function Home({ d, go }: { d: Data; go: (t: string) => void }) {
  const { tr, email, mode } = useApp()
  const active = d.purchases.filter(isActive)
  const total = d.purchases.reduce((s, p) => s + p.amount, 0)
  const name = mode === 'user' ? email.split('@')[0] : ''
  return (
    <div className="home-layout space-y-5">
      <div className="welcome-row"><div><p className="text-sm text-slate-500">MAHSOUB</p><h1>{tr('hello')}{name ? `, ${name}` : ""}</h1></div><button className="btn" onClick={() => go("track")}><Icon name="plus" size={18}/>{tr("addPurchase")}</button></div><div className="balance-card"><div className="balance-top"><span>{tr("spent")}</span><Icon name="wallet" size={25}/></div><div className="balance-value">{fmt(total)} <small>{tr("kwd")}</small></div><p>{tr("tagline")}</p></div>
      <div className="stats-grid">
        <Stat icon="bag" label={tr('purchases')} value={d.purchases.length} />
        <Stat icon="truck" label={tr('shipments')} value={active.length} />
        <Stat icon="claim" label={tr('claims')} value={d.claims.length} />
      </div>
      <div className="quick-grid">
        {[['track', 'track', 'track'], ['protect', 'protect', 'calc'], ['ai', 'ai', 'ai'], ['academy', 'academy', 'academy']].map(([t, i, k]) => (
          <button key={t} className="quick-action" onClick={() => go(t)}><span className="icon-tile"><Icon name={i}/></span><span>{tr(k)}</span></button>
        ))}
      </div>
      <div className="card space-y-3">
        <div className="flex justify-between items-center"><h2 className="font-bold">{tr('shipments')}</h2><Sim /></div>
        {active.length === 0 && <p className="text-slate-500 text-sm">{tr('noPurchases')}</p>}
        {active.slice(0, 3).map(p => (
          <div key={p.id}><div className="flex justify-between text-sm"><span className="font-semibold">{p.item}</span><span className="text-brand">{tr(stageKey(p))}</span></div>
            <div className="h-2 bg-brand-light rounded-full mt-1"><div className="h-2 bg-brand rounded-full" style={{ width: `${fraction(p) * 100}%` }} /></div></div>
        ))}
      </div>
    </div>
  )
}
