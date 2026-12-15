import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

type SupabaseClient = ReturnType<typeof supabaseAdmin>

async function allocateRegId(db: SupabaseClient): Promise<string> {
  const { data } = await db
    .from('disha_registrations')
    .select('reg_id')
    .order('created_at', { ascending: false })
    .limit(50)
  let max = 0
  for (const row of (data ?? [])) {
    const m = row.reg_id?.match(/(\d+)$/)
    if (m) max = Math.max(max, parseInt(m[1]))
  }
  return `REG-2025-${String(max + 1).padStart(3, '0')}`
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    if (!body.full_name?.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 })
    }

    const db = supabaseAdmin()

    for (let attempt = 0; attempt < 5; attempt++) {
      const reg_id = await allocateRegId(db)

      const { error } = await db.from('disha_registrations').insert({
        reg_id,
        full_name:    body.full_name?.trim(),
        dob:          body.dob          || null,
        mobile:       body.mobile       || null,
        email:        body.email        || null,
        parent_name:  body.parent_name  || null,
        alt_mobile:   body.alt_mobile   || null,
        school_name:  body.school_name  || null,
        current_class: body.current_class || null,
        destinations: Array.isArray(body.destinations) ? body.destinations : [],
      })

      if (!error) return NextResponse.json({ reg_id })
      if ((error as { code?: string }).code !== '23505') throw error
    }

    throw new Error('Could not allocate a unique registration ID after retries')
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Server error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
