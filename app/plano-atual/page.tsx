"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Check, Calendar, DollarSign, Download, Shield, Headphones, Ban } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import type { Subscription } from "@/lib/types"
import { ProtectedRoute } from "@/components/auth-guard"

export default function PlanoAtualPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    window.scrollTo(0, 0)
    loadCurrentPlan()
  }, [])

  const loadCurrentPlan = async () => {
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
        return
      }

      const { data: subscriptionData, error } = await supabase
        .from("subscriptions")
        .select(`
          *,
          plan:plans(*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      if (error) {
        console.error("Erro ao carregar plano atual:", error)
        toast({
          title: "Erro ao carregar dados",
          description: "Não foi possível carregar informações do plano atual.",
          variant: "destructive",
        })
        return
      }

      setSubscription(subscriptionData)
    } catch (error) {
      console.error("Erro ao carregar plano atual:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao carregar plano atual.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-600 text-white"
      case "expired":
        return "bg-red-600 text-white"
      case "cancelled":
        return "bg-gray-400 text-white"
      case "pending":
        return "bg-yellow-500 text-white"
      default:
        return "bg-gray-400 text-white"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Ativo"
      case "expired":
        return "Expirado"
      case "cancelled":
        return "Cancelado"
      case "pending":
        return "Pendente"
      default:
        return "Desconhecido"
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-white">
          <TopHeader title="Plano Atual" />
          <div className="flex">
            <div className="hidden lg:block">
              <Sidebar activeTab="configuracao" />
            </div>
            <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
              <div className="space-y-6">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-8 bg-gray-300 rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </main>
          </div>
          <div className="lg:hidden">
            <BottomNav activeTab="" />
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Plano Atual" />

        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            {subscription && subscription.plan ? (
              <>
                {/* Plan Details */}
                <Card className="mb-6 bg-white hover:shadow-lg transition-shadow duration-200">
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl">Detalhes do Plano</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h3 className="text-xl sm:text-2xl font-bold">{subscription.plan.name}</h3>
                        {subscription.plan.description && (
                          <p className="text-gray-500 mt-1">{subscription.plan.description}</p>
                        )}
                      </div>
                      <Badge className={getStatusColor(subscription.status)}>
                        {getStatusText(subscription.status)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3 p-3 bg-blue-600 border border-blue-600 rounded-lg text-white">
                        <Calendar className="w-5 h-5 text-white" />
                        <div>
                          <p className="text-sm text-white">Data de Início</p>
                          <p className="font-medium">{formatDate(subscription.start_date)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-green-600 border border-green-600 rounded-lg text-white">
                        <Calendar className="w-5 h-5 text-white" />
                        <div>
                          <p className="text-sm text-white">Próxima Renovação</p>
                          <p className="font-medium">{formatDate(subscription.end_date)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-purple-600 border border-purple-600 rounded-lg sm:col-span-2 lg:col-span-1 text-white">
                        <DollarSign className="w-5 h-5 text-white" />
                        <div>
                          <p className="text-sm text-white">Valor</p>
                          <p className="font-medium">{formatCurrency(subscription.plan.price)}/mês</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Plan Benefits */}
                <Card className="mb-6 bg-white hover:shadow-lg transition-shadow duration-200">
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl">Benefícios do Plano</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {subscription.plan.features && subscription.plan.features.length > 0 ? (
                        subscription.plan.features.map((feature, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <Check className="w-5 h-5 text-green-600" />
                            <span className="text-sm sm:text-base">{feature}</span>
                          </div>
                        ))
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <Check className="w-5 h-5 text-green-600" />
                            <span className="text-sm sm:text-base">Acesso ilimitado a todo o conteúdo</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Download className="w-5 h-5 text-green-600" />
                            <span className="text-sm sm:text-base">Downloads para uso offline</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Ban className="w-5 h-5 text-green-600" />
                            <span className="text-sm sm:text-base">Sem anúncios</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Headphones className="w-5 h-5 text-green-600" />
                            <span className="text-sm sm:text-base">Suporte prioritário</span>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="mb-6">
                <CardContent className="p-6 text-center">
                  <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Nenhum Plano Ativo</h3>
                  <p className="text-gray-500 mb-4">
                    Você não possui um plano ativo no momento. Escolha um plano para começar a usar todos os recursos.
                  </p>
                  <Button asChild>
                    <Link href="/planos">Escolher Plano</Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Payment Method */}
            <Card className="mb-6 bg-white hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Método de Pagamento</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <CreditCard className="w-6 h-6 text-blue-600" />
                    </div>
                    <span className="text-sm sm:text-base font-medium">Cartão de Crédito</span>
                  </div>
                  <Link href="/metodo-de-pagamento">
                    {" "}
                    {/* Updated Link href */}
                    <Button
                      variant="outline"
                      className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white w-fit bg-transparent"
                    >
                      Alterar Método de Pagamento
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Actions */}
            <Card className="mb-6 bg-white hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Ações da Assinatura</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/renovar-assinatura" className="flex-1">
                    <Button className="bg-blue-600 hover:bg-blue-700 w-full">Renovar Assinatura</Button>
                  </Link>
                  <Link href="/cancelar-assinatura" className="flex-1">
                    <Button variant="destructive" className="bg-red-600 hover:bg-red-700 w-full">
                      Cancelar Assinatura
                    </Button>
                  </Link>
                  <Link href="/historico-cobranca" className="flex-1">
                    <Button variant="outline" className="bg-green-600 hover:bg-green-700 text-white w-full">
                      Histórico de Cobrança
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Informational Message */}
            <Card className="bg-white hover:shadow-lg transition-shadow duration-200">
              <CardContent className="pt-6">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-amber-800">
                      Após o cancelamento, você terá acesso até o final do período pago. Sua assinatura não será
                      renovada automaticamente.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>

        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
