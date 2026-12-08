import { supabaseAdmin } from '@/lib/supabase'
import PrintButton from '../PrintButton'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

const NAVY    = '#1A1A2E'
const GOLD    = '#B8975A'
const CRIMSON = '#8B1A2B'
const STEEL   = '#2B4B8C'
const FOREST  = '#2D6A4F'
const TEAL    = '#1B6CA8'

const DESTINATIONS = ['UK','USA','Canada','Australia','Germany','France','Dubai / UAE','Singapore','Malta','Hungary','Mauritius','India']
const ENGLISH_TESTS = ['Not Taken','Preparing - IELTS','Preparing - TOEFL','IELTS Done','TOEFL Done','PTE Done','SAT Done']
const INTAKES = ['Sep 27','Jan 28','Flexible']
const BUDGETS = ['< Rs.10 Lakh','Rs.10 - 20 Lakh','Rs.20 - 35 Lakh','Rs.35 - 50 Lakh','Rs.50 Lakh +']
const FUNDINGS = ['Self-Funded','Education Loan','Scholarship','Partial Loan + Self']

const INDIAN_UNIS = [
  'Amity University Punjab','Bennett University','Chandigarh University',
  'Chitkara University','Graphic Era University','IILM University',
  'JUIT - Jaypee Univ. of IT','Maharishi Markandeshwar Univ.',
  'Parul University','Shoolini University','Allied College - Hospitality',
]
const PREMIUM_UNIS = [
  'ECA Group - Australia','Fortrust Education - Australia','Carleton University - Canada',
  'Trinity Western - Canada','Trent University - Canada','UW Eau Claire - USA','Univ. of West London - UK',
]
const MID_UNIS = ['GBS Malta','GBS Dubai','ICN Business School - France','Schiller Univ - Germany']
const AFFORD_UNIS = ['KES College - Cyprus','Budapest Metropolitan Univ, Hungary','Study in Singapore','Study in Mauritius','MBBS Abroad']

const LOGO: Record<string,string> = {
  // Indian
  'Amity University Punjab': '/logos/amity-punjab.png',
  'Bennett University': '/logos/bennett.jpg',
  'Chandigarh University': '/logos/chandigarh.jpg',
  'Chitkara University': '/logos/chitkara.jpg',
  'Graphic Era University': '/logos/graphic-era.png',
  'IILM University': '/logos/iilm.jpg',
  'JUIT - Jaypee Univ. of IT': '/logos/juit.png',
  'Maharishi Markandeshwar Univ.': '/logos/mmu.png',
  'Parul University': '/logos/parul.jpg',
  'Allied College - Hospitality': '/logos/allied.png',
  'Shoolini University': '/logos/shoolini.png',
  // Premium
  'ECA Group - Australia': '/logos/eca.png',
  'Fortrust Education - Australia': '/logos/fortrust.jpg',
  'Carleton University - Canada': '/logos/carleton.png',
  'Trinity Western - Canada': '/logos/trinity-western.jpg',
  'Trent University - Canada': '/logos/trent.jpg',
  'UW Eau Claire - USA': '/logos/uw-eau-claire.png',
  'Univ. of West London - UK': '/logos/west-london.png',
  // Mid
  'GBS Malta': '/logos/gbs-malta.jpg',
  'GBS Dubai': '/logos/gbs-dubai.jpg',
  'ICN Business School - France': '/logos/icn.jpg',
  'Schiller Univ - Germany': '/logos/schiller.jpg',
  // Affordable
  'KES College - Cyprus': '/logos/kes-college.jpg',
  'Budapest Metropolitan Univ, Hungary': '/logos/budapest-metro.webp',
}

function SecHeader({ num, title, bg, ac }: { num: number; title: string; bg: string; ac: string }) {
  return (
    <div style={{background:bg,display:'flex',alignItems:'center',gap:8,padding:'7px 12px',marginBottom:6,marginTop:4}}>
      <div style={{width:3,background:ac,alignSelf:'stretch'}} />
      <span style={{background:ac,color:bg,fontSize:10,fontWeight:800,padding:'3px 9px',borderRadius:3}}>SECTION {num}</span>
      <span style={{color:'#fff',fontSize:14,fontWeight:700,letterSpacing:1}}>{title}</span>
    </div>
  )
}

function FieldRow({ label, value }: { label: string; value?: string }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:3,flex:1}}>
      <span style={{fontSize:10,color:'#666',fontWeight:600}}>{label}</span>
      <div style={{borderBottom:'1px solid #C8C0B0',minHeight:22,paddingBottom:4,fontSize:14,color:'#111'}}>{value || ''}</div>
    </div>
  )
}

function PillRow({ label, options, value, color }: { label:string; options:string[]; value?:string|string[]; color:string }) {
  const selected = Array.isArray(value) ? value : (value ? [value] : [])
  return (
    <div style={{marginBottom:9}}>
      <div style={{fontSize:10,fontWeight:700,color:'#333',marginBottom:5}}>{label}</div>
      <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
        {options.map(o => {
          const on = selected.includes(o)
          return (
            <span key={o} style={{
              fontSize:10,padding:'4px 11px',borderRadius:10,border:`0.7px solid ${color}`,
              background: on ? color : 'transparent',color: on ? '#fff' : color,
              display:'flex',alignItems:'center',gap:5,
            }}>
              <span style={{display:'inline-block',width:11,height:11,border:`0.7px solid ${color}`,background:'#fff',borderRadius:1,color: on ? color : 'transparent',fontSize:8,lineHeight:'11px',textAlign:'center'}}>
                {on ? 'v' : ''}
              </span>
              {o}
            </span>
          )
        })}
      </div>
    </div>
  )
}

function UniRow({ name, tier, color, shaded }: { name:string; tier:string; color:string; shaded:boolean }) {
  const bgMap: Record<string,string> = {indian:'#EEF5EE',premium:'#FDF3F3',mid:'#F3F5FD',afford:'#EEF5EE'}
  const logo = LOGO[name]
  return (
    <div style={{display:'flex',alignItems:'center',gap:7,padding:'5px 8px',background: shaded ? bgMap[tier] : '#fff',borderBottom:'0.3px solid #eee'}}>
      <span style={{display:'inline-block',width:3,background:color,alignSelf:'stretch',minHeight:16,flexShrink:0}} />
      <span style={{display:'inline-block',width:15,height:15,border:`0.8px solid ${color}`,borderRadius:2,background:'#fff',flexShrink:0}} />
      {logo
        ? <img src={logo} alt={name} style={{width:44,height:26,objectFit:'contain',flexShrink:0,background:'#fff',borderRadius:2,border:`0.5px solid ${color}44`,padding:'1px'}} />
        : <span style={{display:'inline-block',width:44,height:26,background:`${color}22`,borderRadius:2,flexShrink:0,border:`0.5px solid ${color}44`,fontSize:9,fontWeight:700,color,textAlign:'center',lineHeight:'26px'}}>
            {name.split(' ').map((w:string)=>w[0]).filter((c:string)=>/[A-Z]/.test(c)).slice(0,3).join('')}
          </span>
      }
      <span style={{fontSize:9.5,fontWeight:700,color:'#1A1A1A',flex:1,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>{name}</span>
    </div>
  )
}

type RegRow = {
  full_name:string; dob?:string; age?:string; mobile?:string; alt_mobile?:string;
  email?:string; city?:string; school_name?:string; current_class?:string; board?:string;
  stream?:string; subjects?:string; last_result_pct?:string; expected_pct?:string;
  english_test?:string; intake?:string; course_interest?:string; career_goal?:string;
  destinations?:string[]; budget?:string; funding?:string;
  parent_attending?:string; parent_name?:string; parent_mobile?:string;
  parent_profession?:string; family_income?:string;
  reg_id:string; created_at?:string;
}

export default async function PrintPage({ params }: { params: Promise<{ regId: string }> }) {
  const { regId } = await params
  const db = supabaseAdmin()
  const { data, error } = await db.from('disha_registrations').select('*').eq('reg_id', regId).single()
  if (error || !data) notFound()
  const r = data as RegRow

  const hdr1Style = {background:NAVY}
  const hdr2Style = {background:NAVY}

  return (
    <html>
    <head>
      <title>DISHA Registration - {r.full_name} ({r.reg_id})</title>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Helvetica, Arial, sans-serif; background: #f0f0f0; }
        @page { size: A4; margin: 0; }
        @media print {
          body { background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .page { page-break-after: always; box-shadow: none !important; }
          .page:last-child { page-break-after: auto; }
        }
        .page { width: 210mm; min-height: 297mm; background: #fff; margin: 10px auto; position: relative; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.15); }
        .no-print { position: fixed; bottom: 20px; right: 20px; z-index: 100; background: #2D6A4F; color: white; padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px; font-weight: 600; }
      `}</style>
    </head>
    <body>
      <PrintButton />

      <div className="page">
        <div style={hdr1Style}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 8mm 10px 6mm'}}>
            <img src="/disha-logo.webp" alt="DISHA" style={{height:120,width:'auto',objectFit:'contain',flexShrink:0}} />
            <div style={{textAlign:'center',flex:1}}>
              <div style={{color:'rgba(255,255,255,0.9)',fontSize:14,fontWeight:800,letterSpacing:2}}>STUDENT REGISTRATION FORM</div>
              <div style={{height:2,background:GOLD,width:40,margin:'4px auto 4px'}} />
              <div style={{color:'rgba(255,255,255,0.55)',fontSize:8,marginTop:2}}>Sapient Senior Secondary Public School, Pinjore  |  Strictly Confidential</div>
            </div>
            <img src="/sapient-logo.webp" alt="Sapient School" style={{height:76,width:'auto',objectFit:'contain',flexShrink:0}} />
          </div>
          <div style={{height:2,background:GOLD}} />
        </div>

        <div style={{padding:'4mm 8mm 10mm 6mm',fontSize:9}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:6,padding:'5px 10px',background:'#F5F4F0',borderRadius:4}}>
            <span style={{fontSize:11,color:'#555',fontWeight:600}}>Registration ID: <strong style={{color:NAVY}}>{r.reg_id}</strong></span>
            <span style={{fontSize:11,color:'#888'}}>{r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : ''}</span>
          </div>

          <SecHeader num={1} title="STUDENT DETAILS" bg={NAVY} ac={GOLD} />
          <div style={{display:'flex',gap:8,marginBottom:5}}><FieldRow label="Full Name" value={r.full_name} /></div>
          <div style={{display:'flex',gap:8,marginBottom:5}}>
            <FieldRow label="Date of Birth" value={r.dob} />
            <FieldRow label="Age" value={r.age} />
          </div>
          <div style={{display:'flex',gap:8,marginBottom:7}}>
            <FieldRow label="Email Address" value={r.email} />
            <FieldRow label="City / Town" value={r.city} />
            <FieldRow label="School Name" value={r.school_name} />
          </div>

          <SecHeader num={2} title="ACADEMIC PROFILE" bg="#1C3356" ac="#4A90D9" />
          <div style={{display:'flex',gap:8,marginBottom:5}}>
            <FieldRow label="Current Class" value={r.current_class} />
            <FieldRow label="Board" value={r.board} />
            <FieldRow label="Stream" value={r.stream} />
          </div>
          <div style={{display:'flex',gap:8,marginBottom:5}}>
            <FieldRow label="Last Result %" value={r.last_result_pct} />
            <FieldRow label="Expected Final %" value={r.expected_pct} />
          </div>
          <PillRow label="Preferred Intake" options={INTAKES} value={r.intake} color={TEAL} />

          <SecHeader num={3} title="STUDY INTEREST" bg="#1A3A28" ac="#5DBB8A" />
          <div style={{display:'flex',gap:8,marginBottom:5}}><FieldRow label="Primary Course / Field of Interest" value={r.course_interest} /></div>
          <div style={{display:'flex',gap:8,marginBottom:7}}><FieldRow label="Career Goal / Dream Job" value={r.career_goal} /></div>

          <SecHeader num={4} title="DESTINATION, BUDGET & FUNDING" bg={NAVY} ac={GOLD} />
          <PillRow label="Preferred Destination Country / Countries" options={DESTINATIONS} value={r.destinations} color={CRIMSON} />
          <div style={{display:'flex',gap:14,marginTop:4}}>
            <div style={{flex:1}}><PillRow label="Annual Budget (Tuition + Living)" options={BUDGETS} value={r.budget} color={STEEL} /></div>
            <div style={{flex:1}}><PillRow label="Funding Plan" options={FUNDINGS} value={r.funding} color={FOREST} /></div>
          </div>

          <SecHeader num={5} title="PARENT / GUARDIAN & CONSENT" bg="#1C3356" ac="#4A90D9" />
          <div style={{display:'flex',gap:14,alignItems:'flex-end',marginBottom:7}}>
            <div style={{flex:'0 0 auto'}}>
              <div style={{fontSize:10,fontWeight:700,color:'#333',marginBottom:5}}>Is a parent / guardian attending today?</div>
              <div style={{display:'flex',gap:5}}>
                {['Yes','No'].map(o => {
                  const on = r.parent_attending === o
                  return (
                    <span key={o} style={{fontSize:10,padding:'4px 11px',borderRadius:10,border:`0.7px solid ${NAVY}`,background:on?NAVY:'transparent',color:on?'#fff':NAVY,display:'flex',alignItems:'center',gap:5}}>
                      <span style={{display:'inline-block',width:11,height:11,border:`0.7px solid ${NAVY}`,background:'#fff',borderRadius:1,color:on?NAVY:'transparent',fontSize:8,lineHeight:'11px',textAlign:'center'}}>{on?'v':''}</span>
                      {o}
                    </span>
                  )
                })}
              </div>
            </div>
            <div style={{flex:1}}>
              <FieldRow label="Parent / Guardian Full Name" value={r.parent_name} />
            </div>
          </div>
          <div style={{display:'flex',gap:14,marginBottom:7}}>
            <div style={{flex:1}}><FieldRow label="Parent Profession" value={r.parent_profession} /></div>
            <div style={{flex:1}}><FieldRow label="Family Annual Income" value={r.family_income} /></div>
          </div>
          <div style={{border:`0.6px solid ${GOLD}`,borderRadius:4,padding:'6px 10px',background:'#FFF8EE',fontSize:8,color:'#555',marginBottom:7}}>
            I / We confirm the information above is accurate and consent to Sapient School and its authorised counseling partners contacting me / us for guidance and follow-up purposes.
          </div>
          <div style={{display:'flex',gap:8}}>
            <FieldRow label="Student Signature" value="" />
            <FieldRow label="Parent / Guardian Signature" value="" />
          </div>
        </div>

        <div style={{position:'absolute',bottom:0,left:0,right:0,background:NAVY,height:'7.5mm',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{height:0.6,background:GOLD,position:'absolute',top:0,left:0,right:0}} />
          <span style={{color:'rgba(255,255,255,0.65)',fontSize:5.5}}>DISHA - The Career Fair  |  Sapient Senior Secondary Public School, Pinjore  |  Page 1 of 2</span>
        </div>
      </div>

      <div className="page">
        <div style={hdr2Style}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 8mm 10px 6mm'}}>
            <img src="/disha-logo.webp" alt="DISHA" style={{height:120,width:'auto',objectFit:'contain',flexShrink:0}} />
            <div style={{textAlign:'center',flex:1}}>
              <div style={{color:'#fff',fontSize:18,fontWeight:900,lineHeight:'1',letterSpacing:1}}>UNIVERSITY VISIT PLANNER</div>
              <div style={{height:2,background:GOLD,width:60,margin:'4px auto 4px'}} />
              <div style={{color:'rgba(255,255,255,0.75)',fontSize:8,fontWeight:700,letterSpacing:1}}>COUNSELOR USE ONLY  |  Tick booths this student should visit</div>
            </div>
            <img src="/sapient-logo.webp" alt="Sapient School" style={{height:76,width:'auto',objectFit:'contain',flexShrink:0}} />
          </div>
          <div style={{height:2,background:GOLD}} />
        </div>

        <div style={{padding:'3mm 8mm 10mm 6mm',fontSize:8}}>
          <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:4}}>
            <span style={{fontSize:6.5,fontWeight:700,color:'#333'}}>TIER GUIDE:</span>
            {([[CRIMSON,'Premium / Competitive'],[STEEL,'Mid-Range'],[FOREST,'Affordable / Value']] as [string,string][]).map(([col,lbl])=>(
              <span key={lbl} style={{display:'flex',alignItems:'center',gap:4,fontSize:6}}>
                <span style={{display:'inline-block',width:9,height:9,background:col,borderRadius:2}} />{lbl}
              </span>
            ))}
          </div>
          <div style={{height:0.8,background:GOLD,marginBottom:4}} />

          <div style={{display:'flex',gap:5}}>
            <div style={{flex:'0 0 46%'}}>
              <div style={{background:FOREST,display:'flex',alignItems:'center',gap:6,padding:'4px 8px',marginBottom:1}}>
                <div style={{width:3,background:'rgba(255,255,255,0.3)',alignSelf:'stretch'}} />
                <span style={{color:'#fff',fontSize:9,fontWeight:700}}>INDIAN UNIVERSITIES</span>
              </div>
              {INDIAN_UNIS.map((nm,i) => <UniRow key={nm} name={nm} tier="indian" color={FOREST} shaded={i%2===0} />)}
            </div>
            <div style={{flex:1}}>
              <div style={{background:CRIMSON,display:'flex',alignItems:'center',gap:6,padding:'4px 8px',marginBottom:1}}>
                <div style={{width:3,background:'rgba(255,255,255,0.3)',alignSelf:'stretch'}} />
                <span style={{color:'#fff',fontSize:9,fontWeight:700}}>PREMIUM / COMPETITIVE</span>
              </div>
              {PREMIUM_UNIS.map((nm,i) => <UniRow key={nm} name={nm} tier="premium" color={CRIMSON} shaded={i%2===0} />)}
              <div style={{height:3}} />
              <div style={{background:STEEL,display:'flex',alignItems:'center',gap:6,padding:'4px 8px',marginBottom:1}}>
                <div style={{width:3,background:'rgba(255,255,255,0.3)',alignSelf:'stretch'}} />
                <span style={{color:'#fff',fontSize:9,fontWeight:700}}>MID-RANGE</span>
              </div>
              {MID_UNIS.map((nm,i) => <UniRow key={nm} name={nm} tier="mid" color={STEEL} shaded={i%2===0} />)}
              <div style={{height:3}} />
              <div style={{background:FOREST,display:'flex',alignItems:'center',gap:6,padding:'4px 8px',marginBottom:1}}>
                <div style={{width:3,background:'rgba(255,255,255,0.3)',alignSelf:'stretch'}} />
                <span style={{color:'#fff',fontSize:9,fontWeight:700}}>AFFORDABLE / VALUE</span>
              </div>
              {AFFORD_UNIS.map((nm,i) => <UniRow key={nm} name={nm} tier="afford" color={FOREST} shaded={i%2===0} />)}
            </div>
          </div>

          <div style={{marginTop:6,border:`0.5px solid ${GOLD}`,borderRadius:4,padding:'4px 8px',background:'#FFF8EE'}}>
            <span style={{fontSize:6.5,fontWeight:700,color:'#555'}}>Counselor Notes:</span>
            <div style={{height:16,borderBottom:'0.5px solid #DDD',marginTop:4}} />
            <div style={{height:16,borderBottom:'0.5px solid #DDD',marginTop:4}} />
          </div>
        </div>

        <div style={{position:'absolute',bottom:0,left:0,right:0,background:NAVY,height:'7.5mm',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{height:0.6,background:GOLD,position:'absolute',top:0,left:0,right:0}} />
          <span style={{color:'rgba(255,255,255,0.65)',fontSize:5.5}}>DISHA - The Career Fair  |  Sapient Senior Secondary Public School, Pinjore  |  Page 2 of 2</span>
        </div>
      </div>
    </body>
    </html>
  )
}
