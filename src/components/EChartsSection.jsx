import ReactEChartsCore from 'echarts-for-react/lib/core'
import * as echarts from 'echarts/core'
import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([LineChart, PieChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer])

export default function EChartsSection({ pieData, lineData, stackedData }) {
  return (
    <div className="grid md:grid-cols-2 gap-8">
      <ChartCard title="🔍 สัดส่วนหนี้ตามประเภท">
        <ReactEChartsCore echarts={echarts} notMerge option={pieData} style={{ height: 300 }} />
      </ChartCard>

      <ChartCard title="📉 แนวโน้มหนี้รวมรายเดือน">
        <ReactEChartsCore echarts={echarts} notMerge option={lineData} style={{ height: 300 }} />
      </ChartCard>

      <ChartCard title="💥 เงินต้น VS ดอกเบี้ย (ต่อเดือน)" className="md:col-span-2">
        <ReactEChartsCore echarts={echarts} notMerge option={stackedData} style={{ height: 400 }} />
      </ChartCard>
    </div>
  )
}

function ChartCard({ title, children, className }) {
  return (
    <div className={`bg-white shadow-md rounded-xl p-4 ${className || ''}`}>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      {children}
    </div>
  )
}
