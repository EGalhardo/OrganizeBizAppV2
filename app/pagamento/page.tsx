"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { CreditCard, Lock, Shield, ArrowLeft } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"

export default function PagamentoPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    titular: "",
    numero: "",
    validade: "",
    cvv: "",
    guardar: false,
  })

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ""
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(" ")
    } else {
      return v
    }
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4)
    }
    return v
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header with Arrow Back icon */}
      <TopHeader
        title="Pagamento"
        leftContent={<ArrowLeft className="h-5 w-5" />}
        onLeftContentClick={() => router.back()}
      />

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
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Pagamento</h1>
              <p className="text-lg text-gray-700">Adicione seu cartão de crédito</p>
            </div>
            {/* Credit Card Visual */}
            <div className="relative">
              <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 rounded-2xl p-8 text-white shadow-2xl transform hover:scale-105 transition-transform duration-300">
                {/* Card Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-6 right-6 w-14 h-10 bg-white rounded opacity-80"></div>
                  <div className="absolute top-8 right-24 text-sm font-semibold opacity-80">CLASSIC</div>
                </div>

                {/* Chip */}
                <div className="w-14 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-md mb-6 shadow-lg"></div>

                {/* Card Number */}
                <div className="text-2xl md:text-3xl font-mono tracking-wider mb-6">
                  {formData.numero || "•••• •••• •••• ••••"}
                </div>

                {/* Card Details */}
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-sm opacity-80 mb-1">TITULAR</div>
                    <div className="font-semibold text-base">{formData.titular.toUpperCase() || "SEU NOME"}</div>
                  </div>
                  <div>
                    <div className="text-sm opacity-80 mb-1">VÁLIDO ATÉ</div>
                    <div className="font-semibold text-base">{formData.validade || "MM/AA"}</div>
                  </div>
                  <div className="text-3xl font-bold opacity-90">VISA</div>
                </div>
              </div>
            </div>
            {/* Form */}
            <Card className="shadow-xl border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <CreditCard className="w-6 h-6 text-blue-600" />
                  Dados do Cartão
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Titular da Conta */}
                <div className="space-y-2">
                  <Label htmlFor="titular" className="text-base font-medium text-gray-700">
                    Titular da Conta
                  </Label>
                  <Input
                    id="titular"
                    placeholder="Ex: Edlásio Galhardo"
                    value={formData.titular}
                    onChange={(e) => handleInputChange("titular", e.target.value)}
                    className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Número do Cartão */}
                <div className="space-y-2">
                  <Label htmlFor="numero" className="text-base font-medium text-gray-700">
                    Número do Cartão
                  </Label>
                  <Input
                    id="numero"
                    placeholder="Ex: 4324 5655 7899 4567"
                    value={formData.numero}
                    onChange={(e) => {
                      const formatted = formatCardNumber(e.target.value)
                      if (formatted.length <= 19) {
                        handleInputChange("numero", formatted)
                      }
                    }}
                    className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500 font-mono"
                    maxLength={19}
                  />
                </div>

                {/* Data Validade e CVV */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="validade" className="text-base font-medium text-gray-700">
                      Data Validade
                    </Label>
                    <Input
                      id="validade"
                      placeholder="Ex: 02/06"
                      value={formData.validade}
                      onChange={(e) => {
                        const formatted = formatExpiry(e.target.value)
                        if (formatted.length <= 5) {
                          handleInputChange("validade", formatted)
                        }
                      }}
                      className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500 font-mono"
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv" className="text-base font-medium text-gray-700">
                      CVV
                    </Label>
                    <Input
                      id="cvv"
                      placeholder="Ex: 123"
                      value={formData.cvv}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, "")
                        if (value.length <= 4) {
                          handleInputChange("cvv", value)
                        }
                      }}
                      className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500 font-mono"
                      maxLength={4}
                      type="password"
                    />
                  </div>
                </div>

                {/* Checkbox Guardar */}
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="guardar"
                    checked={formData.guardar}
                    onCheckedChange={(checked) => handleInputChange("guardar", checked as boolean)}
                    className="border-gray-300"
                  />
                  <Label htmlFor="guardar" className="text-base text-gray-700 cursor-pointer">
                    Guardar cartão para próximas compras
                  </Label>
                </div>

                {/* Security Info */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-5">
                  <div className="flex items-center gap-2 text-green-800">
                    <Shield className="w-5 h-5" />
                    <span className="text-sm font-medium">Seus dados estão protegidos com criptografia SSL</span>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 mt-8"
                  onClick={() => {
                    // Handle form submission
                    console.log("Cartão adicionado:", formData)
                  }}
                >
                  <Lock className="w-5 h-5 mr-2" />
                  Adicionar Cartão
                </Button>
              </CardContent>
            </Card>
            {/* Footer Info */}
            <div className="text-center text-sm text-gray-500 space-y-1">
              <p>Aceitamos Visa, Mastercard, American Express</p>
              <p>Transação 100% segura e criptografada</p>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="configuracao" />
      </div>
    </div>
  )
}
