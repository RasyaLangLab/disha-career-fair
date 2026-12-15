'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

const NAVY    = '#1A1A2E'
const GOLD    = '#B8975A'
const CRIMSON = '#8B1A2B'

const DESTINATIONS = ['UK','USA','Canada','Australia','Germany','France','Dubai / UAE','Singapore','Malta','Hungary','Mauritius','Cyprus','India']

const DRAFT_KEY = 'disha_reg_draft_v2'

type FormData = {
  full_name: string
  dob: string
  mobile: string
  email: string
  parent_name: string
  alt_mobile: string
  school_name: string
  current_class: string
  destinations: string[]
}

const empty: FormData = {
  full_name: '',
  dob: '',
  mobile: '',
  email: '',
  parent_name: '',
  alt_mobile: '',
  school_name: '',
  current_class: '',
  destinations: [],
}

function Field({ label, value, onChange, placeholder = '', type = 'text', required = false }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder?: string; type?: string; required?: boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-600">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B8975A] focus:border-transparent"
      />
    </div>
  )
}

function MultiPill({ label, options, value, onChange, color }: {
  label: string; options: string[]; value: string[]; onChange: (v: string[]) => void; color: string
}) {
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter(x => x !== o) : [...value, o])
  return (
    <div>
      <p className="text-xs font-semibold text-gray-600 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <button key={o} type="button" onClick={() => toggle(o)}
            className="px-3 py-1 rounded-full text-xs border transition-all"
            style={value.includes(o) ? { background: color, color: '#fff', borderColor: color } : { borderColor: color, color: color }}
          >{o}</button>
        ))}
      </div>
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

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as FormData
        if (saved.full_name?.trim()) { setForm(saved); setDraftRestored(true) }
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current)
    saveTimeout.current = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)) } catch { /* storage full */ }
    }, 500)
    return () => { if (saveTimeout.current) clearTimeout(saveTimeout.current) }
  }, [form])

  useEffect(() => {
    const up = () => setOffline(false)
    const down = () => setOffline(true)
    setOffline(!navigator.onLine)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])

  const set = (k: keyof FormData) => (v: string) => setForm(f => ({ ...f, [k]: v }))
  const clearDraft = () => { try { localStorage.removeItem(DRAFT_KEY) } catch { /* ok */ } }

  const submit = async () => {
    if (!form.full_name.trim()) { setError('Full name is required'); return }
    if (offline) { setError('No internet — your data is saved. Try again when connection returns.'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Registration failed')
      clearDraft()
      router.push(`/print/${data.reg_id}`)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Something went wrong'
      const isNet = msg === 'Failed to fetch' || msg.toLowerCase().includes('network')
      setError(isNet ? '⚠️ Network error — data is saved locally. Check connection and try again.' : msg)
      setLoading(false)
    }
  }

  const bannerOffset = offline || draftRestored ? 36 : 0

  return (
    <div className="min-h-screen" style={{ background: '#F5F4F0' }}>
      {offline && (
        <div className="fixed top-0 left-0 right-0 z-50 text-center text-xs font-semibold py-2 px-4" style={{ background: '#8B1A2B', color: '#fff' }}>
          ⚠️ No internet — form data is auto-saved. Submit when connection returns.
        </div>
      )}
      {draftRestored && !offline && (
        <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-2 text-xs font-semibold" style={{ background: '#2D6A4F', color: '#fff' }}>
          <span>📋 Draft restored — previously filled data loaded.</span>
          <button onClick={() => { setForm(empty); clearDraft(); setDraftRestored(false) }} className="underline ml-4 opacity-80">Clear</button>
        </div>
      )}

      <div className="py-6 px-4 text-center" style={{ background: NAVY, marginTop: bannerOffset }}>
        <div className="text-xs font-bold tracking-widest mb-1" style={{ color: GOLD }}>THE CAREER FAIR</div>
        <div className="text-3xl font-black text-white tracking-tight">DISHA</div>
        <div className="mt-1 text-xs text-white/70">Student Registration · Sapient Senior Secondary Public School, Pinjore</div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 pb-16 flex flex-col gap-4">

        <div className="bg-white rounded-2xl shadow-sm p-5 flex flex-col gap-4">
          <Field label="Student Full Name" required value={form.full_name} onChange={set('full_name')} placeholder="As per school records" />

          <div className="grid grid-cols-2 gap-3">
            <Field label="Date of Birth" value={form.dob} onChange={set('dob')} placeholder="DD / MM / YYYY" />
            <Field label="Class" value={form.current_class} onChange={set('current_class')} placeholder="e.g. 11 / 12 / Pass" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone Number" value={form.mobile} onChange={set('mobile')} placeholder="10-digit mobile" />
            <Field label="Alternative Phone" value={form.alt_mobile} onChange={set('alt_mobile')} placeholder="WhatsApp / parent" />
          </div>

          <Field label="Email Address" value={form.email} onChange={set('email')} type="email" placeholder="student@email.com" />

          <Field label="Father's Name" value={form.parent_name} onChange={set('parent_name')} placeholder="Full name" />

          <Field label="School Name" value={form.school_name} onChange={set('school_name')} placeholder="School / college name" />
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <MultiPill
            label="Preferred Country / Countries (select all that apply)"
            options={DESTINATIONS}
            value={form.destinations}
            onChange={v => setForm(f => ({ ...f, destinations: v }))}
            color={CRIMSON}
          />
        </div>

        {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}

        <button type="button" onClick={submit} disabled={loading}
          className="w-full py-4 rounded-2xl text-base font-bold text-white shadow-lg disabled:opacity-60 transition-all"
          style={{ background: offline ? '#888' : '#2D6A4F' }}>
          {loading ? 'Submitting...' : offline ? 'Waiting for connection...' : 'Submit & Get Print Sheet'}
        </button>

        <p className="text-center text-xs text-gray-400">Form data is auto-saved to this device</p>
      </div>
    </div>
  )
}
