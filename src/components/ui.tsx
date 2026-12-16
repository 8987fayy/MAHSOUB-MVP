import { Icon } from './Icon'
import { ReactNode } from 'react'
import { useApp } from '../context'
export const Logo = ({ size = 40, text = true }: { size?: number; text?: boolean }) => (
  <img src={text ? "/logo.png" : "/icon-192.png"} alt="MAHSOUB | محسوب" style={{ width: text ? size * 3.5 : size, height: "auto" }} className="object-contain" />
)
export const Sim = () => { const { tr } = useApp(); return <span className="sim">{tr('simulated')}</span> }
export const Stat = ({ icon, label, value }: { icon: string; label: string; value: ReactNode }) => (
  <div className="card stat-card"><span className="icon-tile"><Icon name={icon} /></span><div><span className="stat-label">{label}</span><span className="stat-value">{value}</span></div></div>
)
export const Modal = ({ children, onClose }: { children: ReactNode; onClose: () => void }) => (
  <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={onClose}><div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>{children}</div></div>
)
export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block"><span className="text-sm font-semibold text-slate-600">{label}</span><div className="mt-1">{children}</div></label>
