"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ShieldCheck, Info } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import Image from "next/image"
import { ProtectedRoute } from "@/components/auth-guard"

export default function DebitoDiretoPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    nomeBanco: "",
    numeroConta: "",
    nibIban: "",
    valor: "10.000,00 Kz",
    aceiteTermos: false,
  })

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = () => {
    // Handle form submission logic here
    console.log("Dados de Débito Direto:", formData)
    // Example: show a toast notification
    // toast({
    //   title: "Débito Direto",
    //   description: "Pagamento via Débito Direto confirmado!",
    // });
    // router.push("/confirmacao-pagamento"); // Redirect to a confirmation page
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white flex flex-col">
        {/* Header with Arrow Back icon */}
        <TopHeader title="Débito Direto" showBackButton={true} />

        <div className="flex flex-1">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full">
            <div className="max-w-md mx-auto space-y-6 w-full">
              {/* Header */}
              <div className="text-center space-y-3">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Débito Direto</h1>
                <p className="text-lg text-gray-700">Configure seu pagamento via débito direto</p>
              </div>

              {/* Direct Debit Info Card */}
              <Card className="shadow-xl border-[#D1D5DB] bg-white">
                <CardHeader className="pb-4 bg-white">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Image
                      src="/images/multicaixa-debito-direto.png"
                      alt="Multicaixa Icon"
                      width={32}
                      height={32}
                      className="w-8 h-8 mr-2 object-contain"
                    />
                    Detalhes da Conta Bancária
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 bg-white">
                  {/* Nome do Banco */}
                  <div className="space-y-2">
                    <Label htmlFor="nomeBanco" className="text-base font-medium text-gray-700">
                      Nome do Banco
                    </Label>
                    <Input
                      id="nomeBanco"
                      placeholder="Ex: Banco Nacional de Angola"
                      value={formData.nomeBanco}
                      onChange={(e) => handleInputChange("nomeBanco", e.target.value)}
                      className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  {/* Número da Conta */}
                  <div className="space-y-2">
                    <Label htmlFor="numeroConta" className="text-base font-medium text-gray-700">
                      Número da Conta
                    </Label>
                    <Input
                      id="numeroConta"
                      placeholder="Ex: 1234567890"
                      value={formData.numeroConta}
                      onChange={(e) => handleInputChange("numeroConta", e.target.value.replace(/[^0-9]/g, ""))}
                      className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500 font-mono"
                      maxLength={20}
                    />
                  </div>

                  {/* NIB/IBAN */}
                  <div className="space-y-2">
                    <Label htmlFor="nibIban" className="text-base font-medium text-gray-700">
                      NIB / IBAN
                    </Label>
                    <Input
                      id="nibIban"
                      placeholder="Ex: AO06.0000.0000.0000.0000.0000.0"
                      value={formData.nibIban}
                      onChange={(e) => handleInputChange("nibIban", e.target.value.toUpperCase())}
                      className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500 font-mono"
                      maxLength={27}
                    />
                  </div>

                  {/* Valor */}
                  <div className="space-y-2">
                    <Label htmlFor="valor" className="text-base font-medium text-gray-700">
                      Valor
                    </Label>
                    <Input
                      id="valor"
                      placeholder="Ex: 10.000,00 Kz"
                      value={formData.valor}
                      onChange={(e) => handleInputChange("valor", e.target.value)}
                      className="h-14 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      readOnly
                    />
                  </div>

                  {/* Checkbox Termos e Condições */}
                  <div className="flex items-center space-x-2 pt-2">
                    <Checkbox
                      id="aceiteTermos"
                      checked={formData.aceiteTermos}
                      onCheckedChange={(checked) => handleInputChange("aceiteTermos", checked as boolean)}
                      className="border-gray-300"
                    />
                    <Label htmlFor="aceiteTermos" className="text-base text-gray-700 cursor-pointer">
                      Eu aceito os termos e condições do débito direto.
                    </Label>
                  </div>

                  {/* Security Info */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-5">
                    <div className="flex items-center gap-2 text-green-800">
                      <ShieldCheck className="w-5 h-5" />
                      <span className="text-sm font-medium">
                        Suas informações bancárias são seguras e criptografadas.
                      </span>
                    </div>
                  </div>

                  {/* Important Note */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-5">
                    <div className="flex items-center gap-2 text-blue-800">
                      <Info className="w-5 h-5" />
                      <span className="text-sm font-medium">
                        Ao confirmar, você autoriza o débito automático para pagamentos futuros.
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 mt-8"
                    onClick={handleSubmit}
                    disabled={
                      !formData.aceiteTermos ||
                      !formData.nomeBanco ||
                      !formData.numeroConta ||
                      !formData.nibIban ||
                      !formData.valor
                    }
                  >
                    Confirmar Pagamento
                  </Button>
                </CardContent>
              </Card>
              {/* Footer Info */}
              <div className="text-center text-sm text-gray-500 space-y-1">
                <p>Pagamentos processados de forma segura através do seu banco.</p>
                <p>Verifique os detalhes antes de confirmar.</p>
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
