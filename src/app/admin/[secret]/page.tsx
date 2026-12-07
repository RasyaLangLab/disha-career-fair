'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

type Reg = {
  id: string; reg_id: string; created_at: string; full_name: string;
  mobile?: string; email?: string; city?: string; school_name?: string;
  current_class?: string; board?: string; stream?: string;
  destinations?: string[]; budget?: string; intake?: string; course_interest?: string;
}

export default function AdminPage() {
  const params = useParams<{ secret: string }>()
  const [rows, setRows] = useState<Reg[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/admin?secret=${params.secret}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error)
        else setRows(d.data || [])
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false))
  }, [params.secret])

  const exportCSV = () => {
    const headers = ['Reg ID','Name','Mobile','Email','City','School','Class','Board','Stream','Destinations','Budget','Intake','Course','Created']
    const csvRows = rows.map(r => [
      r.reg_id, r.full_name, r.mobile||'', r.email||'', r.city||'', r.school_name||'',
      r.current_class||'', r.board||'', r.stream||'',
      (r.destinations||[]).join(';'), r.budget||'', r.intake||'', r.course_interest||'',
      new Date(r.created_at).toLocaleString('en-IN'),
    ].map(v => `"${String(v).replace(/"/g,'""')}"`).join(','))
    const csv = [headers.join(','), ...csvRows].join('\n')
    const blob = new Blob([csv], {type:'text/csv'})
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `disha_registrations_${new Date().toISOString().slice(0,10)}.csv`
    a.click()
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (error)   return <div className="p-8 text-center text-red-600">{error}</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#1A1A2E] text-white px-6 py-4 flex items-center justify-between">
        <div>
          <div className="text-xs text-[#B8975A] font-bold tracking-widest">DISHA - THE CAREER FAIR</div>
          <div className="text-xl font-black">Admin Dashboard</div>
          <div className="text-xs text-white/60">{rows.length} registrations</div>
        </div>
        <button onClick={exportCSV}
          className="bg-[#2D6A4F] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#235840]">
          Export CSV
        </button>
      </div>

      <div className="p-4 overflow-x-auto">
        <table className="w-full text-xs bg-white rounded-xl shadow-sm">
          <thead>
            <tr className="bg-[#1A1A2E] text-white">
              {['Reg ID','Name','Mobile','City','School','Class','Stream','Destinations','Budget','Intake','Registered'].map(h => (
                <th key={h} className="px-3 py-2 text-left font-semibold whitespace-nowrap">{h}</th>
              ))}
              <th className="px-3 py-2 text-left font-semibold">Print</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className={i%2===0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-3 py-2 font-mono font-bold text-[#1A1A2E]">{r.reg_id}</td>
                <td className="px-3 py-2 font-semibold whitespace-nowrap">{r.full_name}</td>
                <td className="px-3 py-2">{r.mobile}</td>
                <td className="px-3 py-2">{r.city}</td>
                <td className="px-3 py-2 max-w-[120px] truncate">{r.school_name}</td>
                <td className="px-3 py-2 text-center">{r.current_class}</td>
                <td className="px-3 py-2">{r.stream}</td>
                <td className="px-3 py-2 max-w-[100px] truncate">{(r.destinations||[]).join(', ')}</td>
                <td className="px-3 py-2 whitespace-nowrap">{r.budget}</td>
                <td className="px-3 py-2">{r.intake}</td>
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">
                  {new Date(r.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}
                </td>
                <td className="px-3 py-2">
                  <a href={`/print/${r.reg_id}`} target="_blank"
                    className="text-[#2D6A4F] hover:underline font-semibold">View</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="text-center text-gray-400 py-8">No registrations yet.</p>}
      </div>
    </div>
  )
}
