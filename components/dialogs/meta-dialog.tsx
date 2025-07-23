"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  CalendarIcon,
  TrendingUp,
  Package,
  Users,
  Building2,
  CreditCard,
  ArrowUpDown,
  Target,
  Sparkles,
} from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/types"

interface MetaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit?: (data: Omit<Meta, "id" | "valorAtual" | "status">) => void
  modulo: "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Pagamentos" | "Transferencias"
  meta?: Meta | null
}

export function MetaDialog({ open, onOpenChange, onSubmit, modulo, meta }: MetaDialogProps) {
  const [formData, setFormData] = useState({
    modulo: modulo,
    tipo: "",
    periodo: "Mensal" as "Mensal" | "Semanal" | "Diária",
    valor: 0, // This will be updated in useEffect
    prazo: new Date(),
  })

  // Reset form when modulo changes or dialog opens
  useEffect(() => {
    if (open) {
      setFormData({
        modulo: modulo,
        tipo: meta?.tipo || "",
        periodo: meta?.periodo || "Mensal",
        valor: meta?.valor ?? null, // Changed to null for empty initial state when adding
        prazo: meta?.prazo || new Date(),
      })
    }
  }, [open, modulo, meta])

  // Configuração dos módulos com design moderno
  const moduleConfig = {
    Caixa: {
      icon: TrendingUp,
      title: "Definir Meta de Caixa",
      subtitle: "Configure suas metas financeiras",
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-50",
      iconBg: "bg-gradient-to-br from-emerald-100 to-teal-100",
      tipos: ["Receita", "Despesa", "Saldo Total"],
      valorLabel: "Valor Meta (Kz)",
    },
    Estoque: {
      icon: Package,
      title: "Definir Meta de Estoque",
      subtitle: "Gerencie seus objetivos de inventário",
      gradient: "from-blue-500 to-indigo-600",
      bgGradient: "from-blue-50 to-indigo-50",
      iconBg: "bg-gradient-to-br from-blue-100 to-indigo-100",
      tipos: ["EntradaStock", "SaidaStock", "TotalStock"],
      valorLabel: "Quantidade Meta",
    },
    Clientes: {
      icon: Users,
      title: "Definir Meta de Clientes",
      subtitle: "Estabeleça metas para sua base de clientes",
      gradient: "from-purple-500 to-pink-600",
      bgGradient: "from-purple-50 to-pink-50",
      iconBg: "bg-gradient-to-br from-purple-100 to-pink-100",
      tipos: ["Não Devedor", "Devedor", "Total"],
      valorLabel: "Quantidade Meta",
    },
    Fornecedores: {
      icon: Building2,
      title: "Definir Meta de Fornecedores",
      subtitle: "Configure objetivos com fornecedores",
      gradient: "from-orange-500 to-red-600",
      bgGradient: "from-orange-50 to-red-50",
      iconBg: "bg-gradient-to-br from-orange-100 to-red-100",
      tipos: ["Pago", "Não Pago", "Total"],
      valorLabel: "Valor Meta (Kz)",
    },
    Pagamentos: {
      icon: CreditCard,
      title: "Definir Meta de Pagamentos",
      subtitle: "Estabeleça metas de recebimento",
      gradient: "from-teal-500 to-cyan-600",
      bgGradient: "from-teal-50 to-cyan-50",
      iconBg: "bg-gradient-to-br from-teal-100 to-cyan-100",
      tipos: ["Dinheiro", "Cartão de Crédito", "Pagamento Digital"],
      valorLabel: "Valor Meta (Kz)",
    },
    Transferencias: {
      icon: ArrowUpDown,
      title: "Definir Meta de Transferências",
      subtitle: "Configure objetivos de transferências",
      gradient: "from-indigo-500 to-purple-600",
      bgGradient: "from-indigo-50 to-purple-50",
      iconBg: "bg-gradient-to-br from-indigo-100 to-purple-100",
      tipos: ["Pago", "Não Pago", "Total"],
      valorLabel: "Valor Meta (Kz)",
    },
  }

  const config = moduleConfig[modulo]
  const Icon = config.icon

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Ensure valor is a number before submission, converting null/empty string to 0
    const submittedValor = Number(formData.valor)
    if (onSubmit && formData.tipo && submittedValor > 0) {
      onSubmit({ ...formData, valor: submittedValor })
    }
    onOpenChange(false)
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[420px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className={`bg-gradient-to-r ${config.gradient} p-6 text-white relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className={`w-14 h-14 ${config.iconBg} rounded-2xl flex items-center justify-center shadow-lg`}>
                  <Icon className="w-7 h-7 text-gray-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">{config.title}</h2>
                  <p className="text-white/90 text-sm">{config.subtitle}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <form className="p-6 space-y-6" onSubmit={handleSubmit}>
              {/* Tipo */}
              <div className="space-y-3">
                <Label htmlFor="tipo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Tipo de Meta
                </Label>
                <Select value={formData.tipo} onValueChange={(value) => handleInputChange("tipo", value)}>
                  <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                    <SelectValue placeholder="Escolha o tipo de meta" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-2 shadow-xl">
                    {config.tipos.map((tipo) => (
                      <SelectItem
                        key={tipo}
                        value={tipo}
                        className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          {tipo}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Período */}
              <div className="space-y-3">
                <Label htmlFor="periodo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Período
                </Label>
                <Select value={formData.periodo} onValueChange={(value) => handleInputChange("periodo", value)}>
                  <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors">
                    <SelectValue placeholder="Selecione o período" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-2 shadow-xl">
                    {["Diária", "Semanal", "Mensal"].map((periodo) => (
                      <SelectItem
                        key={periodo}
                        value={periodo}
                        className="hover:bg-blue-50 rounded-lg mx-1 my-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          {periodo}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Valor */}
              <div className="space-y-3">
                <Label htmlFor="valor" className="text-sm font-semibold text-gray-800">
                  {config.valorLabel}
                </Label>
                <div className="relative">
                  <Input
                    id="valor"
                    type="number"
                    value={formData.valor ?? ""} // Display empty string if null
                    onChange={(e) => handleInputChange("valor", e.target.value === "" ? null : Number(e.target.value))} // Set to null if empty
                    placeholder="Digite o valor da meta"
                    min="0"
                    step="0.01"
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 text-lg font-medium"
                    required
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    {config.valorLabel.includes("Kz") ? "Kz" : "Un"}
                  </div>
                </div>
              </div>

              {/* Prazo */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4" />
                  Data Limite
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full h-12 justify-start text-left font-medium border-2 border-gray-200 hover:border-blue-300 hover:bg-gray-50 rounded-xl bg-gray-50/50 transition-colors",
                        !formData.prazo && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-3 h-5 w-5 text-gray-500" />
                      {formData.prazo ? format(formData.prazo, "dd/MM/yyyy") : "Escolha a data limite"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-xl border-2 shadow-xl" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.prazo}
                      onSelect={(date) => handleInputChange("prazo", date || new Date())}
                      initialFocus
                      className="rounded-xl"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </form>
          </div>

          {/* Footer com Botões Modernos */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-semibold transition-all duration-200"
              >
                Cancelar
              </Button>
              <Button
                type="submit" // Changed to submit to trigger form onSubmit
                className={`flex-1 h-12 bg-gradient-to-r ${config.gradient} hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]`}
                disabled={!formData.tipo || (formData.valor ?? 0) <= 0} // Check against 0 if null
              >
                {meta ? "✨ Atualizar" : "🎯 Criar Meta"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
