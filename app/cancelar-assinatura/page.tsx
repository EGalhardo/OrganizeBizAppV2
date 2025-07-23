"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { AlertTriangle, Calendar, DollarSign, X, Pause, ArrowLeft, Shield, Clock, Ban, CheckCircle } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import Link from "next/link"
import { useRouter } from "next/navigation" // Import useRouter

export default function CancelarAssinaturaPage() {
  const [selectedReason, setSelectedReason] = useState("")
  const [feedback, setFeedback] = useState("")
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter() // Initialize useRouter

  const reasons = [
    "Muito caro",
    "Não uso com frequência",
    "Encontrei uma alternativa melhor",
    "Problemas técnicos",
    "Não atende às minhas necessidades",
    "Outro motivo",
  ]

  const handleCancel = async () => {
    if (!confirmCancel) return

    setIsProcessing(true)
    // Simular processamento
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsProcessing(false)

    // Aqui você implementaria a lógica real de cancelamento
    alert("Assinatura cancelada com sucesso!")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <TopHeader
        title="Cancelar Assinatura"
        leftContent={<ArrowLeft className="h-5 w-5" />} // Pass ArrowLeft icon
        onLeftContentClick={() => router.back()} // Navigate back
      />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          {/* Back Button - REMOVED */}
          {/* <div className="mb-6">
            <Link href="/plano-atual">
              <Button variant="ghost" className="text-gray-600 hover:text-gray-800 p-0">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Plano Atual
              </Button>
            </Link>
          </div> */}

          {/* Warning Card */}
          <Card className="mb-6 border-amber-200 bg-amber-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-amber-100 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-amber-800 mb-2">Tem certeza que deseja cancelar?</h3>
                  <p className="text-amber-700 text-sm sm:text-base">
                    Ao cancelar sua assinatura, você perderá acesso a todos os recursos premium. Considere pausar sua
                    assinatura como alternativa.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Plan Info */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Detalhes da Assinatura Atual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Plano</p>
                    <p className="font-medium">Premium Plan</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Válido até</p>
                    <p className="font-medium">15/12/2025</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                  <DollarSign className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-600">Valor Mensal</p>
                    <p className="font-medium">Kz 10,000</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* What You'll Lose */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                <X className="w-5 h-5 text-red-600" />O que você perderá
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                  <Ban className="w-5 h-5 text-red-600" />
                  <span className="text-sm sm:text-base">Acesso ilimitado a todo o conteúdo</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                  <Ban className="w-5 h-5 text-red-600" />
                  <span className="text-sm sm:text-base">Downloads para uso offline</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                  <Ban className="w-5 h-5 text-red-600" />
                  <span className="text-sm sm:text-base">Suporte prioritário</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                  <Ban className="w-5 h-5 text-red-600" />
                  <span className="text-sm sm:text-base">Experiência sem anúncios</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Alternative Options */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Considere estas alternativas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
                  <div className="flex items-center gap-3 mb-3">
                    <Pause className="w-6 h-6 text-blue-600" />
                    <h3 className="font-semibold text-blue-800">Pausar Assinatura</h3>
                  </div>
                  <p className="text-sm text-blue-700 mb-3">Pause por até 3 meses e retome quando quiser</p>
                  <Button
                    variant="outline"
                    className="w-full border-blue-600 text-blue-600 hover:bg-blue-100 bg-transparent"
                  >
                    Pausar em vez de cancelar
                  </Button>
                </div>

                <div className="p-4 border border-green-200 rounded-lg bg-green-50">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="w-6 h-6 text-green-600" />
                    <h3 className="font-semibold text-green-800">Plano Básico</h3>
                  </div>
                  <p className="text-sm text-green-700 mb-3">Mude para um plano mais econômico por Kz 5,000/mês</p>
                  <Button
                    variant="outline"
                    className="w-full border-green-600 text-green-600 hover:bg-green-100 bg-transparent"
                  >
                    Mudar para Básico
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cancellation Form */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Motivo do Cancelamento</CardTitle>
              <p className="text-sm text-gray-600">Ajude-nos a melhorar contando o motivo do seu cancelamento</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {reasons.map((reason) => (
                  <div key={reason} className="flex items-center space-x-3">
                    <Checkbox
                      id={reason}
                      checked={selectedReason === reason}
                      onCheckedChange={(checked) => {
                        if (checked) setSelectedReason(reason)
                      }}
                    />
                    <label htmlFor={reason} className="text-sm sm:text-base cursor-pointer flex-1">
                      {reason}
                    </label>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Comentários adicionais (opcional)</label>
                <Textarea
                  placeholder="Conte-nos mais sobre sua experiência..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>

              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <Checkbox
                  id="confirm"
                  checked={confirmCancel}
                  onCheckedChange={(checked) => setConfirmCancel(checked as boolean)}
                />
                <label htmlFor="confirm" className="text-sm cursor-pointer">
                  Confirmo que desejo cancelar minha assinatura e entendo que perderei acesso a todos os recursos
                  premium no final do período atual (15/12/2025).
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/plano-atual" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    Manter Assinatura
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  onClick={handleCancel}
                  disabled={!confirmCancel || isProcessing}
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processando...
                    </div>
                  ) : (
                    "Confirmar Cancelamento"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Support Info */}
          <Card className="mt-6">
            <CardContent className="pt-6">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-blue-800 mb-1">Precisa de ajuda?</p>
                    <p className="text-sm text-blue-700">
                      Nossa equipe de suporte está disponível 24/7 para ajudá-lo. Entre em contato antes de cancelar -
                      podemos resolver seu problema!
                    </p>
                    <Button variant="link" className="text-blue-600 p-0 h-auto mt-2">
                      Falar com o Suporte
                    </Button>
                  </div>
                </div>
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
