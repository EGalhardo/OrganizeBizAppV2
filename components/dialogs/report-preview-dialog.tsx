"use client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AnalysisChart } from "@/components/analysis-chart"
import { AnimatedCounter } from "@/components/animated-counter"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart, LineChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TrendingUp, TrendingDown, DollarSign, CreditCard, Wallet, FileText, Package, Users, Truck, ArrowUpDown } from 'lucide-react'
import { cn } from "@/lib/utils"
import Image from "next/image" // Import Image component

interface ReportPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  reportData: {
    title: string
    period: string
    summary: string
    sections: {
      title: string
      content: string
      tableData?: { headers: string[]; rows: string[][] }
      chartData?: {
        type: 'bar' | 'line'
        data: any[]
        dataKeys: { name: string; color: string }[]
        xAxisKey: string
      }
    }[]
  } | null
}

export function ReportPreviewDialog({ open, onOpenChange, reportData }: ReportPreviewDialogProps) {
  if (!reportData) return null

  const { title, period, summary, sections } = reportData

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Pré-visualização do Relatório: {title}</DialogTitle>
          <DialogDescription>
            Verifique o conteúdo do relatório antes de exportar ou compartilhar.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1 p-4 border rounded-md">
          <div className="p-6 bg-white text-gray-900">
            <h1 className="text-3xl font-bold text-center mb-2">{title}</h1>
            <p className="text-center text-gray-600 mb-6">Período: {period}</p>

            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-3">Resumo Executivo</h2>
              <p className="text-gray-700 leading-relaxed">{summary}</p>
            </div>

            {sections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="mb-8">
                <h2 className="text-xl font-semibold mb-3">{section.title}</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{section.content}</p>

                {section.tableData && (
                  <div className="overflow-x-auto mb-4">
                    <Table className="min-w-full border">
                      <TableHeader>
                        <TableRow className="bg-gray-100">
                          {section.tableData.headers.map((header, hIndex) => (
                            <TableHead key={hIndex}>{header}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {section.tableData.rows.map((row, rIndex) => (
                          <TableRow key={rIndex}>
                            {row.map((cell, cIndex) => (
                              <TableCell key={cIndex}>{cell}</TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {section.chartData && (
                  <div className="h-[300px] w-full">
                    <ChartContainer
                      config={section.chartData.dataKeys.reduce((acc, key) => {
                        acc[key.name] = { label: key.name, color: key.color }
                        return acc
                      }, {} as Record<string, { label: string; color: string }>)}
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        {section.chartData.type === 'bar' ? (
                          <BarChart data={section.chartData.data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={section.chartData.xAxisKey} />
                            <YAxis />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            {section.chartData.dataKeys.map((key) => (
                              <Bar key={key.name} dataKey={key.name} fill={key.color} />
                            ))}
                          </BarChart>
                        ) : (
                          <LineChart data={section.chartData.data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={section.chartData.xAxisKey} />
                            <YAxis />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            {section.chartData.dataKeys.map((key) => (
                              <Line key={key.name} type="monotone" dataKey={key.name} stroke={key.color} />
                            ))}
                          </LineChart>
                        )}
                      </ResponsiveContainer>
                    </ChartContainer>
                  </div>
                )}
                {sectionIndex < sections.length - 1 && <Separator className="my-8" />}
              </div>
            ))}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
          <Button>Exportar PDF</Button>
          <Button>Imprimir</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
