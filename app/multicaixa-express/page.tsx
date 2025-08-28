"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { QrCode, Lock, Shield, Smartphone } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import Image from "next/image" // Import Image component
import { ProtectedRoute } from "@/components/auth-guard"

export default function MulticaixaExpressPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    referencia: "",
    valor: "10.000,00 Kz", // Updated value
    validade: "24 horas", // Example validity
  })
  const [qrCodeUrl, setQrCodeUrl] = useState("") // New state for QR code URL

  // Function to generate QR code URL
  const generateQrCodeUrl = (referencia: string, valor: string) => {
    // For this request, we'll use the new local image
    return "/images/QR_code.png" // Use the new QR code image path
  }

  useEffect(() => {
    // Generate QR code when component mounts or formData changes
    setQrCodeUrl(generateQrCodeUrl(formData.referencia, formData.valor))
  }, [formData.referencia, formData.valor]) // Depend on referencia and valor

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white flex flex-col">
        {/* Header with Arrow Back icon */}
        <TopHeader title="Multicaixa Express" showBackButton={true} />

        <div className="flex flex-1">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full">
            <div className="max-w-md mx-auto space-y-6 w-full">
              {" "}
              {/* This inner div keeps the form centered and readable */}
              {/* Header */}
              <div className="text-center space-y-3">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex items-center justify-center">
                  <Image
                    src="/images/multicaixa-express-header.png"
                    alt="Multicaixa Express Logo"
                    width={32} // Adjust size as needed
                    height={32} // Adjust size as needed
                    className="mr-2"
                  />
                  Multicaixa Express
                </h1>
                <p className="text-lg text-gray-700">Detalhes para pagamento via Multicaixa Express</p>
              </div>
              {/* Multicaixa Express Visual / Instructions */}
              <div className="relative">
                <div className="bg-gradient-to-r from-green-600 via-green-700 to-green-800 rounded-2xl p-8 text-white shadow-2xl transform hover:scale-105 transition-transform duration-300">
                  {/* Card Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-6 right-6 w-14 h-10 bg-white rounded opacity-80"></div>
                    <div className="absolute top-8 right-24 text-sm font-semibold opacity-80">MCE</div>
                  </div>

                  {/* Icon */}
                  <div className="w-14 h-10 bg-white rounded-md mb-6 shadow-lg flex items-center justify-center">
                    <Smartphone className="h-8 w-8 text-green-700" />
                  </div>

                  {/* Payment Details */}
                  <div className="text-2xl md:text-3xl font-mono tracking-wider mb-6">Valor: {formData.valor}</div>

                  {/* Details */}
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-sm opacity-80 mb-1">REFERÊNCIA</div>
                      <div className="font-semibold text-base">{formData.referencia || "•••• •••• ••••"}</div>
                    </div>
                    <div>
                      <div className="text-sm opacity-80 mb-1">VÁLIDO POR</div>
                      <div className="font-semibold text-base">{formData.validade}</div>
                    </div>
                    <div className="text-3xl font-bold opacity-90">MCE</div>
                  </div>
                </div>
              </div>
              {/* Form */}
              <Card className="shadow-xl border border-[#D1D5DB] bg-white">
                <CardHeader className="pb-4 bg-white">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <QrCode className="w-6 h-6 text-green-600" />
                    Instruções de Pagamento
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 bg-white">
                  {/* Reference Number */}
                  <div className="space-y-2">
                    <Label htmlFor="referencia" className="text-base font-medium text-gray-700">
                      Referência de Pagamento
                    </Label>
                    <Input
                      id="referencia"
                      placeholder="Ex: 1234 5678 9012"
                      value={formData.referencia}
                      onChange={(e) => handleInputChange("referencia", e.target.value)}
                      className="h-14 border-gray-200 focus:border-green-500 focus:ring-green-500 font-mono"
                    />
                  </div>

                  {/* QR Code Display - MODIFIED HERE */}
                  <div className="flex flex-col items-center justify-center p-6 bg-white rounded-lg border border-gray-200">
                    {qrCodeUrl && ( // Only render if qrCodeUrl is available
                      <Image
                        src={qrCodeUrl || "/placeholder.svg"}
                        alt={`QR Code para referência ${formData.referencia} e valor ${formData.valor}`}
                        width={250} // Increased size
                        height={250} // Increased size
                        layout="responsive" // Use responsive layout
                        objectFit="contain"
                        className="mt-4 w-full max-w-[250px] h-auto object-contain"
                      />
                    )}
                    {!qrCodeUrl && ( // Show a loading or fallback if QR code is not ready
                      <div className="mt-4 text-gray-500">Gerando QR Code...</div>
                    )}
                    <p className="text-center text-gray-600 mt-4">
                      Escaneie o QR Code no seu aplicativo Multicaixa Express para pagar.
                    </p>
                  </div>

                  {/* Security Info */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-5">
                    <div className="flex items-center gap-2 text-blue-800">
                      <Shield className="w-5 h-5" />
                      <span className="text-sm font-medium">Pagamento seguro via Multicaixa Express</span>
                    </div>
                  </div>

                  {/* Confirm Button */}
                  <Button
                    className="w-full h-14 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 mt-8"
                    onClick={() => {
                      // Handle payment confirmation
                      console.log("Pagamento Multicaixa Express confirmado:", formData)
                    }}
                  >
                    <Lock className="w-5 h-5 mr-2" />
                    Confirmar Pagamento
                  </Button>
                </CardContent>
              </Card>
              {/* Footer Info */}
              <div className="text-center text-sm text-gray-500 space-y-1">
                <p>Certifique-se de que o valor e a referência estão corretos.</p>
                <p>O pagamento será processado em poucos minutos.</p>
              </div>
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden">
          <BottomNav activeTab="configuracao" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
