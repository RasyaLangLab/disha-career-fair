'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

const NAVY    = '#1A1A2E'
const GOLD    = '#B8975A'
const CRIMSON = '#8B1A2B'
const STEEL   = '#2B4B8C'
const FOREST  = '#2D6A4F'
const TEAL    = '#1B6CA8'

const DESTINATIONS = ['UK','USA','Canada','Australia','Germany','France','Dubai / UAE','Singapore','Malta','Hungary','Mauritius','Cyprus','India']
const INTAKES  = ['Sep 27','Jan 28','Flexible']
const BUDGETS  = ['< Rs.10 Lakh','Rs.10 - 20 Lakh','Rs.20 - 35 Lakh','Rs.35 - 50 Lakh','Rs.50 Lakh +']
const FUNDINGS = ['Self-Funded','Education Loan','Scholarship','Partial Loan + Self']

const DRAFT_KEY = 'disha_reg_draft'

type FormData = {
  full_name: string; dob: string; age: string; mobile: string; alt_mobile: string
  email: string; city: string; school_name: string
  current_class: string; board: string; stream: string
  last_result_pct: string; expected_pct: string; intake: string
  course_interest: string; career_goal: string
  destinations: string[]; budget: string; funding: string
  parent_attending: string; parent_name: string; parent_mobile: string
  parent_profession: string; family_income: string
}

const empty: FormData = {
  full_name:'',dob:'',age:'',mobile:'',alt_mobile:'',email:'',city:'',school_name:'',
  current_class:'',board:'',stream:'',last_result_pct:'',expected_pct:'',intake:'',
  course_interest:'',career_goal:'',
  destinations:[],budget:'',funding:'',
  parent_attending:'',parent_name:'',parent_mobile:'',
  parent_profession:'',family_income:'',
}

function Field({ label, value, onChange, placeholder='', type='text', required=false }: {
  label:string; value:string; onChange:(v:string)=>void; placeholder?:string; type?:string; required?:boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-600">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <input
        type={type} value={value} onChange={e=>onChange(e.target.value)}
        placeholder={placeholder}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B8975A] focus:border-transparent"
      />
    </div>
  )
}

function PillSelect({ label, options, value, onChange, color }: {
  label:string; options:string[]; value:string; onChange:(v:string)=>void; color:string
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-600 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <button key={o} type="button"
            onClick={() => onChange(value === o ? '' : o)}
            className="px-3 py-1 rounded-full text-xs border transition-all"
            style={value===o ? {background:color,color:'#fff',borderColor:color} : {borderColor:color,color:color}}
          >{o}</button>
        ))}
      </div>
    </div>
  )
}

function MultiPill({ label, options, value, onChange, color }: {
  label:string; options:string[]; value:string[]; onChange:(v:string[])=>void; color:string
}) {
  const toggle = (o:string) => onChange(value.includes(o) ? value.filter(x=>x!==o) : [...value,o])
  return (
    <div>
      <p className="text-xs font-semibold text-gray-600 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <button key={o} type="button" onClick={()=>toggle(o)}
            className="px-3 py-1 rounded-full text-xs border transition-all"
            style={value.includes(o) ? {background:color,color:'#fff',borderColor:color} : {borderColor:color,color:color}}
          >{o}</button>
        ))}
      </div>
    </div>
  )
}

function SecHead({ num, title, color, accent }: { num:number; title:string; color:string; accent:string }) {
  return (
    <div className="rounded-xl px-4 py-3 mb-4 flex items-center gap-3" style={{background:color}}>
      <span className="text-xs font-bold px-2 py-1 rounded" style={{background:accent,color:color}}>
        SECTION {num}
      </span>
      <span className="text-white font-bold text-sm uppercase tracking-wide">{title}</span>
    </div>
  )
}

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState<FormData>(empty)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [draftRestored, setDraftRestored] = useState(false)
  const [offline, setOffline] = useState(false)
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Restore draft on first load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as FormData
        if (saved.full_name?.trim()) {
          setForm(saved)
          setDraftRestored(true)
        }
      }
    } catch { /* ignore parse errors */ }
  }, [])

  // Auto-save draft on every change (debounced 500ms)
  useEffect(() => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current)
    saveTimeout.current = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)) } catch { /* storage full */ }
    }, 500)
    return () => { if (saveTimeout.current) clearTimeout(saveTimeout.current) }
  }, [form])

  // Track online / offline
  useEffect(() => {
    const up   = () => setOffline(false)
    const down = () => setOffline(true)
    setOffline(!navigator.onLine)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])

  const set = (k: keyof FormData) => (v: string) => setForm(f => ({...f,[k]:v}))

  const clearDraft = () => { try { localStorage.removeItem(DRAFT_KEY) } catch { /* ok */ } }

  const submit = async () => {
    if (!form.full_name.trim()) { setError('Full name is required'); return }
    if (offline) { setError('No internet connection. Please wait and try again — your form data is saved.'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Registration failed')
      clearDraft()
      router.push(`/print/${data.reg_id}`)
    } catch(e: unknown) {
      const msg = e instanceof Error ? e.message : 'Something went wrong'
      // Network / fetch errors
      const isNetworkError = msg.toLowerCase().includes('fetch') || msg.toLowerCase().includes('network') || msg === 'Failed to fetch'
      setError(
        isNetworkError
          ? '⚠️ Network error — your form data is saved locally. Check your connection and tap Submit again.'
          : msg
      )
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{background:'#F5F4F0'}}>
      {/* Offline banner */}
      {offline && (
        <div className="fixed top-0 left-0 right-0 z-50 text-center text-xs font-semibold py-2 px-4" style={{background:'#8B1A2B',color:'#fff'}}>
          ⚠️ No internet connection — form data is auto-saved. Submit when connection returns.
        </div>
      )}

      {/* Draft restored banner */}
      {draftRestored && (
        <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-2 text-xs font-semibold" style={{background:'#2D6A4F',color:'#fff',marginTop: offline ? 32 : 0}}>
          <span>📋 Draft restored — your previously filled data has been loaded.</span>
          <button onClick={() => { setForm(empty); clearDraft(); setDraftRestored(false) }} className="underline ml-4 opacity-80">Clear</button>
        </div>
      )}

      {/* Header */}
      <div className="py-6 px-4 text-center" style={{background:NAVY, marginTop: (offline || draftRestored) ? 36 : 0}}>
        <div className="text-xs font-bold tracking-widest mb-1" style={{color:GOLD}}>THE CAREER FAIR</div>
        <div className="text-3xl font-black text-white tracking-tight">DISHA</div>
        <div className="mt-1 text-xs text-white/70">Student Registration Form · Sapient Senior Secondary Public School, Pinjore</div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 pb-16 flex flex-col gap-5">

        {/* Section 1 — Student Details */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <SecHead num={1} title="Student Details" color={NAVY} accent={GOLD} />
          <div className="flex flex-col gap-4">
            <Field label="Full Name" required value={form.full_name} onChange={set('full_name')} placeholder="As per school records" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date of Birth" value={form.dob} onChange={set('dob')} placeholder="DD / MM / YYYY" />
              <Field label="Age" value={form.age} onChange={set('age')} placeholder="e.g. 17" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Mobile Number" value={form.mobile} onChange={set('mobile')} placeholder="10-digit number" />
              <Field label="WhatsApp / Alt. Mobile" value={form.alt_mobile} onChange={set('alt_mobile')} placeholder="If different" />
            </div>
            <Field label="Email Address" value={form.email} onChange={set('email')} type="email" placeholder="student@email.com" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="City / Town" value={form.city} onChange={set('city')} placeholder="Your city" />
              <Field label="School Name" value={form.school_name} onChange={set('school_name')} placeholder="School name" />
            </div>
          </div>
        </div>

        {/* Section 2 — Academic Profile */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <SecHead num={2} title="Academic Profile" color='#1C3356' accent='#4A90D9' />
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2">
              <Field label="Current Class" value={form.current_class} onChange={set('current_class')} placeholder="11 / 12 / Pass" />
              <Field label="Board" value={form.board} onChange={set('board')} placeholder="CBSE / ICSE" />
              <Field label="Stream" value={form.stream} onChange={set('stream')} placeholder="Science / Commerce" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Last Result %" value={form.last_result_pct} onChange={set('last_result_pct')} placeholder="e.g. 82%" />
              <Field label="Expected Final %" value={form.expected_pct} onChange={set('expected_pct')} placeholder="e.g. 85%" />
            </div>
            <PillSelect label="Preferred Intake" options={INTAKES} value={form.intake} onChange={set('intake')} color={TEAL} />
          </div>
        </div>

        {/* Section 3 — Study Interest */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <SecHead num={3} title="Study Interest" color='#1A3A28' accent='#5DBB8A' />
          <div className="flex flex-col gap-4">
            <Field label="Primary Course / Field of Interest" value={form.course_interest} onChange={set('course_interest')} placeholder="e.g. Business, Engineering, Design..." />
            <Field label="Career Goal / Dream Job (optional)" value={form.career_goal} onChange={set('career_goal')} placeholder="e.g. Entrepreneur, Software Engineer..." />
          </div>
        </div>

        {/* Section 4 — Destination & Budget */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <SecHead num={4} title="Destination & Budget" color={NAVY} accent={GOLD} />
          <div className="flex flex-col gap-5">
            <MultiPill label="Preferred Destination Countries (tick all that apply)"
              options={DESTINATIONS} value={form.destinations}
              onChange={v => setForm(f=>({...f,destinations:v}))}
              color={CRIMSON} />
            <PillSelect label="Annual Budget (Tuition + Living)" options={BUDGETS} value={form.budget} onChange={set('budget')} color={STEEL} />
            <PillSelect label="Funding Plan" options={FUNDINGS} value={form.funding} onChange={set('funding')} color={FOREST} />
          </div>
        </div>

        {/* Section 5 — Parent & Consent */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <SecHead num={5} title="Parent & Consent" color='#1C3356' accent='#4A90D9' />
          <div className="flex flex-col gap-3">
            <PillSelect label="Is a parent / guardian attending with you today?"
              options={['Yes','No']} value={form.parent_attending} onChange={set('parent_attending')} color={NAVY} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Parent / Guardian Full Name" value={form.parent_name} onChange={set('parent_name')} placeholder="Full name" />
              <Field label="Parent / Guardian Mobile" value={form.parent_mobile} onChange={set('parent_mobile')} placeholder="Mobile number" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Parent Profession" value={form.parent_profession} onChange={set('parent_profession')} placeholder="e.g. Business, Govt. Service" />
              <Field label="Family Annual Income" value={form.family_income} onChange={set('family_income')} placeholder="e.g. Rs. 8-12 LPA" />
            </div>
            <div className="rounded-xl p-4 text-xs text-gray-600 border" style={{background:'#FFF8EE',borderColor:GOLD}}>
              I / We confirm the information above is accurate and consent to Sapient School and its authorised counseling partners contacting me / us for guidance and follow-up purposes.
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}

        <button type="button" onClick={submit} disabled={loading}
          className="w-full py-4 rounded-2xl text-base font-bold text-white shadow-lg disabled:opacity-60 transition-all"
          style={{background: offline ? '#888' : FOREST}}>
          {loading ? 'Submitting...' : offline ? 'Waiting for connection...' : 'Submit & Get Print Sheet'}
        </button>

        <p className="text-center text-xs text-gray-400">Form data is auto-saved to this device every 0.5 seconds</p>

      </div>
    </div>
  )
}
