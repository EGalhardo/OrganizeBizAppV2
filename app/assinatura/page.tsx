"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, X, Star, Crown, Zap, Headphones } from "lucide-react"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { toast } from "@/hooks/use-toast"

export default function AssinaturaPage() {
  const router = useRouter()
  const { user, userProfile } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const [currentPlan, setCurrentPlan] = useState("basic")

  const {
    data: subscriptionData,
    addItem: createSubscription,
    updateItem: updateSubscription,
  } = usePageData({
    table: "subscriptions",
    select: "*",
  })

  const { addItem: addSubscriptionHistory } = usePageData({
    table: "subscription_history",
    select: "*",
  })

  const { data: affiliateData } = usePageData({
    table: "affiliates",
    select: "*",
  })

  useEffect(() => {
    window.scrollTo(0, 0)

    if (userProfile?.subscription_plan) {
      setCurrentPlan(userProfile.subscription_plan)
    } else if (subscriptionData?.[0]) {
      setCurrentPlan(subscriptionData[0].plan_type || "basic")
    }
  }, [userProfile, subscriptionData])

  const plans = [
    {
      name: "Básico",
      price: "Kz5.000",
      period: "",
      description: "Ideal para começar",
      icon: <Star className="h-6 w-6" />,
      color: "bg-[#22c55e]",
      planType: "basic",
      features: ["Até 50 transações/mês", "1 usuário", "Relatórios básicos", "Suporte por email", "Backup semanal"],
      limitations: ["Sem integração com bancos", "Sem relatórios avançados", "Sem suporte prioritário"],
      popular: false,
      current: currentPlan === "basic",
      basicPlan: true,
      monthlyPrice: 5000,
    },
    {
      name: "Profissional",
      price: "Kz10.000",
      period: "/mês",
      description: "Para pequenas empresas",
      icon: <Crown className="h-6 w-6" />,
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
      planType: "professional",
      features: [
        "Transações ilimitadas",
        "Até 5 usuários",
        "Relatórios avançados",
        "Integração bancária",
        "Suporte prioritário",
        "Backup diário",
        "Análise de tendências",
      ],
      limitations: ["Sem IA personalizada", "Sem white-label"],
      popular: true,
      current: currentPlan === "professional",
      professionalPlan: true,
      monthlyPrice: 10000,
    },
    {
      name: "Empresarial",
      price: "Kz20.000",
      period: "/mês",
      description: "Para grandes empresas",
      icon: <Zap className="h-6 w-6" />,
      color: "bg-gradient-to-r from-purple-500 to-purple-600",
      planType: "enterprise",
      features: [
        "Tudo do Profissional",
        "Usuários ilimitados",
        "IA personalizada",
        "White-label",
        "API completa",
        "Suporte 24/7",
        "Backup em tempo real",
        "Consultoria dedicada",
      ],
      limitations: [],
      popular: false,
      current: currentPlan === "enterprise",
      enterprisePlan: true,
      monthlyPrice: 20000,
    },
  ]

  const features = [
    {
      category: "Gestão Financeira",
      items: [
        { name: "Controle de Caixa", basic: true, pro: true, enterprise: true },
        { name: "Gestão de Estoque", basic: true, pro: true, enterprise: true },
        { name: "Relatórios Básicos", basic: true, pro: true, enterprise: true },
        { name: "Relatórios Avançados", basic: false, pro: true, enterprise: true },
        { name: "Análise Preditiva", basic: false, pro: false, enterprise: true },
      ],
    },
    {
      category: "Usuários e Acesso",
      items: [
        { name: "1 Usuário", basic: true, pro: false, enterprise: false },
        { name: "Até 5 Usuários", basic: false, pro: true, enterprise: false },
        { name: "Usuários Ilimitados", basic: false, pro: false, enterprise: true },
        { name: "Controle de Permissões", basic: false, pro: true, enterprise: true },
      ],
    },
    {
      category: "Suporte e Segurança",
      items: [
        { name: "Suporte por Email", basic: true, pro: true, enterprise: true },
        { name: "Suporte Prioritário", basic: false, pro: true, enterprise: true },
        { name: "Suporte 24/7", basic: false, pro: false, enterprise: true },
        { name: "Backup Semanal", basic: true, pro: false, enterprise: false },
        { name: "Backup Diário", basic: false, pro: true, enterprise: false },
        { name: "Backup em Tempo Real", basic: false, pro: false, enterprise: true },
      ],
    },
  ]

  const handleChoosePlan = async (planName: string) => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para escolher um plano.",
        variant: "destructive",
      })
      return
    }

    const selectedPlan = plans.find((plan) => plan.name === planName)
    if (!selectedPlan) return

    try {
      const affiliateCommission = affiliateData?.length > 0 ? selectedPlan.monthlyPrice * 0.1 : 0

      if (subscriptionData?.[0]) {
        await updateSubscription(subscriptionData[0].id, {
          plan_type: selectedPlan.planType,
          plan_name: selectedPlan.name,
          monthly_price: selectedPlan.monthlyPrice,
          status: "pending_payment",
          updated_at: new Date().toISOString(),
        })
      } else {
        await createSubscription({
          plan_type: selectedPlan.planType,
          plan_name: selectedPlan.name,
          monthly_price: selectedPlan.monthlyPrice,
          status: "pending_payment",
          billing_cycle: "monthly",
          auto_renew: true,
        })
      }

      await addSubscriptionHistory({
        action_type: "plan_selected",
        plan_type: selectedPlan.planType,
        plan_name: selectedPlan.name,
        monthly_price: selectedPlan.monthlyPrice,
        description: `Plano ${selectedPlan.name} selecionado`,
        affiliate_commission: affiliateCommission,
      })

      updateBusinessData({
        subscriptionPlan: selectedPlan.planType,
        monthlySubscriptionCost: selectedPlan.monthlyPrice,
        affiliateCommissions: affiliateCommission,
      })

      toast({
        title: "Plano Selecionado!",
        description: `Plano ${selectedPlan.name} selecionado. Redirecionando para pagamento...`,
      })

      router.push(`/metodo-de-pagamento?plan=${selectedPlan.planType}&price=${selectedPlan.monthlyPrice}`)
    } catch (error) {
      console.error("Erro ao selecionar plano:", error)
      toast({
        title: "Erro",
        description: "Erro ao selecionar plano. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Assinatura" />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 w-full max-w-6xl mx-auto overflow-x-hidden">
          {/* Header Section */}
          <div className="text-center mb-8 lg:mb-12">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">Escolha o Plano Ideal</h1>
            <p className="text-base lg:text-lg text-gray-600 leading-relaxed">
              Gerencie seu negócio com eficiência. Escolha o plano que melhor se adapta às suas necessidades.
            </p>
            {userProfile && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg inline-block">
                <p className="text-sm text-blue-800">
                  Plano atual:{" "}
                  <span className="font-semibold capitalize">
                    {userProfile.subscription_plan === "basic"
                      ? "Básico"
                      : userProfile.subscription_plan === "professional"
                        ? "Profissional"
                        : userProfile.subscription_plan === "enterprise"
                          ? "Empresarial"
                          : "Básico"}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 lg:mb-12">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
                  plan.current ? "ring-2 ring-green-500 shadow-lg" : ""
                } ${plan.professionalPlan && !plan.current ? "ring-2 ring-blue-500 shadow-lg" : ""} ${
                  plan.basicPlan && !plan.current ? "ring-2 ring-green-500" : ""
                } ${plan.enterprisePlan && !plan.current ? "ring-2 shadow-lg" : ""}`}
                style={plan.name === "Empresarial" && !plan.current ? { borderColor: "#a049f2" } : {}}
              >
                {plan.current && (
                  <div className="absolute top-0 left-0 bg-green-500 text-white px-3 py-1 text-sm font-semibold rounded-br-lg">
                    Plano Atual
                  </div>
                )}
                {plan.professionalPlan && !plan.current && (
                  <div className="absolute top-0 left-0 bg-blue-500 text-white px-3 py-1 text-sm font-semibold rounded-br-lg">
                    Mais Popular
                  </div>
                )}
                {plan.basicPlan && !plan.current && (
                  <div className="absolute top-0 left-0 bg-green-500 text-white px-3 py-1 text-sm font-semibold rounded-br-lg">
                    Plano Básico
                  </div>
                )}
                {plan.enterprisePlan && !plan.current && (
                  <div
                    className="absolute top-0 left-0 text-white px-3 py-1 text-sm font-semibold rounded-br-lg"
                    style={{ backgroundColor: "#a049f2" }}
                  >
                    Plano Empresarial
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div
                    className={`w-12 h-12 mx-auto mb-4 rounded-full ${plan.color} flex items-center justify-center text-white shadow-lg`}
                  >
                    {plan.icon}
                  </div>
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  <CardDescription className="text-gray-600">{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                    {plan.period && <span className="text-gray-600">{plan.period}</span>}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="font-semibold text-green-700 flex items-center gap-2">
                      <Check className="h-4 w-4" />
                      Incluído:
                    </h4>
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {plan.limitations.length > 0 && (
                    <div className="space-y-3 pt-4 border-t">
                      <h4 className="font-semibold text-red-700 flex items-center gap-2">
                        <X className="h-4 w-4" />
                        Limitações:
                      </h4>
                      {plan.limitations.map((limitation, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm text-gray-600">
                          <X className="h-4 w-4 text-red-500 flex-shrink-0" />
                          <span>{limitation}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    className={`w-full mt-6 ${
                      plan.current
                        ? "bg-gray-400 cursor-not-allowed"
                        : plan.basicPlan
                          ? "bg-green-500 hover:bg-green-600"
                          : plan.professionalPlan
                            ? "bg-blue-500 hover:bg-blue-600"
                            : plan.enterprisePlan
                              ? "text-white transition-colors duration-200"
                              : "bg-gray-500 hover:bg-gray-600"
                    } text-white transition-colors duration-200`}
                    style={plan.enterprisePlan && !plan.current ? { backgroundColor: "#a049f2" } : {}}
                    onClick={() => handleChoosePlan(plan.name)}
                    disabled={plan.current}
                  >
                    {plan.current
                      ? "Plano Atual"
                      : plan.basicPlan
                        ? "Escolher Básico"
                        : plan.professionalPlan
                          ? "Escolher Profissional"
                          : plan.enterprisePlan
                            ? "Escolher Empresarial"
                            : "Escolher Plano"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison Table */}
          <Card className="overflow-hidden mb-8">
            <CardHeader className="text-center bg-[#2563eb]">
              <CardTitle className="text-xl lg:text-2xl font-bold text-white">Comparação Detalhada</CardTitle>
              <CardDescription className="text-base text-white">
                Compare todos os recursos disponíveis em cada plano
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {/* Mobile View - Stacked Cards */}
              <div className="block lg:hidden">
                {features.map((category, categoryIndex) => (
                  <div key={categoryIndex} className="border-b last:border-b-0">
                    <div className="bg-[#2563eb] p-4 font-semibold text-white">{category.category}</div>
                    {category.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="p-4 border-b last:border-b-0">
                        <div className="font-medium mb-3">{item.name}</div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div className="text-center">
                            <div className="font-medium text-gray-600 mb-1">Básico</div>
                            {item.basic ? (
                              <Check className="h-4 w-4 text-green-500 mx-auto" />
                            ) : (
                              <X className="h-4 w-4 text-red-500 mx-auto" />
                            )}
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-gray-600 mb-1">Pro</div>
                            {item.pro ? (
                              <Check className="h-4 w-4 text-green-500 mx-auto" />
                            ) : (
                              <X className="h-4 w-4 text-red-500 mx-auto" />
                            )}
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-gray-600 mb-1">Empresarial</div>
                            {item.enterprise ? (
                              <Check className="h-4 w-4 text-green-500 mx-auto" />
                            ) : (
                              <X className="h-4 w-4 text-red-500 mx-auto" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Desktop/Tablet View - Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-4 font-semibold">Recursos</th>
                      <th className="text-center p-4 font-semibold">Básico</th>
                      <th className="text-center p-4 font-semibold">Profissional</th>
                      <th className="text-center p-4 font-semibold">Empresarial</th>
                    </tr>
                  </thead>
                  <tbody>
                    {features.map((category, categoryIndex) => (
                      <React.Fragment key={categoryIndex}>
                        <tr className="bg-[#2563eb]">
                          <td colSpan={4} className="p-4 font-semibold text-white">
                            {category.category}
                          </td>
                        </tr>
                        {category.items.map((item, itemIndex) => (
                          <tr key={itemIndex} className="border-b hover:bg-gray-50">
                            <td className="p-4">{item.name}</td>
                            <td className="text-center p-4">
                              {item.basic ? (
                                <Check className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <X className="h-5 w-5 text-red-500 mx-auto" />
                              )}
                            </td>
                            <td className="text-center p-4">
                              {item.pro ? (
                                <Check className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <X className="h-5 w-5 text-red-500 mx-auto" />
                              )}
                            </td>
                            <td className="text-center p-4">
                              {item.enterprise ? (
                                <Check className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <X className="h-5 w-5 text-red-500 mx-auto" />
                              )}
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Support Section */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="bg-[#2563eb] rounded-2xl p-6">
                  <Headphones className="h-12 w-12 text-white mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-4">Precisa de Ajuda?</h3>
                  <p className="text-white mb-6 leading-relaxed">
                    Nossa equipe está pronta para ajudar você a escolher o melhor plano e migrar seus dados.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button className="bg-white text-[#2563eb] hover:bg-gray-100 px-6 py-3">Falar com Vendas</Button>
                    <Button
                      variant="outline"
                      className="border-white text-white hover:bg-white hover:text-[#2563eb] px-6 py-3 bg-transparent"
                    >
                      Ver FAQ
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
