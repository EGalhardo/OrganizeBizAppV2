"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { toast } from "@/hooks/use-toast"

export default function MetodoDePagamentoPage() {
  const router = useRouter()
  const [selectedPayment, setSelectedPayment] = useState("")

  const { user, userProfile } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const {
    data: savedPaymentMethods,
    addItem: savePaymentMethod,
    updateItem: updatePaymentMethod,
  } = usePageData({
    table: "payment_methods",
    select: "*",
  })

  const { addItem: addPaymentHistory } = usePageData({
    table: "payment_history",
    select: "*",
  })

  useEffect(() => {
    window.scrollTo(0, 0)

    if (savedPaymentMethods?.[0]) {
      setSelectedPayment(savedPaymentMethods[0].method_type || "")
    }
  }, [savedPaymentMethods])

  const paymentMethods = [
    {
      id: "multicaixa-express",
      name: "Multicaixa Express",
      imageSrc: "/images/multicaixa-express.png",
      description: "Pagamento rápido e seguro via Multicaixa Express",
      isActive: true,
      processingFee: 0.02, // 2%
      minAmount: 1000, // Kz 1.000
      maxAmount: 1000000, // Kz 1.000.000
    },
    {
      id: "pagamento-por-referencia",
      name: "Pagamento por Referência",
      imageSrc: "/images/multicaixa.png",
      description: "Gere uma referência para pagar em qualquer Multicaixa",
      isActive: true,
      processingFee: 0.015, // 1.5%
      minAmount: 500,
      maxAmount: 2000000,
    },
    {
      id: "debito-direto",
      name: "Débito Direto",
      imageSrc: "/images/multicaixa.png",
      description: "Autorize débitos automáticos na sua conta",
      isActive: userProfile?.subscription_plan !== "basic", // Apenas para planos premium
      processingFee: 0.01, // 1%
      minAmount: 1000,
      maxAmount: 5000000,
    },
    {
      id: "unitel-money",
      name: "Unitel Money",
      imageSrc: "/images/unitel-money.jpg",
      description: "Pagamento via carteira digital Unitel Money",
      isActive: true,
      processingFee: 0.025, // 2.5%
      minAmount: 100,
      maxAmount: 500000,
    },
  ]

  const handleConfirmPaymentMethod = async () => {
    if (!selectedPayment || !user) {
      toast({
        title: "Erro",
        description: "Selecione um método de pagamento.",
        variant: "destructive",
      })
      return
    }

    const selectedMethod = paymentMethods.find((method) => method.id === selectedPayment)

    if (!selectedMethod?.isActive) {
      toast({
        title: "Método Indisponível",
        description: "Este método de pagamento não está disponível para seu plano atual.",
        variant: "destructive",
      })
      return
    }

    try {
      // Salvar método de pagamento preferido
      if (savedPaymentMethods?.[0]) {
        await updatePaymentMethod(savedPaymentMethods[0].id, {
          method_type: selectedPayment,
          method_name: selectedMethod.name,
          is_preferred: true,
          updated_at: new Date().toISOString(),
        })
      } else {
        await savePaymentMethod({
          method_type: selectedPayment,
          method_name: selectedMethod.name,
          is_preferred: true,
          is_active: true,
        })
      }

      // Adicionar ao histórico
      await addPaymentHistory({
        action_type: "method_selected",
        method_type: selectedPayment,
        method_name: selectedMethod.name,
        description: `Método de pagamento ${selectedMethod.name} selecionado`,
      })

      // Atualizar dados de negócio
      updateBusinessData({
        preferredPaymentMethod: selectedPayment,
      })

      toast({
        title: "Sucesso!",
        description: `Método ${selectedMethod.name} selecionado com sucesso.`,
      })

      // Navegar para página específica do método
      if (selectedPayment === "multicaixa-express") {
        router.push("/multicaixa-express")
      } else if (selectedPayment === "pagamento-por-referencia") {
        router.push("/pagamento-por-referencia")
      } else if (selectedPayment === "debito-direto") {
        router.push("/debito-direto")
      } else if (selectedPayment === "unitel-money") {
        router.push("/unitel-money")
      } else {
        router.push("/plano-atual")
      }
    } catch (error) {
      console.error("Erro ao salvar método de pagamento:", error)
      toast({
        title: "Erro",
        description: "Erro ao salvar método de pagamento. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleOkClick = () => {
    console.log("Botão OK clicado")
    router.back()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Método de Pagamento" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <Card className="mb-6 border border-[#D1D5DB] hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Escolha seu Método de Pagamento</CardTitle>
              {userProfile && (
                <p className="text-sm text-gray-600">
                  Plano atual:{" "}
                  <span className="font-semibold capitalize">{userProfile.subscription_plan || "Básico"}</span>
                </p>
              )}
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedPayment} onValueChange={setSelectedPayment}>
                <div className="grid gap-4">
                  {paymentMethods.map((method) => {
                    return (
                      <Label
                        key={method.id}
                        htmlFor={method.id}
                        className={cn(
                          "flex items-center gap-6 p-6 md:p-8 rounded-2xl border-2 cursor-pointer transition-all duration-300",
                          "shadow-sm hover:shadow-xl hover:scale-[1.02]",
                          selectedPayment === method.id
                            ? "border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-xl ring-2 ring-blue-200"
                            : "border-gray-200 hover:border-blue-300 bg-white",
                          !method.isActive && "opacity-50 cursor-not-allowed",
                        )}
                      >
                        <RadioGroupItem
                          value={method.id}
                          id={method.id}
                          className="w-6 h-6 border-2"
                          disabled={!method.isActive}
                        />
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
                          <Image
                            src={method.imageSrc || "/placeholder.svg"}
                            alt={method.name}
                            width={40}
                            height={40}
                            className="object-contain"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="text-lg md:text-xl font-bold text-gray-900">{method.name}</div>
                            {!method.isActive && (
                              <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">Indisponível</span>
                            )}
                          </div>
                          <div className="text-gray-600 mb-2">{method.description}</div>
                          <div className="text-xs text-gray-500 space-y-1">
                            <p>Taxa: {(method.processingFee * 100).toFixed(1)}%</p>
                            <p>
                              Limites: Kz {method.minAmount.toLocaleString()} - Kz {method.maxAmount.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </Label>
                    )
                  })}
                </div>
              </RadioGroup>

              <div className="flex gap-4 mt-8">
                <Button
                  onClick={handleOkClick}
                  className="flex-1 bg-white border border-[#D1D5DB] hover:bg-[#F9FBFD] text-gray-800 py-3 text-lg font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                >
                  OK
                </Button>
                <Button
                  onClick={handleConfirmPaymentMethod}
                  disabled={!selectedPayment}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Detalhe de Pagamento
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
