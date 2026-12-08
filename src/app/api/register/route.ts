import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

type SupabaseClient = ReturnType<typeof supabaseAdmin>

async function allocateRegId(db: SupabaseClient): Promise<string> {
  // Pull the highest existing numeric suffix to avoid stale-count races
  const { data } = await db
    .from('disha_registrations')
    .select('reg_id')
    .order('created_at', { ascending: false })
    .limit(50) // scan recent rows in case of clock skew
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

    // Retry up to 5 times on unique-constraint collision (concurrent submissions)
    for (let attempt = 0; attempt < 5; attempt++) {
      const reg_id = await allocateRegId(db)

      const { error } = await db.from('disha_registrations').insert({
        reg_id,
        full_name:         body.full_name?.trim(),
        dob:               body.dob        || null,
        age:               body.age        || null,
        mobile:            body.mobile     || null,
        alt_mobile:        body.alt_mobile || null,
        email:             body.email      || null,
        city:              body.city       || null,
        school_name:       body.school_name || null,
        current_class:     body.current_class || null,
        board:             body.board      || null,
        stream:            body.stream     || null,
        last_result_pct:   body.last_result_pct || null,
        expected_pct:      body.expected_pct    || null,
        intake:            body.intake     || null,
        course_interest:   body.course_interest || null,
        career_goal:       body.career_goal     || null,
        destinations:      Array.isArray(body.destinations) ? body.destinations : [],
        budget:            body.budget     || null,
        funding:           body.funding    || null,
        parent_attending:  body.parent_attending || null,
        parent_name:       body.parent_name      || null,
        parent_mobile:     body.parent_mobile    || null,
        parent_profession: body.parent_profession || null,
        family_income:     body.family_income    || null,
      })

      if (!error) {
        return NextResponse.json({ reg_id })
      }

      // 23505 = unique_violation — reg_id collision, retry with fresh max
      if ((error as { code?: string }).code !== '23505') {
        throw error
      }
    }

    throw new Error('Could not allocate a unique registration ID after retries')
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Server error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
