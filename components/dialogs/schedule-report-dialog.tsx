"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Calendar, Clock, FileText } from "lucide-react"
import { type ReportFilters, saveScheduledReport } from "@/lib/supabase-reports"

interface ScheduleReportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: ReportFilters
  onScheduled: () => void
}

export function ScheduleReportDialog({ open, onOpenChange, filters, onScheduled }: ScheduleReportDialogProps) {
  const [reportName, setReportName] = useState("")
  const [format, setFormat] = useState<"excel" | "pdf">("excel")
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">("weekly")
  const [isActive, setIsActive] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  const handleSchedule = async () => {
    if (!reportName.trim()) return

    setIsLoading(true)
    try {
      // Calcular próxima execução baseada na frequência
      const now = new Date()
      const nextRun = new Date(now)

      switch (frequency) {
        case "daily":
          nextRun.setDate(now.getDate() + 1)
          break
        case "weekly":
          nextRun.setDate(now.getDate() + 7)
          break
        case "monthly":
          nextRun.setMonth(now.getMonth() + 1)
          break
      }

      await saveScheduledReport({
        name: reportName,
        filters,
        format,
        frequency,
        nextRun: nextRun.toISOString(),
        isActive,
      })

      onScheduled()
      onOpenChange(false)
      setReportName("")
    } catch (error) {
      console.error("Erro ao agendar relatório:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Agendar Relatório
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reportName">Nome do Relatório</Label>
            <Input
              id="reportName"
              placeholder="Ex: Relatório Mensal de Vendas"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Formato</Label>
              <Select value={format} onValueChange={(value: "excel" | "pdf") => setFormat(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                  <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Frequência</Label>
              <Select value={frequency} onValueChange={(value: "daily" | "weekly" | "monthly") => setFrequency(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Diário</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                  <SelectItem value="monthly">Mensal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Ativo</Label>
              <p className="text-sm text-gray-500">Executar automaticamente</p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button
              onClick={handleSchedule}
              disabled={!reportName.trim() || isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? <Clock className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
              Agendar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
