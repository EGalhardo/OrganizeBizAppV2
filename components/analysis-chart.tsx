"use client"

import type React from "react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface AnalysisChartProps {
  title: string
  description: string
  data: any[]
  dataKeys: { name: string; color: string; type: "line" | "bar" }[]
  xAxisKey: string
}

export function AnalysisChart({ title, description, data, dataKeys, xAxisKey }: AnalysisChartProps) {
  const chartConfig = dataKeys.reduce((acc, key) => {
    acc[key.name] = {
      label: key.name,
      color: key.color,
    }
    return acc
  }, {} as Record<string, { label: string; color: string }>)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            {dataKeys.some(key => key.type === "bar") ? (
              <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={xAxisKey} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                {dataKeys.map((key) => (
                  <Bar key={key.name} dataKey={key.name} fill={key.color} name={key.name} />
                ))}
              </BarChart>
            ) : (
              <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={xAxisKey} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                {dataKeys.map((key) => (
                  <Line key={key.name} type="monotone" dataKey={key.name} stroke={key.color} name={key.name} />
                ))}
              </LineChart>
            )}
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
