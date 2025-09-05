"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { useRouter } from "next/navigation"

export default function CancelarAssinaturaPage() {
  const [reason, setReason] = useState("")
  const [otherReason, setOtherReason] = useState("")
  const [feedback, setFeedback] = useState("")
  const [confirmCancel, setConfirmCancel] = useState(false)
  const isMobile = useIsMobile()
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!confirmCancel) {
      alert("Por favor, confirme que deseja cancelar a assinatura.")
      return
    }
    // Here you would typically send the cancellation request to your backend
    console.log("Reason:", reason === "other" ? otherReason : reason)
    console.log("Feedback:", feedback)
    console.log("Cancellation confirmed.")
    alert("Sua assinatura foi cancelada com sucesso.")
    router.push("/inicio") // Redirect to home or a confirmation page
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Cancelar Assinatura" showBackButton={true} />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
          <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB]">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Cancelar Assinatura</CardTitle>
              <CardDescription className="text-gray-600">
                Lamentamos vê-lo(a) partir. Por favor, ajude-nos a melhorar, informando o motivo do cancelamento.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <Label htmlFor="reason" className="text-base font-semibold text-gray-700">
                    Qual o principal motivo do cancelamento?
                  </Label>
                  <RadioGroup onValueChange={setReason} value={reason} className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="cost" id="cost" />
                      <Label htmlFor="cost">Preço muito alto</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="features" id="features" />
                      <Label htmlFor="features">Faltam recursos importantes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="complexity" id="complexity" />
                      <Label htmlFor="complexity">Muito complexo de usar</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="not-needed" id="not-needed" />
                      <Label htmlFor="not-needed">Não preciso mais do serviço</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="other" id="other" />
                      <Label htmlFor="other">Outro (por favor, especifique)</Label>
                    </div>
                  </RadioGroup>
                  {reason === "other" && (
                    <Textarea
                      placeholder="Por favor, especifique o motivo..."
                      value={otherReason}
                      onChange={(e) => setOtherReason(e.target.value)}
                      className="mt-2"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback" className="text-base font-semibold text-gray-700">
                    Algum feedback adicional? (Opcional)
                  </Label>
                  <Textarea
                    id="feedback"
                    placeholder="Compartilhe suas sugestões ou comentários..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="confirmCancel"
                    checked={confirmCancel}
                    onCheckedChange={(checked) => setConfirmCancel(!!checked)}
                  />
                  <Label
                    htmlFor="confirmCancel"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Eu entendo que o cancelamento da assinatura resultará na perda de acesso aos recursos premium.
                  </Label>
                </div>

                <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white">
                  Confirmar Cancelamento
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
      {isMobile && <BottomNav />}
    </div>
  )
}
