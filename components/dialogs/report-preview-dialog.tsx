"use client"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { LucideImage, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "@/lib/utils"

interface ReportPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: string
  format: "excel" | "pdf"
  onConfirmExport: () => void
}

type ReportCategory = "caixa" | "estoque" | "clientes" | "fornecedores" | "pagamentos" | "transferencias"

const categoryConfig = {
  caixa: {
    title: "MÓDULO CAIXA",
    icon: LucideImage,
    color: "from-emerald-500 to-teal-600",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50",
    description:
      "Relatório completo de todas as transações de caixa incluindo receitas, despesas e movimentações financeiras.",
  },
  estoque: {
    title: "MÓDULO ESTOQUE",
    icon: LucideImage,
    color: "from-blue-500 to-indigo-600",
    textColor: "text-blue-700",
    bgColor: "bg-blue-50",
    description: "Relatório detalhado de movimentações de estoque incluindo entradas, saídas e controle de inventário.",
  },
  clientes: {
    title: "MÓDULO CLIENTES",
    icon: LucideImage,
    color: "from-purple-500 to-violet-600",
    textColor: "text-purple-700",
    bgColor: "bg-purple-50",
    description: "Relatório completo de transações com clientes incluindo vendas, pagamentos e status de crédito.",
  },
  fornecedores: {
    title: "MÓDULO FORNECEDORES",
    icon: LucideImage,
    color: "from-orange-500 to-red-600",
    textColor: "text-orange-700",
    bgColor: "bg-orange-50",
    description: "Relatório de transações com fornecedores incluindo compras, pagamentos e status de contas a pagar.",
  },
  pagamentos: {
    title: "MÓDULO PAGAMENTOS",
    icon: LucideImage,
    color: "from-teal-500 to-cyan-600",
    textColor: "text-teal-700",
    bgColor: "bg-teal-50",
    description:
      "Relatório de pagamentos diversos incluindo serviços públicos, impostos e outras obrigações financeiras.",
  },
  transferencias: {
    title: "MÓDULO TRANSFERÊNCIAS",
    icon: LucideImage,
    color: "from-indigo-500 to-purple-600",
    textColor: "text-indigo-700",
    bgColor: "bg-indigo-50",
    description: "Relatório de transferências bancárias incluindo movimentações internas e operações entre contas.",
  },
}

const previewImages: Record<string, string[]> = {
  caixa: ["/images/report-preview-caixa.jpg", "/images/report-summary-caixa.jpg"],
  estoque: ["/placeholder.svg?height=400&width=600"],
  clientes: ["/placeholder.svg?height=400&width=600"],
  fornecedores: ["/placeholder.svg?height=400&width=600"],
  transferencias: ["/placeholder.svg?height=400&width=600"],
  pagamentos: ["/placeholder.svg?height=400&width=600"],
}

export function ReportPreviewDialog({
  open,
  onOpenChange,
  category,
  format,
  onConfirmExport,
}: ReportPreviewDialogProps) {
  const [isZoomed, setIsZoomed] = useState(false)
  const config = categoryConfig[category as ReportCategory] || categoryConfig.caixa
  const imageUrls = previewImages[category] || ["/placeholder.svg?height=400&width=600"]

  const handleConfirmExport = () => {
    onConfirmExport()
    onOpenChange(false)
  }

  const toggleZoom = () => {
    setIsZoomed(!isZoomed)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[98vw] max-w-[98vw] sm:max-w-[600px] md:max-w-[90vw] lg:max-w-[85vw] xl:max-w-7xl h-[98vh] max-h-[98vh] sm:h-[95vh] sm:max-h-[95vh] p-6 overflow-hidden mx-auto bg-gradient-to-br from-slate-50 to-gray-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-800">Pré-visualização de Relatório</DialogTitle>
          <DialogDescription className="text-gray-600">
            Aqui está uma pré-visualização do seu relatório de {category} no formato {format.toUpperCase()}.
          </DialogDescription>
        </DialogHeader>
        <div className="relative my-4 flex flex-col justify-center items-center bg-gray-100 rounded-lg overflow-hidden flex-grow">
          {imageUrls && imageUrls.length > 0 ? (
            <>
              <div className="absolute top-2 right-2 z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleZoom}
                  className="bg-white/80 hover:bg-white"
                  aria-label={isZoomed ? "Diminuir imagem" : "Aumentar imagem"}
                >
                  {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
                </Button>
              </div>
              <div
                className={cn(
                  "w-full h-full flex flex-wrap justify-center items-center gap-4 p-2",
                  isZoomed ? "overflow-auto cursor-zoom-out" : "overflow-hidden cursor-zoom-in",
                )}
                onClick={toggleZoom}
              >
                {imageUrls.map((url, index) => (
                  <img
                    key={index}
                    src={url || "/placeholder.svg"}
                    alt={`Pré-visualização do relatório de ${category} - Parte ${index + 1}`}
                    className={cn(
                      "max-w-full h-auto object-contain transition-transform duration-300 ease-in-out",
                      isZoomed ? "scale-[1.5] origin-top-left" : "scale-100",
                      "flex-1 min-w-[300px] max-w-[calc(50%-1rem)]",
                    )}
                    style={{ maxHeight: isZoomed ? "none" : "400px" }}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="w-full h-64 flex items-center justify-center text-gray-400">
              <LucideImage className="w-12 h-12" />
              <span className="ml-2">Nenhuma pré-visualização disponível</span>
            </div>
          )}
        </div>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Cancelar
          </Button>
          <Button onClick={handleConfirmExport} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
            Confirmar Exportação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
