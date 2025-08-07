"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  type BarProps,
  type LineProps,
  type PieProps,
} from "recharts"

import { cn } from "@/lib/utils"

const ChartContext = React.createContext<ChartContextProps | null>(null)

type ChartContextProps = {
  data: Record<string, any>[]
  categories: string[]
  index: string
  type: "bar" | "line" | "pie"
  colors: string[]
  yAxisDomain?: [number | string, number | string]
}

function ChartProvider({
  children,
  data,
  categories,
  index,
  type,
  colors,
  yAxisDomain,
}: { children: React.ReactNode } & ChartContextProps) {
  const value = {
    data,
    categories,
    index,
    type,
    colors,
    yAxisDomain,
  }
  return <ChartContext.Provider value={value}>{children}</ChartContext.Provider>
}

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) {
    throw new Error("useChart must be used within a ChartProvider")
  }
  return context
}

type ChartProps = {
  className?: string
  children?: React.ReactNode
} & ChartContextProps

function Chart({
  className,
  children,
  data,
  categories,
  index,
  type,
  colors,
  yAxisDomain,
}: ChartProps) {
  return (
    <ChartProvider
      data={data}
      categories={categories}
      index={index}
      type={type}
      colors={colors}
      yAxisDomain={yAxisDomain}
    >
      <div className={cn("h-[400px] w-full", className)}>{children}</div>
    </ChartProvider>
  )
}

type ChartContainerProps = {
  className?: string
}

function ChartContainer({ className, ...props }: ChartContainerProps) {
  const { data, type, yAxisDomain } = useChart()

  const ChartComponent =
    type === "bar" ? BarChart : type === "line" ? LineChart : PieChart

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ChartComponent data={data} className={className} {...props}>
        {type !== "pie" && <XAxis dataKey="name" />}
        {type !== "pie" && <YAxis domain={yAxisDomain} />}
        {props.children}
      </ChartComponent>
    </ResponsiveContainer>
  )
}

type ChartTooltipProps = {
  active?: boolean
  payload?: any[]
  label?: string
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 text-sm shadow-md">
        <p className="font-bold">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

type ChartLegendProps = {
  payload?: any[]
}

function ChartLegend({ payload }: ChartLegendProps) {
  return (
    <ul className="flex flex-wrap justify-center gap-4 p-4">
      {payload?.map((entry: any, index: number) => (
        <li key={`item-${index}`} className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-sm text-muted-foreground">{entry.value}</span>
        </li>
      ))}
    </ul>
  )
}

type ChartCrosshairProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  orientation?: "horizontal" | "vertical"
}

function ChartCrosshair({
  x,
  y,
  width,
  height,
  orientation = "vertical",
}: ChartCrosshairProps) {
  return (
    <rect
      x={orientation === "vertical" ? x : 0}
      y={orientation === "horizontal" ? y : 0}
      width={orientation === "vertical" ? width : "100%"}
      height={orientation === "horizontal" ? height : "100%"}
      fill="hsl(var(--muted))"
      className="opacity-20"
    />
  )
}

type ChartBarProps = BarProps

function ChartBar(props: ChartBarProps) {
  const { colors } = useChart()
  return <Bar fill={colors[0]} {...props} />
}

type ChartLineProps = LineProps

function ChartLine(props: ChartLineProps) {
  const { colors } = useChart()
  return <Line stroke={colors[0]} {...props} />
}

type ChartPieProps = PieProps

function ChartPie(props: ChartPieProps) {
  const { colors } = useChart()
  return <Pie fill={colors[0]} {...props} />
}

export {
  Chart,
  ChartContainer,
  ChartTooltip,
  ChartLegend,
  ChartCrosshair,
  ChartBar,
  ChartLine,
  ChartPie,
}
