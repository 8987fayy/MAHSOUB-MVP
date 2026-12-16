import { useApp } from '../context'
import { Stat, Sim } from '../components/ui'
import { fmt, isActive, stageKey, fraction } from '../shipment'
import type { Data } from '../App'
export default function Home({ d, go }: { d: Data; go: (t: string) => void }) {
  const { tr, email, mode } = useApp()
  const active = d.purchases.filter(isActive)
  const total = d.purchases.reduce((s, p) => s + p.amount, 0)
  const name = mode === 'user' ? email.split('@')[0] : ''
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-brand text-white p-5"><p className="opacity-80 text-sm">{tr('hello')} {name} 👋</p><p className="text-xl font-bold mt-1">{tr('tagline')}</p></div>
      <div className="grid grid-cols-2 gap-3">
        <Stat icon="🛍️" label={tr('purchases')} value={d.purchases.length} />
        <Stat icon="🚚" label={tr('shipments')} value={active.length} />
        <Stat icon="📄" label={tr('claims')} value={d.claims.length} />
        <Stat icon="💰" label={tr('spent')} value={<>{fmt(total)} <span className="text-xs">{tr('kwd')}</span></>} />
      </div>
      <div className="grid grid-cols-3 gap-3 text-center text-sm font-semibold">
        {[['track', '➕', 'addPurchase'], ['protect', '🛡️', 'calc'], ['academy', '🎓', 'academy']].map(([t, i, k]) => (
          <button key={t} className="card py-4 active:scale-95 transition" onClick={() => go(t)}><div className="text-2xl">{i}</div><div className="mt-1 text-brand text-xs">{tr(k)}</div></button>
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
