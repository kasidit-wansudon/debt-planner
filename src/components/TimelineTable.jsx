import { useState } from 'react'

const FIRST = 24

export default function TimelineTable({ schedule }) {
  const [showAll, setShowAll] = useState(false)
  const rows = showAll ? schedule : schedule.slice(0, FIRST)
  const money = (n) => `${Math.round(n).toLocaleString()} บาท`

  return (
    <div>
      <div className="overflow-x-auto rounded-xl shadow">
        <table className="min-w-full border text-sm bg-white whitespace-nowrap">
          <thead>
            <tr className="bg-gray-100 text-left">
              {['เดือนที่', 'ยอดชำระรวม', 'ดอกเบี้ย', 'เงินต้น', 'ยอดหนี้คงเหลือ'].map((title) => (
                <th key={title} className="py-2 px-4">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((item, idx) => (
              <tr key={idx} className="border-t">
                <td className="py-2 px-4">{idx + 1}</td>
                <td className="py-2 px-4">{money(item.totalPayment)}</td>
                <td className="py-2 px-4 text-red-500">{money(item.interest)}</td>
                <td className="py-2 px-4">{money(item.principal)}</td>
                <td className="py-2 px-4">{money(item.remaining)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {schedule.length > FIRST && (
        <button type="button" className="mt-3 text-sm text-blue-600 hover:underline" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'ย่อตาราง' : `ดูทั้ง ${schedule.length} เดือน`}
        </button>
      )}
    </div>
  )
}
