"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartTooltip } from "@/components/ui/chart"
import { Button } from "@/components/ui/button"
import { RefreshCw, AlertCircle } from "lucide-react"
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
  }
  useHourlyData?: boolean
}

const generateHourlyAreaData = (color: string) =>
  Array.from({ length: 24 }, (_, i) => ({
    name: `${i}h`,
    value: Math.floor(Math.random() * 5000) + 1000,
    hour: `${i}:00`,
  }))

const generateHourlyComparisonAreaData = () =>
  Array.from({ length: 24 }, (_, i) => ({
    name: `${i}h`,
    receitas: Math.floor(Math.random() * 5000) + 2000,
    despesas: Math.floor(Math.random() * 3000) + 1000,
    hour: `${i}:00`,
  }))

const generateHourlyLineData = (color: string) =>
  Array.from({ length: 24 }, (_, i) => ({
    name: `${i}h`,
    value: Math.floor(Math.random() * 3000) + 500,
    hour: `${i}:00`,
  }))

const generateHourlyComparisonLineData = () =>
  Array.from({ length: 24 }, (_, i) => ({
    name: `${i}h`,
    receitas: Math.floor(Math.random() * 3000) + 800,
    despesas: Math.floor(Math.random() * 2000) + 400,
    hour: `${i}:00`,
  }))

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
        <p className="font-medium text-gray-800">{`${label}${payload[0]?.payload?.day ? ` - ${payload[0].payload.day}` : payload[0]?.payload?.hour ? ` - ${payload[0].payload.hour}` : ""}`}</p>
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
  return (labels as Record<string, string>)[dataKey] || dataKey
}

const formatValue = (value: number, dataKey: string) => {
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

const ChartSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
    <div className="h-64 bg-gray-200 rounded"></div>
  </div>
)

const ChartError = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex flex-col items-center justify-center h-64 text-gray-500">
    <AlertCircle className="h-12 w-12 mb-4" />
    <p className="text-sm mb-4">Erro ao carregar gráfico</p>
    <Button onClick={onRetry} variant="outline" size="sm">
      <RefreshCw className="h-4 w-4 mr-2" />
      Tentar novamente
    </Button>
  </div>
)

const useDebounce = (callback: () => void, delay: number) => {
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null)

  return useCallback(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
    const timer = setTimeout(callback, delay)
    setDebounceTimer(timer)
  }, [callback, delay, debounceTimer])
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
  useHourlyData = false,
}: AnalysisChartProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 })
  const [retryCount, setRetryCount] = useState(0)
  // Em ecrãs estreitos os rótulos das pizzas mostram só a percentagem (cabem no gráfico)
  const compacto = containerDimensions.width > 0 && containerDimensions.width < 480
  const rotuloPizza = compacto
    ? ({ percent }: any) => `${Math.round(percent * 100)}%`
    : ({ name, value }: any) => `${name}: ${value}%`

  const handleResize = useCallback(() => {
    try {
      const container = document.querySelector(`[data-chart-id="${title}"]`)
      if (container) {
        const rect = container.getBoundingClientRect()
        setContainerDimensions({ width: rect.width, height: rect.height })
      }
    } catch (error) {
      console.log("[v0] Resize error caught:", error)
    }
  }, [title])

  const debouncedResize = useDebounce(handleResize, 150)

  useEffect(() => {
    const initializeChart = async () => {
      try {
        setIsLoading(true)
        setHasError(false)

        await new Promise((resolve) => setTimeout(resolve, 150))

        const container = document.querySelector(`[data-chart-id="${title}"]`)
        if (container) {
          const rect = container.getBoundingClientRect()
          if (rect.width > 0 && rect.height > 0) {
            setContainerDimensions({ width: rect.width, height: rect.height })
            setShouldRender(true)
          } else {
            setTimeout(() => setRetryCount((prev) => prev + 1), 100)
            return
          }
        }

        setIsLoading(false)
      } catch (error) {
        console.log("[v0] Chart initialization error:", error)
        setHasError(true)
        setIsLoading(false)
      }
    }

    initializeChart()
  }, [title, retryCount])

  useEffect(() => {
    window.addEventListener("resize", debouncedResize)
    return () => {
      window.removeEventListener("resize", debouncedResize)
    }
  }, [debouncedResize])

  const handleRetry = useCallback(() => {
    setRetryCount((prev) => prev + 1)
    setShouldRender(false)
    setHasError(false)
  }, [])

  const renderChart = () => {
    if (!shouldRender || containerDimensions.width === 0) {
      return <ChartSkeleton />
    }

    try {
      let chartData
      if (useHourlyData) {
        if (chartType === "comparison") {
          chartData =
            data || (chartStyle === "area" ? generateHourlyComparisonAreaData() : generateHourlyComparisonLineData())
        } else {
          chartData =
            data || (chartStyle === "area" ? generateHourlyAreaData(chartColor) : generateHourlyLineData(chartColor))
        }
      } else {
        chartData = data || (chartType === "comparison" ? generateComparisonBarData() : generateBarData(chartColor))
      }

      if (chartType === "comparison") {
        if (chartStyle === "area") {
          const areaData = useHourlyData
            ? data || generateHourlyComparisonAreaData()
            : data || generateComparisonAreaData()
          return (
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={250}>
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
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={250}>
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
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={400} minWidth={0} minHeight={350}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={compacto ? "56%" : "62%"}
                    dataKey="value"
                    label={rotuloPizza}
                    labelLine={!compacto}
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
          const lineData = useHourlyData
            ? data || generateHourlyComparisonLineData()
            : data || generateComparisonLineData()
          return (
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={250}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey={dataKeys?.name || "name"} stroke="#666" />
                  <YAxis stroke="#666" />
                  <ChartTooltip content={<CustomTooltip chartStyle={chartStyle} dataKeys={dataKeys} />} />
                  <Line
                    type="monotone"
                    dataKey={dataKeys?.primary || "receitas"}
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#10b981", strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey={dataKeys?.secondary || "despesas"}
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
        if (chartStyle === "area") {
          const areaData = useHourlyData
            ? data || generateHourlyAreaData(chartColor)
            : data || generateAreaData(chartColor)
          return (
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={250}>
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
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={250}>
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
            <div className="flex justify-center overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={400} minWidth={0} minHeight={350}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={compacto ? "56%" : "62%"}
                    dataKey="value"
                    label={rotuloPizza}
                    labelLine={!compacto}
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
          const lineData = useHourlyData
            ? data || generateHourlyLineData(chartColor)
            : data || generateLineData(chartColor)
          return (
            <div className="overflow-x-auto lg:overflow-x-visible pb-4">
              <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={250}>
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
    } catch (error) {
      console.log("[v0] Chart rendering error:", error)
      setHasError(true)
      return <ChartError onRetry={handleRetry} />
    }
  }

  return (
    <Card className={className} style={style} data-chart-id={title}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-800">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? <ChartSkeleton /> : hasError ? <ChartError onRetry={handleRetry} /> : renderChart()}
      </CardContent>
    </Card>
  )
}
