"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"
import type { Subscription, Plan } from "@/lib/types"
import {
  Check,
  Calendar,
  CreditCard,
  Star,
  Crown,
  Zap,
  Shield,
  Clock,
  Headphones,
  RefreshCw,
  AlertCircle,
} from "lucide-react"
import { ProtectedRoute } from "@/components/auth-guard"

export default function RenovarAssinaturaPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [selectedPlan, setSelectedPlan] = useState("basico")
  const [paymentMethod, setPaymentMethod] = useState("multicaixa")
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null)
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
    loadSubscriptionData()
  }, [])

  const loadSubscriptionData = async () => {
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

      const { data: subscriptionData, error: subError } = await supabase
        .from("subscriptions")
        .select(`
          *,
          plan:plans(*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      if (subError) {
        console.error("Erro ao carregar assinatura:", subError)
      } else {
        setCurrentSubscription(subscriptionData)
      }

      const { data: plansData, error: plansError } = await supabase
        .from("plans")
        .select("*")
        .eq("is_active", true)
        .order("price", { ascending: true })

      if (plansError) {
        console.error("Erro ao carregar planos:", plansError)
        toast({
          title: "Erro ao carregar planos",
          description: "Não foi possível carregar os planos disponíveis.",
          variant: "destructive",
        })
      } else {
        setAvailablePlans(plansData || [])
        if (plansData && plansData.length > 0) {
          setSelectedPlan(plansData[0].id)
        }
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao carregar dados da assinatura.",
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

  const planIcons = {
    Básico: <Star className="h-5 w-5" />,
    Profissional: <Crown className="h-5 w-5" />,
    Empresarial: <Zap className="h-5 w-5" />,
  }

  const planColors = {
    Básico: { bg: "bg-green-500", border: "border-green-500" },
    Profissional: { bg: "bg-blue-500", border: "border-blue-500" },
    Empresarial: { bg: "bg-purple-500", border: "border-purple-500" },
  }

  const paymentMethods = [
    { id: "multicaixa", name: "Multicaixa Express", icon: "/images/multicaixa-express-logo.png" },
    { id: "unitel", name: "Unitel Money", icon: "/images/unitel-money-logo.jpg" },
    { id: "debito-direto", name: "Debito Direto", icon: "/images/multicaixa-logo.png" },
    { id: "pagamento-referencia", name: "Pagamento por Referencia", icon: "/images/multicaixa-logo.png" },
  ]

  const selectedPlanData = availablePlans.find((plan) => plan.id === selectedPlan)
  const selectedPaymentData = paymentMethods.find((method) => method.id === paymentMethod)

  const handleRenewNow = async () => {
    if (!selectedPlanData) {
      toast({
        title: "Erro",
        description: "Selecione um plano para continuar.",
        variant: "destructive",
      })
      return
    }

    try {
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

      const startDate = new Date()
      const endDate = new Date()
      endDate.setMonth(endDate.getMonth() + selectedPlanData.duration_months)

      const { data: newSubscription, error } = await supabase
        .from("subscriptions")
        .insert({
          user_id: user.id,
          plan_id: selectedPlanData.id,
          status: "pending",
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          auto_renew: true,
        })
        .select()
        .single()

      if (error) {
        console.error("Erro ao criar assinatura:", error)
        toast({
          title: "Erro ao renovar",
          description: "Não foi possível processar a renovação. Tente novamente.",
          variant: "destructive",
        })
        return
      }

      await supabase.from("billing_history").insert({
        user_id: user.id,
        subscription_id: newSubscription.id,
        amount: selectedPlanData.price,
        currency: "AOA",
        status: "pending",
        payment_method: selectedPaymentData?.name,
        description: `Renovação do plano ${selectedPlanData.name}`,
      })

      toast({
        title: "Renovação iniciada",
        description: "Redirecionando para o pagamento...",
      })

      console.log("Renovating subscription:", { selectedPlan, paymentMethod, newSubscription })
      router.push("/pagamento")
    } catch (error) {
      console.error("Erro ao renovar assinatura:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao processar renovação.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-white">
          <TopHeader title="Renovar Assinatura" showBackButton={true} />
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
        <TopHeader title="Renovar Assinatura" showBackButton={true} />

        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            {/* Current Plan Info */}
            {currentSubscription && currentSubscription.plan && (
              <Card className="mb-6 border-l-4 border-l-orange-500 bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 rounded-full">
                        <Shield className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-orange-800">Plano Atual</CardTitle>
                        <CardDescription className="text-orange-600">
                          {currentSubscription.plan.name} - Expira em {formatDate(currentSubscription.end_date)}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-orange-500 text-orange-700 bg-orange-50">
                      <Clock className="h-3 w-3 mr-1" />
                      {currentSubscription.status === "active" ? "Ativo" : "Expirado"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Recursos incluídos:</p>
                      <div className="flex flex-wrap gap-2">
                        {currentSubscription.plan.features && currentSubscription.plan.features.length > 0 ? (
                          currentSubscription.plan.features.map((feature, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="bg-white text-orange-800 border border-orange-200"
                            >
                              {feature}
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="secondary" className="bg-white text-orange-800 border border-orange-200">
                            Recursos básicos incluídos
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-orange-700">
                      <AlertCircle className="h-4 w-4" />
                      <span>Renove agora para continuar aproveitando todos os benefícios</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Plan Selection */}
            <Card className="mb-6 bg-white">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-blue-600" />
                  Escolha seu novo plano
                </CardTitle>
                <CardDescription>Selecione o plano que melhor atende às suas necessidades</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {availablePlans.map((plan) => {
                    const planColor = planColors[plan.name as keyof typeof planColors] || {
                      bg: "bg-gray-500",
                      border: "border-gray-500",
                    }
                    const planIcon = planIcons[plan.name as keyof typeof planIcons] || <Star className="h-5 w-5" />

                    return (
                      <div
                        key={plan.id}
                        className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedPlan === plan.id
                            ? `${planColor.border} bg-blue-50 shadow-md`
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() => setSelectedPlan(plan.id)}
                      >
                        {plan.name === "Profissional" && (
                          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                            <Badge className="bg-blue-500 text-white">Mais Popular</Badge>
                          </div>
                        )}

                        <div className="text-center">
                          <div
                            className={`w-10 h-10 mx-auto mb-3 rounded-full ${planColor.bg} flex items-center justify-center text-white`}
                          >
                            {planIcon}
                          </div>
                          <h3 className="font-semibold text-lg mb-1">{plan.name}</h3>
                          <p className="text-sm text-gray-600 mb-3">{plan.description}</p>
                          <div className="mb-4">
                            <span className="text-2xl font-bold text-gray-900">{formatCurrency(plan.price)}</span>
                            <span className="text-gray-600">/mês</span>
                          </div>

                          <div className="space-y-2 text-left">
                            {plan.features &&
                              plan.features.slice(0, 3).map((feature, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm">
                                  <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                                  <span className="text-gray-700">{feature}</span>
                                </div>
                              ))}
                            {plan.features && plan.features.length > 3 && (
                              <div className="text-xs text-gray-500 text-center pt-2">
                                +{plan.features.length - 3} recursos adicionais
                              </div>
                            )}
                          </div>
                        </div>

                        {selectedPlan === plan.id && (
                          <div className="absolute top-2 right-2">
                            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="mb-6 bg-white">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-green-600" />
                  Método de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`p-3 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm ${
                        paymentMethod === method.id
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setPaymentMethod(method.id)}
                    >
                      <div className="flex items-center gap-3">
                        {typeof method.icon === "string" && method.icon.startsWith("/") ? (
                          <Image
                            src={method.icon || "/placeholder.svg"}
                            alt={method.name}
                            width={40}
                            height={40}
                            className="object-contain"
                          />
                        ) : (
                          <span className="text-2xl">{method.icon}</span>
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{method.name}</p>
                        </div>
                        {paymentMethod === method.id && <Check className="h-4 w-4 text-green-500" />}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-3 bg-white rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Método selecionado:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{selectedPaymentData?.name}</span>
                      <Button variant="link" className="text-blue-600 p-0 h-auto text-sm">
                        (Alterar)
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card className="mb-6 bg-white">
              <CardHeader>
                <CardTitle className="text-xl">Resumo do Pedido</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Plano {selectedPlanData?.name}</p>
                      <p className="text-sm text-gray-600">Cobrança mensal</p>
                    </div>
                    <p className="font-semibold">
                      {selectedPlanData ? formatCurrency(selectedPlanData.price) : "Kz 0"}/mês
                    </p>
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-blue-600">
                      {selectedPlanData ? formatCurrency(selectedPlanData.price) : "Kz 0"}/mês
                    </span>
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      Próxima cobrança: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-AO")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Renew Button */}
            <Card className="mb-6 bg-white">
              <CardContent className="pt-6">
                <Button
                  onClick={handleRenewNow}
                  disabled={!selectedPlanData}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className="h-5 w-5 mr-2" />
                  Renovar Agora
                </Button>
              </CardContent>
            </Card>

            {/* Support Section */}
            <Card className="bg-white">
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <div className="flex items-center justify-center gap-2 text-gray-600">
                    <Headphones className="h-4 w-4" />
                    <span className="text-sm">Dúvidas? Fale com o nosso suporte</span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
                    <Button variant="link" className="text-blue-600 p-0 h-auto">
                      Política de reembolso
                    </Button>
                    <span className="hidden sm:inline text-gray-400">|</span>
                    <Button variant="link" className="text-blue-600 p-0 h-auto">
                      Termos de uso
                    </Button>
                  </div>

                  <div className="pt-4 border-t">
                    <Button variant="outline" className="bg-transparent">
                      <Headphones className="h-4 w-4 mr-2" />
                      Contactar Suporte
                    </Button>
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
