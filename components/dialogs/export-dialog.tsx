"use client"

import React from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { FileSpreadsheet, FileText, X, Download, CheckCircle, Table, MessageCircle, Mail } from 'lucide-react'
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  moduleName: string // e.g., "Caixa", "Estoque", "Clientes"
}

export function ExportDialog({ open, onOpenChange, moduleName }: ExportDialogProps) {
  const [exportFormat, setExportFormat] = useState("csv")
  const [dateRange, setDateRange] = useState("all")
  const [selectedFormat, setSelectedFormat] = React.useState<"excel" | "pdf" | "csv" | "whatsapp" | "email" | null>(
    null,
  )

  const handleExport = () => {
    console.log(`Exportando ${moduleName} em formato ${exportFormat} para o período ${dateRange}`)
    // Lógica para iniciar o download do arquivo
    onOpenChange(false) // Fecha o diálogo após a exportação
  }

  const handleCancel = () => {
    onOpenChange(false)
    setSelectedFormat(null)
  }

  const formatOptions = [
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
      ringColor: "ring-green-200",
      hoverBorder: "hover:border-green-300",
      hoverBg: "hover:bg-green-50/30",
      buttonGradient: "from-green-500 to-emerald-600",
    },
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
      ringColor: "ring-red-200",
      hoverBorder: "hover:border-red-300",
      hoverBg: "hover:bg-red-50/30",
      buttonGradient: "from-red-500 to-rose-600",
    },
    {
      id: "csv" as const,
      title: "CSV (Comma Separated)",
      subtitle: "Formato .csv",
      description: "Formato simples e universal, compatível com qualquer sistema de planilhas",
      icon: Table,
      color: "orange",
      gradient: "from-orange-50 to-amber-50",
      iconBg: "from-orange-100 to-amber-100",
      textColor: "text-orange-700",
      iconColor: "text-orange-600",
      borderColor: "border-orange-500",
      ringColor: "ring-orange-200",
      hoverBorder: "hover:border-orange-300",
      hoverBg: "hover:bg-orange-50/30",
      buttonGradient: "from-orange-500 to-amber-600",
    },
    {
      id: "whatsapp" as const,
      title: "WhatsApp",
      subtitle: "Compartilhamento direto",
      description: "Envie o relatório diretamente via WhatsApp para contatos ou grupos",
      icon: MessageCircle,
      color: "emerald",
      gradient: "from-emerald-50 to-teal-50",
      iconBg: "from-emerald-100 to-teal-100",
      textColor: "text-emerald-700",
      iconColor: "text-emerald-600",
      borderColor: "border-emerald-500",
      ringColor: "ring-emerald-200",
      hoverBorder: "hover:border-emerald-300",
      hoverBg: "hover:bg-emerald-50/30",
      buttonGradient: "from-emerald-500 to-teal-600",
    },
    {
      id: "email" as const,
      title: "Email",
      subtitle: "Envio por email",
      description: "Envie o relatório por email com opções de personalização da mensagem",
      icon: Mail,
      color: "purple",
      gradient: "from-purple-50 to-violet-50",
      iconBg: "from-purple-100 to-violet-100",
      textColor: "text-purple-700",
      iconColor: "text-purple-600",
      borderColor: "border-purple-500",
      ringColor: "ring-purple-200",
      hoverBorder: "hover:border-purple-300",
      hoverBg: "hover:bg-purple-50/30",
      buttonGradient: "from-purple-500 to-violet-600",
    },
  ]

  const selectedOption = formatOptions.find((option) => option.id === selectedFormat)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] p-0 overflow-hidden border-0 shadow-2xl mx-auto">
        <DialogHeader>
          <DialogTitle>Exportar Dados de {moduleName}</DialogTitle>
          <DialogDescription>
            Selecione o formato e o período para exportar os dados de {moduleName}.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col max-h-[95vh] sm:max-h-[90vh]">
          {/* Header com Gradient - Responsive */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 sm:p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full -translate-y-12 sm:-translate-y-16 translate-x-12 sm:translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full translate-y-8 sm:translate-y-12 -translate-x-8 sm:-translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                  <Download className="w-6 h-6 sm:w-7 sm:h-7 text-gray-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold mb-1 truncate">Exportar Relatório</h2>
                  <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                    Selecione o formato ou método de compartilhamento desejado
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content - Scrollable */}
          <div className="flex-1 overflow-y-auto bg-white">
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              {/* Instruction Text */}
              <div className="text-center">
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed px-2">
                  Escolha como deseja exportar ou compartilhar o relatório atual. Cada opção oferece diferentes
                  funcionalidades.
                </p>
              </div>

              {/* Format Selection Cards */}
              <div className="space-y-4">
                <h3 className="text-sm sm:text-base font-semibold text-gray-800 mb-3 px-1">Opções de Exportação</h3>

                <div className="grid gap-3 sm:gap-4">
                  {formatOptions.map((option) => {
                    const Icon = option.icon
                    const isSelected = selectedFormat === option.id

                    return (
                      <div
                        key={option.id}
                        onClick={() => setSelectedFormat(option.id)}
                        className={`relative p-4 sm:p-5 rounded-lg sm:rounded-xl border-2 cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-lg ${
                          isSelected
                            ? `${option.borderColor} bg-gradient-to-br ${option.gradient} shadow-lg ring-2 ${option.ringColor}`
                            : `border-gray-200 ${option.hoverBorder} ${option.hoverBg}`
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
                            <CheckCircle className={`w-4 h-4 sm:w-5 sm:h-5 ${option.iconColor}`} />
                          </div>
                        )}

                        <div className="flex items-start gap-3 sm:gap-4">
                          <div
                            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
                              isSelected ? `bg-gradient-to-br ${option.iconBg} shadow-md` : "bg-gray-100"
                            }`}
                          >
                            <Icon
                              className={`w-6 h-6 sm:w-7 sm:h-7 transition-colors duration-300 ${
                                isSelected ? option.iconColor : "text-gray-600"
                              }`}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4
                              className={`font-semibold text-sm sm:text-base mb-1 transition-colors duration-300 truncate ${
                                isSelected ? option.textColor : "text-gray-700"
                              }`}
                            >
                              {option.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-gray-500 mb-2 truncate">{option.subtitle}</p>
                            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed line-clamp-2 sm:line-clamp-none">
                              {option.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Selected Format Summary */}
              {selectedFormat && selectedOption && (
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div
                      className={`w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg flex items-center justify-center bg-gradient-to-br ${selectedOption.iconBg} flex-shrink-0`}
                    >
                      <selectedOption.icon className={`w-3 h-3 sm:w-4 sm:h-4 ${selectedOption.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-medium text-gray-800 truncate">
                        Opção selecionada: {selectedOption.title}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 truncate">{selectedOption.subtitle}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Date Range Selection */}
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="dateRange" className="text-right">
                    Período
                  </Label>
                  <Select onValueChange={setDateRange} value={dateRange}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione o período" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todo o Período</SelectItem>
                      <SelectItem value="today">Hoje</SelectItem>
                      <SelectItem value="last7days">Últimos 7 Dias</SelectItem>
                      <SelectItem value="last30days">Últimos 30 Dias</SelectItem>
                      <SelectItem value="thisMonth">Este Mês</SelectItem>
                      <SelectItem value="lastMonth">Mês Passado</SelectItem>
                      <SelectItem value="thisYear">Este Ano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Footer com Botões Modernos - Responsive */}
          <div className="p-4 sm:p-6 bg-gray-50/50 border-t border-gray-100 flex-shrink-0">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-10 sm:h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-lg sm:rounded-xl font-semibold transition-all duration-200 bg-transparent text-sm sm:text-base"
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button
                onClick={handleExport}
                disabled={!selectedFormat}
                className={`flex-1 h-10 sm:h-12 rounded-lg sm:rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm sm:text-base ${
                  selectedOption
                    ? `bg-gradient-to-r ${selectedOption.buttonGradient} hover:opacity-90 text-white`
                    : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white"
                }`}
              >
                {selectedOption ? (
                  <selectedOption.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                ) : (
                  <Download className="w-4 h-4 mr-2 flex-shrink-0" />
                )}
                <span className="truncate">
                  {selectedFormat
                    ? selectedFormat === "whatsapp"
                      ? "Compartilhar via WhatsApp"
                      : selectedFormat === "email"
                        ? "Enviar por Email"
                        : "Exportar Relatório"
                    : "Selecione uma Opção"}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
