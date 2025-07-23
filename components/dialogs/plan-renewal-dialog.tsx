"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Crown, CreditCard, Building2, Check, DollarSign, Shield, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface PlanRenewalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PlanRenewalDialog({ open, onOpenChange }: PlanRenewalDialogProps) {
  const [selectedPlan, setSelectedPlan] = useState("quarterly")
  const [selectedPayment, setSelectedPayment] = useState("credit-card")
  const [isProcessing, setIsProcessing] = useState(false)

  const plans = [
    {
      id: "monthly",
      name: "Mensal",
      price: "Kz 10,000",
      period: "/mês",
      total: "Kz 10,000",
      discount: null,
      popular: false,
    },
    {
      id: "quarterly",
      name: "Trimestral",
      price: "Kz 8,500",
      period: "/mês",
      total: "Kz 25,500",
      discount: "15% OFF",
      popular: true,
    },
    {
      id: "annual",
      name: "Anual",
      price: "Kz 7,000",
      period: "/mês",
      total: "Kz 84,000",
      discount: "30% OFF",
      popular: false,
    },
  ]

  const paymentMethods = [
    {
      id: "credit-card",
      name: "Cartão de Crédito",
      icon: CreditCard,
      description: "Visa, Mastercard, American Express",
    },
    {
      id: "bank-transfer",
      name: "Transferência Bancária",
      icon: Building2,
      description: "Pagamento via transferência",
    },
  ]

  const benefits = [
    "Acesso ilimitado a todo o conteúdo",
    "Downloads para uso offline",
    "Experiência sem anúncios",
    "Suporte prioritário 24/7",
    "Relatórios avançados",
    "Backup automático",
  ]

  const handleRenewal = async () => {
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsProcessing(false)
    onOpenChange(false)
    alert("Renovação processada com sucesso!")
  }

  const selectedPlanData = plans.find((plan) => plan.id === selectedPlan)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden p-0 gap-0">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-6 py-8 border-b">
          <DialogHeader className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full flex items-center justify-center shadow-lg">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <div className="space-y-2">
              <DialogTitle className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Renovação Premium
              </DialogTitle>
              <p className="text-gray-600 text-lg max-w-md mx-auto">
                Continue aproveitando todos os benefícios exclusivos
              </p>
            </div>
          </DialogHeader>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 xl:grid-cols-12 min-h-0">
            {/* Left Section - Plans & Payment */}
            <div className="xl:col-span-8 p-6 md:p-8 space-y-8">
              {/* Plan Selection */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900">Escolha seu plano</h3>
                </div>

                <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan}>
                  <div className="grid gap-4 md:gap-6">
                    {plans.map((plan) => (
                      <div key={plan.id} className="relative group">
                        <Label
                          htmlFor={plan.id}
                          className={cn(
                            "flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 md:p-8 rounded-2xl border-2 cursor-pointer transition-all duration-300",
                            "shadow-sm hover:shadow-xl group-hover:scale-[1.02]",
                            selectedPlan === plan.id
                              ? "border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-xl ring-2 ring-blue-200"
                              : "border-gray-200 hover:border-blue-300 bg-white",
                          )}
                        >
                          <div className="flex items-start gap-4 mb-4 sm:mb-0">
                            <RadioGroupItem value={plan.id} id={plan.id} className="w-6 h-6 mt-1 border-2" />
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="text-xl md:text-2xl font-bold text-gray-900">{plan.name}</span>
                                {plan.popular && (
                                  <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 text-sm font-semibold rounded-full shadow-md">
                                    🔥 Mais Popular
                                  </Badge>
                                )}
                                {plan.discount && (
                                  <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 text-sm font-semibold rounded-full shadow-md">
                                    {plan.discount}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-gray-600 font-medium">Total: {plan.total}</p>
                            </div>
                          </div>

                          <div className="text-right sm:text-left xl:text-right">
                            <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                              {plan.price}
                            </div>
                            <div className="text-gray-500 font-medium text-lg">{plan.period}</div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              {/* Payment Method */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900">Método de pagamento</h3>
                </div>

                <RadioGroup value={selectedPayment} onValueChange={setSelectedPayment}>
                  <div className="grid gap-4">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon
                      return (
                        <Label
                          key={method.id}
                          htmlFor={method.id}
                          className={cn(
                            "flex items-center gap-6 p-6 md:p-8 rounded-2xl border-2 cursor-pointer transition-all duration-300",
                            "shadow-sm hover:shadow-xl hover:scale-[1.02]",
                            selectedPayment === method.id
                              ? "border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 shadow-xl ring-2 ring-green-200"
                              : "border-gray-200 hover:border-green-300 bg-white",
                          )}
                        >
                          <RadioGroupItem value={method.id} id={method.id} className="w-6 h-6 border-2" />
                          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                            <Icon className="w-6 h-6 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <div className="text-lg md:text-xl font-bold text-gray-900 mb-1">{method.name}</div>
                            <div className="text-gray-600">{method.description}</div>
                          </div>
                        </Label>
                      )
                    })}
                  </div>
                </RadioGroup>
              </div>
            </div>

            {/* Right Section - Summary & Benefits */}
            <div className="xl:col-span-4 bg-gradient-to-b from-gray-50 to-gray-100 p-6 md:p-8 border-l-0 xl:border-l space-y-6">
              {/* Order Summary */}
              <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Resumo da Compra</h3>
                  </div>

                  <div className="space-y-4 text-gray-700">
                    <div className="flex justify-between items-center py-2 border-b border-blue-200">
                      <span className="font-medium">Plano:</span>
                      <span className="font-bold text-blue-700">{selectedPlanData?.name}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-blue-200">
                      <span className="font-medium">Valor:</span>
                      <span className="font-bold text-blue-700">{selectedPlanData?.total}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-blue-200">
                      <span className="font-medium">Próxima cobrança:</span>
                      <span className="font-bold text-blue-700">
                        {selectedPlan === "monthly"
                          ? "15/01/2026"
                          : selectedPlan === "quarterly"
                            ? "15/03/2026"
                            : "15/12/2026"}
                      </span>
                    </div>

                    {selectedPlanData?.discount && (
                      <div className="flex justify-between items-center py-2 text-green-600">
                        <span className="font-medium">Desconto:</span>
                        <span className="font-bold">{selectedPlanData.discount}</span>
                      </div>
                    )}

                    <div className="border-t-2 border-blue-300 pt-4 mt-6">
                      <div className="flex justify-between items-center">
                        <span className="text-xl font-bold text-gray-900">Total:</span>
                        <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                          {selectedPlanData?.total}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Benefits */}
              <Card className="shadow-lg border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <Check className="w-5 h-5 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Benefícios Inclusos</h3>
                  </div>

                  <div className="space-y-3">
                    {benefits.map((benefit, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-gray-700 font-medium leading-relaxed">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Security Info */}
              <div className="p-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-800 mb-2">Pagamento 100% Seguro</h4>
                    <p className="text-sm text-amber-700 leading-relaxed">
                      Seus dados são protegidos com criptografia SSL de 256 bits e certificação PCI DSS.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4 pt-4">
                <Button
                  onClick={handleRenewal}
                  disabled={isProcessing}
                  className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white py-4 text-lg font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processando...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Crown className="w-5 h-5" />
                      <span>Renovar por {selectedPlanData?.total}</span>
                    </div>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="w-full py-4 text-lg font-semibold rounded-2xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
