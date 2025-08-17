"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartTooltip } from "@/components/ui/chart"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"

interface AnalysisChartProps {
  title: string
  chartType: "single" | "comparison"
  chartColor: string
  chartStyle?: "area" | "bar" | "pie" | "line"
  className?: string
  style?: React.CSSProperties
  data?: any[]
  dataKeys?: {
    primary: string
    secondary?: string
    name: string
    primaryLabel?: string
    secondaryLabel?: string
  }
}

// Mock data generators (fallback quando não há dados específicos)
const generateAreaData = (color: string) => [
  { name: "Jan", value: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Fev", value: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Mar", value: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Abr", value: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Mai", value: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Jun", value: Math.floor(Math.random() * 5000) + 1000 },
]

const generateBarData = (color: string) => [
  { name: "Produto A", value: Math.floor(Math.random() * 100) + 20 },
  { name: "Produto B", value: Math.floor(Math.random() * 100) + 20 },
  { name: "Produto C", value: Math.floor(Math.random() * 100) + 20 },
  { name: "Produto D", value: Math.floor(Math.random() * 100) + 20 },
  { name: "Produto E", value: Math.floor(Math.random() * 100) + 20 },
]

const generatePieData = (color: string) => [
  { name: "Categoria A", value: Math.floor(Math.random() * 30) + 10, fill: color },
  {
    name: "Categoria B",
    value: Math.floor(Math.random() * 25) + 10,
    fill: color === "#10b981" ? "#059669" : "#dc2626",
  },
  {
    name: "Categoria C",
    value: Math.floor(Math.random() * 20) + 10,
    fill: color === "#10b981" ? "#047857" : "#b91c1c",
  },
  { name: "Categoria D", value: Math.floor(Math.random() * 15) + 5, fill: color === "#10b981" ? "#065f46" : "#991b1b" },
]

const generateLineData = (color: string) => [
  { name: "Seg", value: Math.floor(Math.random() * 3000) + 500, day: "Segunda-feira" },
  { name: "Ter", value: Math.floor(Math.random() * 3000) + 500, day: "Terça-feira" },
  { name: "Qua", value: Math.floor(Math.random() * 3000) + 500, day: "Quarta-feira" },
  { name: "Qui", value: Math.floor(Math.random() * 3000) + 500, day: "Quinta-feira" },
  { name: "Sex", value: Math.floor(Math.random() * 3000) + 500, day: "Sexta-feira" },
  { name: "Sáb", value: Math.floor(Math.random() * 3000) + 500, day: "Sábado" },
  { name: "Dom", value: Math.floor(Math.random() * 3000) + 500, day: "Domingo" },
]

const generateComparisonAreaData = () => [
  { name: "Jan", receitas: Math.floor(Math.random() * 5000) + 2000, despesas: Math.floor(Math.random() * 3000) + 1000 },
  { name: "Fev", receitas: Math.floor(Math.random() * 5000) + 2000, despesas: Math.floor(Math.random() * 3000) + 1000 },
  { name: "Mar", receitas: Math.floor(Math.random() * 5000) + 2000, despesas: Math.floor(Math.random() * 3000) + 1000 },
  { name: "Abr", receitas: Math.floor(Math.random() * 5000) + 2000, despesas: Math.floor(Math.random() * 3000) + 1000 },
  { name: "Mai", receitas: Math.floor(Math.random() * 5000) + 2000, despesas: Math.floor(Math.random() * 3000) + 1000 },
  { name: "Jun", receitas: Math.floor(Math.random() * 5000) + 2000, despesas: Math.floor(Math.random() * 3000) + 1000 },
]

const generateComparisonBarData = () => [
  { name: "Produto A", entrada: Math.floor(Math.random() * 100) + 30, saida: Math.floor(Math.random() * 80) + 10 },
  { name: "Produto B", entrada: Math.floor(Math.random() * 100) + 30, saida: Math.floor(Math.random() * 80) + 10 },
  { name: "Produto C", entrada: Math.floor(Math.random() * 100) + 30, saida: Math.floor(Math.random() * 80) + 10 },
  { name: "Produto D", entrada: Math.floor(Math.random() * 100) + 30, saida: Math.floor(Math.random() * 80) + 10 },
  { name: "Produto E", entrada: Math.floor(Math.random() * 100) + 30, saida: Math.floor(Math.random() * 80) + 10 },
]

const generateComparisonPieData = () => [
  { name: "Pagos", value: Math.floor(Math.random() * 60) + 40, fill: "#10b981" },
  { name: "Devedores", value: Math.floor(Math.random() * 40) + 20, fill: "#ef4444" },
]

const generateComparisonLineData = () => [
  {
    name: "Seg",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Segunda-feira",
  },
  {
    name: "Ter",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Terça-feira",
  },
  {
    name: "Qua",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Quarta-feira",
  },
  {
    name: "Qui",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Quinta-feira",
  },
  {
    name: "Sex",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Sexta-feira",
  },
  {
    name: "Sáb",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Sábado",
  },
  {
    name: "Dom",
    enviadas: Math.floor(Math.random() * 2000) + 500,
    recebidas: Math.floor(Math.random() * 2500) + 600,
    receita: Math.floor(Math.random() * 3000) + 800,
    despesa: Math.floor(Math.random() * 2000) + 400,
    day: "Domingo",
  },
]

const CustomTooltip = ({ active, payload, label, chartStyle, dataKeys }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-medium text-gray-800">{`${label}${payload[0]?.payload?.day ? ` - ${payload[0].payload.day}` : ""}`}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {`${getDataKeyLabel(entry.dataKey, dataKeys)}: ${formatValue(entry.value, entry.dataKey)}`}
          </p>
        ))}
      </div>
    )
  }
  return null
}

const getDataKeyLabel = (dataKey: string, dataKeys?: any) => {
  if (dataKeys) {
    if (dataKey === dataKeys.primary) return dataKeys.primaryLabel || dataKeys.primary
    if (dataKey === dataKeys.secondary) return dataKeys.secondaryLabel || dataKeys.secondary
  }

  const labels = {
    value: "Valor",
    receitas: "Receitas",
    despesas: "Despesas",
    entrada: "Entrada",
    saida: "Saída",
    enviadas: "Enviadas",
    recebidas: "Recebidas",
    receita: "Receita",
    despesa: "Despesa",
    vendas: "Vendas",
    devolucoes: "Devoluções",
    compras: "Compras",
    pagamentos: "Pagamentos",
    recebimentos: "Recebimentos",
    entradas: "Entradas",
    saidas: "Saídas",
  }
  return labels[dataKey] || dataKey
}

const formatValue = (value: number, dataKey: string) => {
  // Se for estoque (unidades), não formatar como moeda
  if (dataKey.includes("unidade") || dataKey === "entrada" || dataKey === "saida") {
    return `${value} unidades`
  }
  return `Kz ${value?.toLocaleString()}`
}

const PieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0]
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-medium text-gray-800">{data.name}</p>
        <p style={{ color: data.payload.fill }} className="text-sm">
          {`Valor: ${data.value}%`}
        </p>
      </div>
    )
  }
  return null
}

export function AnalysisChart({
  title,
  chartType,
  chartColor,
  chartStyle = "bar",
  className,
  style,
  data,
  dataKeys,
}: AnalysisChartProps) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const resizeTimeoutRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    // Suprimir erros ResizeObserver globalmente
    const originalError = console.error
    console.error = (...args) => {
      if (args[0]?.toString().includes("ResizeObserver loop completed")) {
        return
      }
      originalError.apply(console, args)
    }

    // Interceptar erros não capturados
    const handleError = (event: ErrorEvent) => {
      if (event.message.includes("ResizeObserver loop completed")) {
        event.preventDefault()
        event.stopPropagation()
        return false
      }
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.toString().includes("ResizeObserver loop completed")) {
        event.preventDefault()
        return false
      }
    }

    window.addEventListener("error", handleError)
    window.addEventListener("unhandledrejection", handleUnhandledRejection)

    // ResizeObserver com debounce
    let resizeObserver: ResizeObserver | null = null

    if (containerRef.current) {
      resizeObserver = new ResizeObserver((entries) => {
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current)
        }

        resizeTimeoutRef.current = setTimeout(() => {
          for (const entry of entries) {
            const { width, height } = entry.contentRect
            setDimensions({ width, height })
          }
        }, 100) // Debounce de 100ms
      })

      try {
        resizeObserver.observe(containerRef.current)
      } catch (error) {
        // Ignorar erros do ResizeObserver
      }
    }

    return () => {
      console.error = originalError
      window.removeEventListener("error", handleError)
      window.removeEventListener("unhandledrejection", handleUnhandledRejection)

      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current)
      }

      if (resizeObserver) {
        try {
          resizeObserver.disconnect()
        } catch (error) {
          // Ignorar erros na desconexão
        }
      }
    }
  }, [])

  const renderChart = () => {
    // Usar dados específicos se fornecidos, senão usar dados mockados
    const chartData = data || (chartType === "comparison" ? generateComparisonBarData() : generateBarData(chartColor))

    if (chartType === "comparison") {
      if (chartStyle === "area") {
        const areaData = data || generateComparisonAreaData()
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={300} minWidth={600}>
              <AreaChart data={areaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                <YAxis stroke="#666" />
                <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                <Area
                  type="monotone"
                  dataKey={dataKeys?.primary || "receitas"}
                  stackId="1"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey={dataKeys?.secondary || "despesas"}
                  stackId="2"
                  stroke="#ef4444"
                  fill="#ef4444"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )
      } else if (chartStyle === "bar") {
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={300} minWidth={600}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                <YAxis stroke="#666" />
                <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                <Bar dataKey={dataKeys?.primary || "entrada"} fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey={dataKeys?.secondary || "saida"} fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )
      } else if (chartStyle === "pie") {
        const pieData = data || generateComparisonPieData()
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={400} minWidth={700}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartTooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )
      } else if (chartStyle === "line") {
        const lineData = data || generateComparisonLineData()
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={300} minWidth={600}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                <YAxis stroke="#666" />
                <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                <Line
                  type="monotone"
                  dataKey={dataKeys?.primary || "enviadas"}
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: "#10b981", strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey={dataKeys?.secondary || "recebidas"}
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: "#ef4444", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )
      }
    } else {
      // Single chart
      if (chartStyle === "area") {
        const areaData = data || generateAreaData(chartColor)
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={300} minWidth={600}>
              <AreaChart data={areaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                <YAxis stroke="#666" />
                <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                <Area
                  type="monotone"
                  dataKey={dataKeys?.primary || "value"}
                  stroke={chartColor}
                  fill={chartColor}
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )
      } else if (chartStyle === "bar") {
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={300} minWidth={600}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                <YAxis stroke="#666" />
                <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                <Bar dataKey={dataKeys?.primary || "value"} fill={chartColor} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )
      } else if (chartStyle === "pie") {
        const pieData = data || generatePieData(chartColor)
        return (
          <div className="flex justify-center overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={400} minWidth={700}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartTooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )
      } else if (chartStyle === "line") {
        const lineData = data || generateLineData(chartColor)
        return (
          <div className="overflow-x-auto lg:overflow-x-visible pb-4" ref={containerRef}>
            <ResponsiveContainer width="100%" height={300} minWidth={600}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                <YAxis stroke="#666" />
                <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                <Line
                  type="monotone"
                  dataKey={dataKeys?.primary || "value"}
                  stroke={chartColor}
                  strokeWidth={2}
                  dot={{ fill: chartColor, strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: chartColor, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )
      }
    }
  }

  return (
    <Card className={className} style={style}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-800">{title}</CardTitle>
      </CardHeader>
      <CardContent>{renderChart()}</CardContent>
    </Card>
  )
}
