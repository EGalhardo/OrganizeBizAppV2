"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useToast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress" // Import Progress component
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
  Pencil,
  AlignLeft,
} from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/types"
import { Textarea } from "@/components/ui/textarea" // Import Textarea

interface MetaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit?: (data: Omit<Meta, "id" | "valorAtual" | "dataInicio" | "status">) => void // Adjusted Omit
  modulo: "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Pagamentos" | "Transferencias"
  meta?: Meta | null
}

export function MetaDialog({ open, onOpenChange, onSubmit, modulo, meta }: MetaDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{
    titulo?: string
    tipo?: string
    valor?: string
    prazo?: string
  }>({})
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    modulo: modulo,
    tipo: "",
    periodo: "Mensal" as "Mensal" | "Semanal" | "Diária",
    titulo: "",
    descricao: "",
    valor: "" as string, // Alterado para string para permitir campo vazio
    prazo: new Date(),
  })

  // Reset form when modulo changes or dialog opens
  useEffect(() => {
    if (open) {
      setFormData({
        modulo: modulo,
        tipo: meta?.tipo || "",
        periodo: meta?.periodo || "Mensal",
        titulo: meta?.titulo || "",
        descricao: meta?.descricao || "",
        valor: meta?.valorMeta?.toString() || "", // Converte para string
        prazo: meta?.dataFim || new Date(),
      })
      setErrors({}) // Clear errors on open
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    let hasErrors = false
    const newErrors: {
      titulo?: string
      tipo?: string
      valor?: string
      prazo?: string
    } = {}

    const submittedValor = Number(formData.valor)

    if (!formData.titulo) {
      newErrors.titulo = "O título da meta é obrigatório."
      hasErrors = true
    }
    if (!formData.tipo) {
      newErrors.tipo = "O tipo de meta é obrigatório."
      hasErrors = true
    }
    // Validação para o campo de valor
    if (formData.valor === "" || isNaN(submittedValor) || submittedValor <= 0) {
      newErrors.valor = "O valor da meta deve ser um número positivo."
      hasErrors = true
    }
    if (!formData.prazo) {
      newErrors.prazo = "A data limite é obrigatória."
      hasErrors = true
    } else {
      // Compara apenas a data (sem horas): a data de hoje é válida; datas anteriores a hoje não.
      // Em modo de edição, manter o prazo original da meta também é válido.
      const hojeInicio = new Date()
      hojeInicio.setHours(0, 0, 0, 0)
      const prazoOriginal = meta ? new Date(meta.dataFim) : null
      if (prazoOriginal) prazoOriginal.setHours(0, 0, 0, 0)
      const prazoInalterado = prazoOriginal !== null && prazoOriginal.getTime() === new Date(formData.prazo).setHours(0, 0, 0, 0)
      if (formData.prazo < hojeInicio && !prazoInalterado) {
        newErrors.prazo = "A data limite deve ser hoje ou uma data futura."
        hasErrors = true
      }
    }

    if (hasErrors) {
      setErrors(newErrors)
      setIsLoading(false)
      toast({
        title: "Erro de Validação",
        description: "Por favor, corrija os erros no formulário.",
        variant: "destructive",
      })
      return
    }

    try {
      if (onSubmit) {
        await onSubmit({
          modulo: formData.modulo,
          tipo: formData.tipo,
          periodo: formData.periodo,
          titulo: formData.titulo,
          descricao: formData.descricao,
          valorMeta: submittedValor,
          dataFim: formData.prazo,
        })
      }
      onOpenChange(false)
    } catch (error) {
      console.error("Erro ao salvar meta:", error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao salvar a meta. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    // Para o campo 'valor', armazena a string diretamente
    if (field === "valor") {
      setFormData((prev) => ({ ...prev, [field]: value }))
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[420px] p-0 overflow-hidden border-0 shadow-2xl">
        <DialogTitle className="sr-only">{meta ? "Editar Meta" : "Criar Meta"}</DialogTitle>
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
                  <h2 className="text-xl font-bold mb-1">
                    {meta ? config.title.replace("Definir", "Editar") : config.title}
                  </h2>
                  <p className="text-white/90 text-sm">{meta ? "Atualize os dados da sua meta" : config.subtitle}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <form className="p-6 space-y-6" onSubmit={handleSubmit}>
              {/* Título da Meta */}
              <div className="space-y-3">
                <Label htmlFor="titulo" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Pencil className="w-4 h-4" />
                  Título da Meta
                </Label>
                <Input
                  id="titulo"
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => handleInputChange("titulo", e.target.value)}
                  placeholder="Ex: Aumentar receita mensal"
                  className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                  required
                />
                {errors.titulo && <p className="text-red-500 text-sm mt-1">{errors.titulo}</p>}
              </div>

              {/* Descrição da Meta */}
              <div className="space-y-3">
                <Label htmlFor="descricao" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <AlignLeft className="w-4 h-4" />
                  Descrição
                </Label>
                <Textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) => handleInputChange("descricao", e.target.value)}
                  placeholder="Detalhes sobre como atingir esta meta..."
                  className="min-h-[80px] border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                />
              </div>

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
                {errors.tipo && <p className="text-red-500 text-sm mt-1">{errors.tipo}</p>}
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
                    value={formData.valor} // Agora exibe a string diretamente
                    onChange={(e) => handleInputChange("valor", e.target.value)} // Armazena a string diretamente
                    placeholder={config.valorLabel.includes("Kz") ? "Ex: 50000.00" : "Ex: 100"}
                    min="0"
                    step="0.01"
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-0 rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors pl-4 text-lg font-medium"
                    required
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    {config.valorLabel.includes("Kz") ? "Kz" : "Un"}
                  </div>
                </div>
                {errors.valor && <p className="text-red-500 text-sm mt-1">{errors.valor}</p>}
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
                {errors.prazo && <p className="text-red-500 text-sm mt-1">{errors.prazo}</p>}
              </div>
            </form>
            {meta && meta.valorAtual !== undefined && (
              <div className="space-y-3 pt-4 px-6">
                {" "}
                {/* Added px-6 for padding */}
                <Label className="text-sm font-semibold text-gray-800 flex items-center gap-2">Progresso Atual</Label>
                <Progress value={(meta.valorAtual / meta.valorMeta) * 100} className="h-3 rounded-full" />
                <p className="text-sm text-gray-600">
                  {config.valorLabel.includes("Kz") ? `Kz ${meta.valorAtual.toFixed(2)}` : `${meta.valorAtual} Un`} /{" "}
                  {config.valorLabel.includes("Kz") ? `Kz ${meta.valorMeta.toFixed(2)}` : `${meta.valorMeta} Un`}
                </p>
              </div>
            )}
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
                type="submit"
                onClick={handleSubmit}
                className={`flex-1 h-12 bg-gradient-to-r ${config.gradient} hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02]`}
                disabled={
                  isLoading ||
                  !formData.titulo ||
                  !formData.tipo ||
                  formData.valor === "" ||
                  Number(formData.valor) <= 0
                }
              >
                {isLoading ? (meta ? "Atualizando..." : "Criando...") : meta ? "✨ Atualizar" : "🎯 Criar Meta"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
