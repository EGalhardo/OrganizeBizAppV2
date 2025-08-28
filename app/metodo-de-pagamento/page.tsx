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
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { ProtectedRoute } from "@/components/auth-guard"

export default function MetodoDePagamentoPage() {
  const router = useRouter()
  const [selectedPayment, setSelectedPayment] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  const paymentMethods = [
    {
      id: "multicaixa-express",
      name: "Multicaixa Express",
      imageSrc: "/images/multicaixa-express.png",
      description: "Pagamento rápido e seguro via Multicaixa Express",
    },
    {
      id: "pagamento-por-referencia",
      name: "Pagamento por Referência",
      imageSrc: "/images/multicaixa.png",
      description: "Gere uma referência para pagar em qualquer Multicaixa",
    },
    {
      id: "debito-direto",
      name: "Débito Direto",
      imageSrc: "/images/multicaixa.png",
      description: "Autorize débitos automáticos na sua conta",
    },
    {
      id: "unitel-money",
      name: "Unitel Money",
      imageSrc: "/images/unitel-money.jpg",
      description: "Pagamento via carteira digital Unitel Money",
    },
  ]

  const handleConfirmPaymentMethod = () => {
    console.log("Método de pagamento selecionado:", selectedPayment)

    if (!selectedPayment) {
      toast({
        title: "Atenção",
        description: "Por favor, selecione uma opção de pagamento antes de prosseguir.",
        variant: "destructive",
      })
      return
    }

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
  }

  const handleOkClick = () => {
    console.log("Botão OK clicado")

    if (!selectedPayment) {
      toast({
        title: "Atenção",
        description: "Por favor, selecione uma opção de pagamento antes de prosseguir.",
        variant: "destructive",
      })
      return
    }

    router.back()
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <TopHeader title="Método de Pagamento" showBackButton={true} />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            <Card className="mb-6 border border-[#D1D5DB] hover:shadow-lg transition-shadow duration-200 bg-white">
              <CardHeader className="bg-white">
                <CardTitle className="text-lg sm:text-xl">Escolha seu Método de Pagamento</CardTitle>
              </CardHeader>
              <CardContent className="bg-white">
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
                          )}
                        >
                          <RadioGroupItem value={method.id} id={method.id} className="w-6 h-6 border-2" />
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
                            <div className="text-lg md:text-xl font-bold text-gray-900 mb-1">{method.name}</div>
                            <div className="text-gray-600">{method.description}</div>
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
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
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
    </ProtectedRoute>
  )
}
