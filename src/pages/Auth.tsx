import { useState } from 'react'
import { useApp } from '../context'
import { supabase } from '../supabase'
import { Logo, Field } from '../components/ui'
export default function Auth({ openAcademy }: { openAcademy: () => void }) {
  const { tr, startDemo, lang, setLang } = useApp()
  const [reg, setReg] = useState(false); const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  async function go() {
    if (!supabase) return setMsg(tr('noSupabase'))
    setBusy(true); setMsg('')
    const r = reg ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw })
    setBusy(false)
    if (r.error) setMsg(r.error.message)
    else if (reg && !r.data.session) setMsg(tr('checkEmail'))
  }
  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 gap-6 max-w-md mx-auto">
      <button className="self-end text-sm font-semibold text-brand" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{tr('lang')}</button>
      <Logo size={68} />
      <div className="text-center"><p className="text-slate-600 mt-2">{tr('tagline')}</p></div>
      <div className="card w-full space-y-3">
        <Field label={tr('email')}><input className="inp" type="email" value={email} onChange={e => setEmail(e.target.value)} dir="ltr" /></Field>
        <Field label={tr('password')}><input className="inp" type="password" value={pw} onChange={e => setPw(e.target.value)} dir="ltr" /></Field>
        {msg && <p className="text-sm text-amber-700">{msg}</p>}
        <button className="btn w-full" disabled={busy || !email || pw.length < 6} onClick={go}>{reg ? tr('register') : tr('login')}</button>
        <button className="w-full text-sm text-brand font-semibold" onClick={() => setReg(!reg)}>{reg ? tr('login') : tr('register')}</button>
      </div>
      <div className="text-slate-400 text-sm">{tr('or')}</div>
      <button className="btn-o w-full" onClick={startDemo}>{tr('demo')}</button>
      <button className="text-brand font-semibold" onClick={openAcademy}>{lang === "ar" ? "الأكاديمية المجانية" : "Explore Free Academy"}</button>
    </div>
  )
}
