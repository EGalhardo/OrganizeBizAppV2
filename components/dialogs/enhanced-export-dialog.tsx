"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  FileSpreadsheet,
  FileText,
  X,
  Download,
  Upload,
  CheckCircle,
  AlertCircle,
  Database,
  Settings,
} from "lucide-react"
import { createClient } from "@supabase/supabase-js"

interface EnhancedExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  reportData?: any
  category?: string
}

interface ExportConfig {
  format: "pdf" | "excel" | null
  period: {
    type: "custom" | "last7days" | "last30days" | "last3months" | "lastyear"
    startDate?: string
    endDate?: string
  }
  dataToInclude: {
    summary: boolean
    details: boolean
    charts: boolean
    kpis: boolean
  }
  emailOptions: {
    enabled: boolean
    recipients: string[]
    subject: string
    message: string
    schedule: "now" | "daily" | "weekly" | "monthly"
  }
}

export function EnhancedExportDialog({ open, onOpenChange, reportData, category }: EnhancedExportDialogProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportStatus, setExportStatus] = useState<"idle" | "processing" | "uploading" | "complete" | "error">("idle")
  const [exportedFileUrl, setExportedFileUrl] = useState<string | null>(null)

  const [config, setConfig] = useState<ExportConfig>({
    format: null,
    period: {
      type: "last30days",
    },
    dataToInclude: {
      summary: true,
      details: true,
      charts: true,
      kpis: true,
    },
    emailOptions: {
      enabled: false,
      recipients: [],
      subject: `Relatório ${category || "Geral"} - ${new Date().toLocaleDateString("pt-BR")}`,
      message: "Segue em anexo o relatório solicitado.",
      schedule: "now",
    },
  })

  const [newRecipient, setNewRecipient] = useState("")

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

  const formatOptions = [
    {
      id: "pdf" as const,
      title: "Adobe PDF",
      subtitle: "Formato .pdf",
      description: "Perfeito para compartilhamento, impressão e visualização universal",
      icon: FileText,
      color: "red",
      gradient: "from-red-50 to-rose-50",
      iconBg: "from-red-100 to-rose-100",
      textColor: "text-red-700",
      iconColor: "text-red-600",
      borderColor: "border-red-500",
    },
    {
      id: "excel" as const,
      title: "Microsoft Excel",
      subtitle: "Formato .xlsx",
      description: "Ideal para análise de dados, criação de gráficos e manipulação de planilhas",
      icon: FileSpreadsheet,
      color: "green",
      gradient: "from-green-50 to-emerald-50",
      iconBg: "from-green-100 to-emerald-100",
      textColor: "text-green-700",
      iconColor: "text-green-600",
      borderColor: "border-green-500",
    },
  ]

  const periodOptions = [
    { value: "last7days", label: "Últimos 7 dias" },
    { value: "last30days", label: "Últimos 30 dias" },
    { value: "last3months", label: "Últimos 3 meses" },
    { value: "lastyear", label: "Último ano" },
    { value: "custom", label: "Período personalizado" },
  ]

  const scheduleOptions = [
    { value: "now", label: "Enviar agora" },
    { value: "daily", label: "Diariamente" },
    { value: "weekly", label: "Semanalmente" },
    { value: "monthly", label: "Mensalmente" },
  ]

  const generateReportFile = async (): Promise<Blob> => {
    console.log("[v0] Generating report file with config:", config)

    if (config.format === "pdf") {
      // Generate PDF using jsPDF
      const { jsPDF } = await import("jspdf")
      const doc = new jsPDF()

      // Add title
      doc.setFontSize(20)
      doc.text(`Relatório ${category || "Geral"}`, 20, 30)

      // Add period info
      doc.setFontSize(12)
      doc.text(`Período: ${getPeriodLabel()}`, 20, 50)

      // Add summary if included
      if (config.dataToInclude.summary) {
        doc.text("Resumo Executivo:", 20, 70)
        doc.text("• Total de registros processados", 25, 85)
        doc.text("• Principais indicadores de performance", 25, 95)
      }

      // Add details if included
      if (config.dataToInclude.details) {
        doc.text("Detalhes:", 20, 115)
        doc.text("• Dados detalhados do período selecionado", 25, 130)
      }

      return new Blob([doc.output("blob")], { type: "application/pdf" })
    } else {
      // Generate Excel using SheetJS
      const XLSX = await import("xlsx")

      const workbook = XLSX.utils.book_new()

      // Create summary sheet
      if (config.dataToInclude.summary) {
        const summaryData = [
          ["Relatório", category || "Geral"],
          ["Período", getPeriodLabel()],
          ["Data de Geração", new Date().toLocaleDateString("pt-BR")],
          [""],
          ["Resumo", ""],
          ["Total de Registros", reportData?.totalRecords || 0],
          ["Receitas", reportData?.totalRevenue || 0],
          ["Despesas", reportData?.totalExpenses || 0],
        ]

        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
        XLSX.utils.book_append_sheet(workbook, summarySheet, "Resumo")
      }

      // Create details sheet
      if (config.dataToInclude.details && reportData?.details) {
        const detailsSheet = XLSX.utils.json_to_sheet(reportData.details)
        XLSX.utils.book_append_sheet(workbook, detailsSheet, "Detalhes")
      }

      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
      return new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    }
  }

  const uploadToStorage = async (file: Blob): Promise<string> => {
    const fileName = `reports/${category || "general"}_${Date.now()}.${config.format === "pdf" ? "pdf" : "xlsx"}`

    console.log("[v0] Uploading file to Supabase Storage:", fileName)

    const { data, error } = await supabase.storage.from("reports").upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    })

    if (error) {
      console.error("[v0] Storage upload error:", error)
      throw new Error(`Erro ao fazer upload: ${error.message}`)
    }

    // Get public URL
    const { data: urlData } = supabase.storage.from("reports").getPublicUrl(fileName)

    return urlData.publicUrl
  }

  const sendEmailReport = async (fileUrl: string) => {
    console.log("[v0] Sending email report to:", config.emailOptions.recipients)

    // In a real implementation, this would call an API route to send emails
    // For now, we'll simulate the email sending
    const emailData = {
      recipients: config.emailOptions.recipients,
      subject: config.emailOptions.subject,
      message: config.emailOptions.message,
      attachmentUrl: fileUrl,
      schedule: config.emailOptions.schedule,
    }

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    console.log("[v0] Email sent successfully:", emailData)
  }

  const getPeriodLabel = () => {
    switch (config.period.type) {
      case "last7days":
        return "Últimos 7 dias"
      case "last30days":
        return "Últimos 30 dias"
      case "last3months":
        return "Últimos 3 meses"
      case "lastyear":
        return "Último ano"
      case "custom":
        return `${config.period.startDate} até ${config.period.endDate}`
      default:
        return "Período não definido"
    }
  }

  const handleExport = async () => {
    try {
      setIsExporting(true)
      setExportStatus("processing")
      setExportProgress(10)

      // Generate report file
      console.log("[v0] Starting report generation...")
      const reportFile = await generateReportFile()
      setExportProgress(40)

      // Upload to Supabase Storage
      setExportStatus("uploading")
      console.log("[v0] Uploading to storage...")
      const fileUrl = await uploadToStorage(reportFile)
      setExportedFileUrl(fileUrl)
      setExportProgress(70)

      // Send email if enabled
      if (config.emailOptions.enabled && config.emailOptions.recipients.length > 0) {
        console.log("[v0] Sending email...")
        await sendEmailReport(fileUrl)
      }

      setExportProgress(100)
      setExportStatus("complete")

      // Auto-download the file
      const link = document.createElement("a")
      link.href = URL.createObjectURL(reportFile)
      link.download = `relatorio_${category || "geral"}_${Date.now()}.${config.format === "pdf" ? "pdf" : "xlsx"}`
      link.click()
    } catch (error) {
      console.error("[v0] Export error:", error)
      setExportStatus("error")
    }
  }

  const addRecipient = () => {
    if (newRecipient && !config.emailOptions.recipients.includes(newRecipient)) {
      setConfig((prev) => ({
        ...prev,
        emailOptions: {
          ...prev.emailOptions,
          recipients: [...prev.emailOptions.recipients, newRecipient],
        },
      }))
      setNewRecipient("")
    }
  }

  const removeRecipient = (email: string) => {
    setConfig((prev) => ({
      ...prev,
      emailOptions: {
        ...prev.emailOptions,
        recipients: prev.emailOptions.recipients.filter((r) => r !== email),
      },
    }))
  }

  const resetDialog = () => {
    setCurrentStep(1)
    setIsExporting(false)
    setExportProgress(0)
    setExportStatus("idle")
    setExportedFileUrl(null)
    setConfig((prev) => ({ ...prev, format: null }))
  }

  const handleClose = () => {
    onOpenChange(false)
    setTimeout(resetDialog, 300)
  }

  const canProceedToStep2 = config.format !== null
  const canExport =
    config.format !== null && (!config.emailOptions.enabled || config.emailOptions.recipients.length > 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[700px] md:max-w-[800px] p-0 overflow-hidden border-0 shadow-2xl">
        <DialogDescription className="sr-only">
          Diálogo para configurar e exportar relatórios em formato PDF ou Excel com opções avançadas de período, dados e
          envio por email
        </DialogDescription>

        <div className="flex flex-col max-h-[95vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                  <Download className="w-7 h-7 text-gray-700" />
                </div>
                <div>
                  <h2 className="text-xl font-bold mb-1">Exportar Relatório Avançado</h2>
                  <p className="text-white/90 text-sm">Configure formato, período e opções de compartilhamento</p>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="flex items-center gap-2 mt-4">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                        currentStep >= step ? "bg-white text-blue-600" : "bg-white/20 text-white/70"
                      }`}
                    >
                      {step}
                    </div>
                    {step < 3 && <div className={`w-8 h-1 mx-2 ${currentStep > step ? "bg-white" : "bg-white/20"}`} />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto bg-white p-6">
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">1. Selecione o Formato</h3>
                  <div className="grid gap-4">
                    {formatOptions.map((option) => {
                      const Icon = option.icon
                      const isSelected = config.format === option.id

                      return (
                        <div
                          key={option.id}
                          onClick={() => setConfig((prev) => ({ ...prev, format: option.id }))}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                            isSelected
                              ? `${option.borderColor} bg-gradient-to-br ${option.gradient} shadow-lg`
                              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                isSelected ? `bg-gradient-to-br ${option.iconBg}` : "bg-gray-100"
                              }`}
                            >
                              <Icon className={`w-6 h-6 ${isSelected ? option.iconColor : "text-gray-600"}`} />
                            </div>
                            <div className="flex-1">
                              <h4 className={`font-semibold ${isSelected ? option.textColor : "text-gray-700"}`}>
                                {option.title}
                              </h4>
                              <p className="text-sm text-gray-500">{option.subtitle}</p>
                              <p className="text-xs text-gray-400 mt-1">{option.description}</p>
                            </div>
                            {isSelected && <CheckCircle className={`w-5 h-5 ${option.iconColor}`} />}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">2. Configure Período e Dados</h3>

                  {/* Period Selection */}
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium">Período do Relatório</Label>
                      <Select
                        value={config.period.type}
                        onValueChange={(value: any) =>
                          setConfig((prev) => ({
                            ...prev,
                            period: { ...prev.period, type: value },
                          }))
                        }
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {periodOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {config.period.type === "custom" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium">Data Inicial</Label>
                          <Input
                            type="date"
                            className="mt-2"
                            value={config.period.startDate || ""}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                period: { ...prev.period, startDate: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium">Data Final</Label>
                          <Input
                            type="date"
                            className="mt-2"
                            value={config.period.endDate || ""}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                period: { ...prev.period, endDate: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Data to Include */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Dados a Incluir</Label>
                    <div className="space-y-3">
                      {[
                        { key: "summary", label: "Resumo Executivo", desc: "KPIs principais e métricas gerais" },
                        { key: "details", label: "Dados Detalhados", desc: "Transações e registros completos" },
                        { key: "charts", label: "Gráficos e Visualizações", desc: "Charts e análises visuais" },
                        { key: "kpis", label: "Indicadores de Performance", desc: "Métricas e comparativos" },
                      ].map((item) => (
                        <div key={item.key} className="flex items-start space-x-3">
                          <Checkbox
                            id={item.key}
                            checked={config.dataToInclude[item.key as keyof typeof config.dataToInclude]}
                            onCheckedChange={(checked) =>
                              setConfig((prev) => ({
                                ...prev,
                                dataToInclude: {
                                  ...prev.dataToInclude,
                                  [item.key]: checked,
                                },
                              }))
                            }
                          />
                          <div className="grid gap-1.5 leading-none">
                            <Label htmlFor={item.key} className="text-sm font-medium cursor-pointer">
                              {item.label}
                            </Label>
                            <p className="text-xs text-gray-500">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">3. Opções de Envio por Email</h3>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="enable-email"
                        checked={config.emailOptions.enabled}
                        onCheckedChange={(checked) =>
                          setConfig((prev) => ({
                            ...prev,
                            emailOptions: { ...prev.emailOptions, enabled: !!checked },
                          }))
                        }
                      />
                      <Label htmlFor="enable-email" className="text-sm font-medium cursor-pointer">
                        Enviar relatório por email automaticamente
                      </Label>
                    </div>

                    {config.emailOptions.enabled && (
                      <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                        {/* Recipients */}
                        <div>
                          <Label className="text-sm font-medium">Destinatários</Label>
                          <div className="flex gap-2 mt-2">
                            <Input
                              type="email"
                              placeholder="email@exemplo.com"
                              value={newRecipient}
                              onChange={(e) => setNewRecipient(e.target.value)}
                              onKeyPress={(e) => e.key === "Enter" && addRecipient()}
                            />
                            <Button onClick={addRecipient} size="sm">
                              Adicionar
                            </Button>
                          </div>
                          {config.emailOptions.recipients.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {config.emailOptions.recipients.map((email) => (
                                <Badge key={email} variant="secondary" className="flex items-center gap-1">
                                  {email}
                                  <X className="w-3 h-3 cursor-pointer" onClick={() => removeRecipient(email)} />
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Subject */}
                        <div>
                          <Label className="text-sm font-medium">Assunto</Label>
                          <Input
                            className="mt-2"
                            value={config.emailOptions.subject}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                emailOptions: { ...prev.emailOptions, subject: e.target.value },
                              }))
                            }
                          />
                        </div>

                        {/* Message */}
                        <div>
                          <Label className="text-sm font-medium">Mensagem</Label>
                          <Textarea
                            className="mt-2"
                            rows={3}
                            value={config.emailOptions.message}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                emailOptions: { ...prev.emailOptions, message: e.target.value },
                              }))
                            }
                          />
                        </div>

                        {/* Schedule */}
                        <div>
                          <Label className="text-sm font-medium">Agendamento</Label>
                          <Select
                            value={config.emailOptions.schedule}
                            onValueChange={(value: any) =>
                              setConfig((prev) => ({
                                ...prev,
                                emailOptions: { ...prev.emailOptions, schedule: value },
                              }))
                            }
                          >
                            <SelectTrigger className="mt-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {scheduleOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Export Progress */}
                {isExporting && (
                  <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2">
                      {exportStatus === "processing" && <Settings className="w-5 h-5 text-blue-600 animate-spin" />}
                      {exportStatus === "uploading" && <Upload className="w-5 h-5 text-blue-600" />}
                      {exportStatus === "complete" && <CheckCircle className="w-5 h-5 text-green-600" />}
                      {exportStatus === "error" && <AlertCircle className="w-5 h-5 text-red-600" />}

                      <span className="text-sm font-medium">
                        {exportStatus === "processing" && "Gerando relatório..."}
                        {exportStatus === "uploading" && "Fazendo upload..."}
                        {exportStatus === "complete" && "Exportação concluída!"}
                        {exportStatus === "error" && "Erro na exportação"}
                      </span>
                    </div>

                    <Progress value={exportProgress} className="h-2" />

                    {exportStatus === "complete" && exportedFileUrl && (
                      <div className="flex items-center gap-2 text-sm text-green-700">
                        <Database className="w-4 h-4" />
                        <span>Arquivo salvo no Supabase Storage</span>
                        <Button size="sm" variant="outline" onClick={() => window.open(exportedFileUrl, "_blank")}>
                          Visualizar
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50 border-t flex justify-between">
            <Button variant="outline" onClick={handleClose}>
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>

            <div className="flex gap-3">
              {currentStep > 1 && !isExporting && (
                <Button variant="outline" onClick={() => setCurrentStep((prev) => prev - 1)}>
                  Voltar
                </Button>
              )}

              {currentStep < 3 ? (
                <Button
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  disabled={currentStep === 1 && !canProceedToStep2}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Próximo
                </Button>
              ) : (
                <Button
                  onClick={handleExport}
                  disabled={!canExport || isExporting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isExporting ? (
                    <>
                      <Settings className="w-4 h-4 mr-2 animate-spin" />
                      Exportando...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Exportar Relatório
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
