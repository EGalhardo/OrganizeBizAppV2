'use client'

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
import { useIsMobile } from "@/hooks/use-mobile" // Importação corrigida
import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select" // Importação do Select
import { toast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'


export default function CancelarAssinaturaPage() {
const [reason, setReason] = useState("")
const [otherReason, setOtherReason] = useState("")
const [feedback, setFeedback] = useState("")
const [confirmCancel, setConfirmCancel] = useState(false)
const [loading, setLoading] = useState(false)
const isMobile = useIsMobile()
const router = useRouter()

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  if (!confirmCancel) {
    toast({
      title: 'Confirmação Necessária',
      description: 'Por favor, confirme que deseja cancelar sua assinatura.',
      variant: 'destructive',
    })
    return
  }

  setLoading(true)
  // Simular uma chamada de API
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Here you would typically send the cancellation request to your backend
  console.log("Reason:", reason === "other" ? otherReason : reason)
  console.log("Feedback:", feedback)
  console.log("Cancellation confirmed.")
  
  setLoading(false)
  toast({
    title: 'Assinatura Cancelada',
    description: 'Sua assinatura foi cancelada com sucesso. Sentimos muito em vê-lo partir!',
    variant: 'default',
  })
  router.push("/inicio") // Redirect to home or a confirmation page
}

return (
  <div className="flex flex-col min-h-screen w-full bg-white">
    <TopHeader title="Cancelar Assinatura" />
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
                <Select onValueChange={setReason} value={reason}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cost">Preço muito alto</SelectItem>
                    <SelectItem value="features">Faltam recursos importantes</SelectItem>
                    <SelectItem value="complexity">Muito complexo de usar</SelectItem>
                    <SelectItem value="not-needed">Não preciso mais do serviço</SelectItem>
                    <SelectItem value="other">Outro (por favor, especifique)</SelectItem>
                  </SelectContent>
                </Select>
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

              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Cancelando...
                  </>
                ) : (
                  'Confirmar Cancelamento'
                )}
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
