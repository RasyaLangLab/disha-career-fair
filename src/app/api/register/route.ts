import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    if (!body.full_name?.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 })
    }

    const db = supabaseAdmin()
    const { count } = await db
      .from('disha_registrations')
      .select('*', { count: 'exact', head: true })

    const num = String((count ?? 0) + 1).padStart(3, '0')
    const reg_id = `REG-2025-${num}`

    const { error } = await db.from('disha_registrations').insert({
      reg_id,
      full_name:        body.full_name,
      dob:              body.dob,
      age:              body.age,
      mobile:           body.mobile,
      alt_mobile:       body.alt_mobile,
      email:            body.email,
      city:             body.city,
      school_name:      body.school_name,
      current_class:    body.current_class,
      board:            body.board,
      stream:           body.stream,
      last_result_pct:  body.last_result_pct,
      expected_pct:     body.expected_pct,
      intake:           body.intake,
      course_interest:  body.course_interest,
      career_goal:      body.career_goal,
      destinations:     body.destinations ?? [],
      budget:           body.budget,
      funding:          body.funding,
      parent_attending: body.parent_attending,
      parent_name:      body.parent_name,
      parent_mobile:    body.parent_mobile,
      parent_profession: body.parent_profession,
      family_income:    body.family_income,
    })

    if (error) throw error

    return NextResponse.json({ reg_id })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Server error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
