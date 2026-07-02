"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"
import type { Subscription } from "@/lib/types"
import { ProtectedRoute } from "@/components/auth-guard"

export default function CancelarAssinaturaPage() {
  const [reason, setReason] = useState("")
  const [otherReason, setOtherReason] = useState("")
  const [feedback, setFeedback] = useState("")
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const isMobile = useIsMobile()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    loadCurrentSubscription()
  }, [])

  const loadCurrentSubscription = async () => {
    try {
      setLoading(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast({
          title: "Erro de autenticação",
          description: "Usuário não encontrado. Faça login novamente.",
          variant: "destructive",
        })
        router.push("/login")
        return
      }

      const { data: subscriptionData, error } = await supabase
        .from("subscriptions")
        .select(`
          *,
          plan:plans(*)
        `)
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      if (error) {
        console.error("Erro ao carregar assinatura:", error)
        toast({
          title: "Erro ao carregar dados",
          description: "Não foi possível carregar informações da assinatura.",
          variant: "destructive",
        })
      } else {
        setCurrentSubscription(subscriptionData)
        if (!subscriptionData) {
          toast({
            title: "Nenhuma assinatura ativa",
            description: "Você não possui uma assinatura ativa para cancelar.",
            variant: "destructive",
          })
          router.push("/assinatura")
        }
      }
    } catch (error) {
      console.error("Erro ao carregar assinatura:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao carregar dados da assinatura.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!confirmCancel) {
      toast({
        title: "Confirmação necessária",
        description: "Por favor, confirme que deseja cancelar a assinatura.",
        variant: "destructive",
      })
      return
    }

    if (!reason) {
      toast({
        title: "Motivo necessário",
        description: "Por favor, selecione um motivo para o cancelamento.",
        variant: "destructive",
      })
      return
    }

    if (reason === "other" && !otherReason.trim()) {
      toast({
        title: "Especifique o motivo",
        description: "Por favor, especifique o motivo do cancelamento.",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user || !currentSubscription) {
        toast({
          title: "Erro",
          description: "Dados de usuário ou assinatura não encontrados.",
          variant: "destructive",
        })
        return
      }

      const { error: updateError } = await supabase
        .from("subscriptions")
        .update({
          status: "cancelled",
          updated_at: new Date().toISOString(),
        })
        .eq("id", currentSubscription.id)

      if (updateError) {
        console.error("Erro ao cancelar assinatura:", updateError)
        toast({
          title: "Erro ao cancelar",
          description: "Não foi possível cancelar a assinatura. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      await supabase.from("billing_history").insert({
        user_id: user.id,
        subscription_id: currentSubscription.id,
        amount: 0,
        currency: "AOA",
        status: "completed",
        description: `Cancelamento da assinatura - Motivo: ${reason === "other" ? otherReason : reason}${feedback ? ` - Feedback: ${feedback}` : ""}`,
      })

      toast({
        title: "Assinatura cancelada",
        description: "Sua assinatura foi cancelada com sucesso. Você terá acesso até o final do período pago.",
      })

      console.log("Cancellation details:", {
        reason: reason === "other" ? otherReason : reason,
        feedback,
        subscriptionId: currentSubscription.id,
      })

      router.push("/inicio")
    } catch (error) {
      console.error("Erro ao cancelar assinatura:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao cancelar assinatura.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col min-h-screen w-full bg-white">
          <TopHeader title="Cancelar Assinatura" showBackButton={true} />
          <div className="flex flex-1">
            {!isMobile && <Sidebar />}
            <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
              <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB] animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-300 rounded w-1/2"></div>
                </CardContent>
              </Card>
            </main>
          </div>
          {isMobile && <BottomNav />}
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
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
                {currentSubscription && currentSubscription.plan && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <strong>Plano atual:</strong> {currentSubscription.plan.name} -{" "}
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                        minimumFractionDigits: 0,
                      }).format(currentSubscription.plan.price)}
                      /mês
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      Você terá acesso até {new Date(currentSubscription.end_date).toLocaleDateString("pt-AO")}
                    </p>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <Label htmlFor="reason" className="text-base font-semibold text-gray-700">
                      Qual o principal motivo do cancelamento? *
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
                        <RadioGroupItem value="support" id="support" />
                        <Label htmlFor="support">Problemas com suporte</Label>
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
                        required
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
                      Eu entendo que o cancelamento da assinatura resultará na perda de acesso aos recursos premium após
                      o período pago.
                    </Label>
                  </div>

                  <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={submitting}>
                    {submitting ? "Processando..." : "Confirmar Cancelamento"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </main>
        </div>
        {isMobile && <BottomNav />}
      </div>
    </ProtectedRoute>
  )
}
