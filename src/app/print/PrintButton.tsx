'use client'
export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="no-print"
      style={{
        position:'fixed', bottom:'24px', right:'24px',
        background:'#2D6A4F', color:'#fff',
        border:'none', borderRadius:'12px',
        padding:'12px 24px', fontSize:'14px', fontWeight:700,
        cursor:'pointer', boxShadow:'0 4px 16px rgba(0,0,0,0.2)',
        zIndex:1000,
      }}
    >
      Print / Save PDF
    </button>
  )
}
