"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, Shield } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import Image from "next/image"
import { useState } from "react"
import { ProtectedRoute } from "@/components/auth-guard"

export default function UnitelMoneyPage() {
  const router = useRouter()
  const [paymentAmount] = useState("10.000,00 Kz")

  const handleConfirmPayment = () => {
    console.log("Pagamento com Unitel Money confirmado!")
    // In a real application, you might redirect to a success page or trigger a payment process
    // router.push("/pagamento-confirmado");
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white flex flex-col">
        <TopHeader title="Unitel Money" showBackButton={true} />

        <div className="flex flex-1">
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full">
            <div className="max-w-md mx-auto space-y-6 w-full">
              <div className="text-center space-y-3">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex items-center justify-center gap-2">
                  <Image
                    src="/images/unitel-money-header.jpg"
                    alt="Unitel Money Logo"
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                  Unitel Money
                </h1>
                <p className="text-lg text-gray-700">Pague com Unitel Money de forma rápida e segura.</p>
              </div>

              <div className="relative">
                <div className="bg-white border border-[#D1D5DB] rounded-2xl p-8 text-gray-700 shadow-2xl transform hover:scale-105 transition-transform duration-300 flex flex-col items-center justify-center text-center">
                  <div className="text-xl md:text-2xl font-bold mb-2">Valor: {paymentAmount}</div>
                  <div className="relative w-full max-w-[200px] h-[200px] mx-auto mb-4">
                    <Image
                      src="/images/QR_code.png" // Using the new QR code image
                      alt="QR Code Unitel Money"
                      width={200}
                      height={200}
                      layout="responsive"
                      objectFit="contain"
                      className="rounded-lg"
                    />
                  </div>
                  <p className="text-lg opacity-90 text-center">
                    Escaneie o QR Code no seu aplicativo Unitel Money para pagar.
                  </p>
                </div>
              </div>

              <Card className="shadow-xl border border-[#D1D5DB] bg-white">
                <CardHeader className="pb-4 bg-white">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Check className="w-6 h-6 text-green-600" />
                    Instruções de Pagamento
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 bg-white">
                  <div className="space-y-3 text-gray-700">
                    <p className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-500" />
                      1. Abra o aplicativo Unitel Money no seu celular.
                    </p>
                    <p className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-500" />
                      2. Selecione a opção de pagamento por referência ou QR Code.
                    </p>
                    <p className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-500" />
                      3. Insira o código de referência que será gerado ou escaneie o QR Code.
                    </p>
                    <p className="flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-500" />
                      4. Confirme o valor e finalize a transação.
                    </p>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-5">
                    <div className="flex items-center gap-2 text-green-800">
                      <Shield className="w-5 h-5" />
                      <span className="text-sm font-medium">Sua transação é segura e criptografada.</span>
                    </div>
                  </div>

                  <Button
                    className="w-full h-14 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 mt-8"
                    onClick={handleConfirmPayment}
                  >
                    <Check className="w-5 h-5 mr-2" />
                    Confirmar Pagamento
                  </Button>
                </CardContent>
              </Card>

              <div className="text-center text-sm text-gray-500 space-y-1">
                <p>Pagamento processado via Unitel Money.</p>
                <p>Transação 100% segura e criptografada.</p>
              </div>
            </div>
          </main>
        </div>

        <div className="lg:hidden">
          <BottomNav activeTab="configuracao" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
