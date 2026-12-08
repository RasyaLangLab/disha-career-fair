import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import * as XLSX from 'xlsx'

export const dynamic = 'force-dynamic'

const COLS = [
  { key: 'reg_id',           label: 'Registration ID' },
  { key: 'created_at',       label: 'Submitted At' },
  { key: 'full_name',        label: 'Full Name' },
  { key: 'dob',              label: 'Date of Birth' },
  { key: 'age',              label: 'Age' },
  { key: 'mobile',           label: 'Mobile' },
  { key: 'alt_mobile',       label: 'Alt Mobile / WhatsApp' },
  { key: 'email',            label: 'Email' },
  { key: 'city',             label: 'City / Town' },
  { key: 'school_name',      label: 'School Name' },
  { key: 'current_class',    label: 'Current Class' },
  { key: 'board',            label: 'Board' },
  { key: 'stream',           label: 'Stream' },
  { key: 'last_result_pct',  label: 'Last Result %' },
  { key: 'expected_pct',     label: 'Expected %' },
  { key: 'intake',           label: 'Preferred Intake' },
  { key: 'course_interest',  label: 'Course Interest' },
  { key: 'career_goal',      label: 'Career Goal' },
  { key: 'destinations',     label: 'Destination Countries' },
  { key: 'budget',           label: 'Annual Budget' },
  { key: 'funding',          label: 'Funding Plan' },
  { key: 'parent_attending', label: 'Parent Attending' },
  { key: 'parent_name',      label: 'Parent / Guardian Name' },
  { key: 'parent_mobile',    label: 'Parent Mobile' },
  { key: 'parent_profession',label: 'Parent Profession' },
  { key: 'family_income',    label: 'Family Annual Income' },
]

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabaseAdmin()
  const { data, error } = await db
    .from('disha_registrations')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const rows = (data ?? []).map(r => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const row: Record<string, any> = {}
    for (const col of COLS) {
      const v = r[col.key]
      if (Array.isArray(v)) {
        row[col.label] = v.join(', ')
      } else if (col.key === 'created_at' && v) {
        row[col.label] = new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      } else {
        row[col.label] = v ?? ''
      }
    }
    return row
  })

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows, { header: COLS.map(c => c.label) })

  // Auto-width columns
  const colWidths = COLS.map(col => ({
    wch: Math.max(col.label.length, ...rows.map(r => String(r[col.label] ?? '').length)) + 2,
  }))
  ws['!cols'] = colWidths

  XLSX.utils.book_append_sheet(wb, ws, 'Registrations')

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  const date = new Date().toISOString().slice(0, 10)

  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="DISHA-Registrations-${date}.xlsx"`,
    },
  })
}
