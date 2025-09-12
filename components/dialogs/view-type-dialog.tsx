"use client"
import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Eye,
  DollarSign,
  Box,
  UserCheck,
  Truck,
  ArrowUpDown,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Package,
  PackageOpen,
  PackagePlus,
  ShoppingCart,
  Users,
  UserX,
  CheckCircle,
  XCircle,
  Send,
  Download,
  Banknote,
  Smartphone,
} from "lucide-react"

interface ViewTypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: "Caixa" | "Estoque" | "Clientes" | "Fornecedores" | "Transferências" | "Pagamentos"
  onSubmit: (selectedType: string) => void
}

const categoryConfig = {
  Caixa: {
    icon: DollarSign,
    color: "from-emerald-500 to-emerald-600",
    options: [
      { value: "Receita", label: "Receita", color: "text-emerald-600", icon: TrendingUp },
      { value: "Despesa", label: "Despesa", color: "text-red-500", icon: TrendingDown },
      { value: "Item", label: "Item", color: "text-blue-600", icon: Package },
    ],
  },
  Estoque: {
    icon: Box,
    color: "from-blue-500 to-blue-600",
    options: [
      { value: "EntradaStock", label: "EntradaStock", color: "text-emerald-600", icon: PackagePlus },
      { value: "SaidaStock", label: "SaidaStock", color: "text-red-500", icon: PackageOpen },
      { value: "Produtos", label: "Produtos", color: "text-blue-600", icon: ShoppingCart },
    ],
  },
  Clientes: {
    icon: UserCheck,
    color: "from-purple-500 to-purple-600",
    options: [
      { value: "Pagos", label: "Pagos", color: "text-emerald-600", icon: CheckCircle },
      { value: "Devedores", label: "Devedores", color: "text-red-500", icon: UserX },
      { value: "Clientes", label: "Clientes", color: "text-purple-600", icon: Users },
    ],
  },
  Fornecedores: {
    icon: Truck,
    color: "from-orange-500 to-orange-600",
    options: [
      { value: "Pagos", label: "Pagos", color: "text-emerald-600", icon: CheckCircle },
      { value: "Não Pagos", label: "Não Pagos", color: "text-red-500", icon: XCircle },
      { value: "Fornecedores", label: "Fornecedores", color: "text-orange-600", icon: Truck },
    ],
  },
  Transferências: {
    icon: ArrowUpDown,
    color: "from-indigo-500 to-indigo-600",
    options: [
      { value: "Enviadas", label: "Enviadas", color: "text-red-500", icon: Send },
      { value: "Recebidas", label: "Recebidas", color: "text-emerald-600", icon: Download },
      { value: "Transferências", label: "Transferências", color: "text-indigo-600", icon: ArrowUpDown },
    ],
  },
  Pagamentos: {
    icon: CreditCard,
    color: "from-teal-500 to-teal-600",
    options: [
      { value: "Dinheiro", label: "Dinheiro", color: "text-yellow-600", icon: Banknote },
      { value: "Cartão", label: "Cartão", color: "text-blue-600", icon: CreditCard },
      { value: "Digitais", label: "Digitais", color: "text-emerald-600", icon: Smartphone },
    ],
  },
}

export function ViewTypeDialog({ open, onOpenChange, category, onSubmit }: ViewTypeDialogProps) {
  const [selectedType, setSelectedType] = useState("")

  const config = categoryConfig[category]
  const Icon = config.icon

  const handleSubmit = () => {
    if (selectedType) {
      onSubmit(selectedType)
      setSelectedType("")
      onOpenChange(false)
    }
  }

  const handleCancel = () => {
    setSelectedType("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[450px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header com Gradient */}
          <div className={`bg-gradient-to-r ${config.color} p-6 text-white relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-white/20 to-white/10 rounded-2xl flex items-center justify-center shadow-lg">
                  <Eye className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Escolha o Tipo de Registro</h2>
                  <p className="text-white/90 text-sm">Selecione o tipo de dados para visualizar</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto bg-white p-6">
            <div className="space-y-6">
              {/* Category Icon and Title */}
              <div className="flex items-center gap-3 mb-6">
                <div
                  className={`w-12 h-12 bg-gradient-to-br ${config.color} rounded-2xl flex items-center justify-center shadow-lg`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">{category}</h3>
              </div>

              {/* Radio Group Options */}
              <RadioGroup value={selectedType} onValueChange={setSelectedType} className="space-y-4">
                {config.options.map((option) => {
                  const OptionIcon = option.icon
                  return (
                    <div
                      key={option.value}
                      className="flex items-center space-x-3 p-4 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 cursor-pointer"
                    >
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        className="border-2 border-gray-300 text-primary"
                      />
                      <div className="flex items-center gap-3 flex-1">
                        <OptionIcon className={`w-5 h-5 ${option.color}`} />
                        <Label
                          htmlFor={option.value}
                          className={`text-base font-semibold cursor-pointer ${option.color}`}
                        >
                          {option.label}
                        </Label>
                      </div>
                    </div>
                  )
                })}
              </RadioGroup>
            </div>
          </div>

          {/* Footer com Botões */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1 h-12 border-2 border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-xl font-semibold transition-all duration-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!selectedType}
                className={`flex-1 h-12 bg-gradient-to-r ${config.color} hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
              >
                👁️ OK
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
