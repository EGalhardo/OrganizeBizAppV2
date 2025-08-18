"use client"

import React, { useEffect } from "react" // Ensure useEffect is imported
import { useRouter } from "next/navigation"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, X, Star, Crown, Zap, Headphones } from "lucide-react"
import { ProtectedRoute } from "@/components/auth-guard"

export default function AssinaturaPage() {
  const router = useRouter()

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  const plans = [
    {
      name: "Básico",
      price: "Kz5.000",
      period: "",
      description: "Ideal para começar",
      icon: <Star className="h-6 w-6" />,
      color: "bg-[#22c55e]",
      features: ["Até 50 transações/mês", "1 usuário", "Relatórios básicos", "Suporte por email", "Backup semanal"],
      limitations: ["Sem integração com bancos", "Sem relatórios avançados", "Sem suporte prioritário"],
      popular: false,
      current: false,
      basicPlan: true,
    },
    {
      name: "Profissional",
      price: "Kz10.000",
      period: "/mês",
      description: "Para pequenas empresas",
      icon: <Crown className="h-6 w-6" />,
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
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
      popular: false,
      current: false,
      professionalPlan: true,
    },
    {
      name: "Empresarial",
      price: "Kz20.000",
      period: "/mês",
      description: "Para grandes empresas",
      icon: <Zap className="h-6 w-6" />,
      color: "bg-gradient-to-r from-purple-500 to-purple-600",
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
      current: false,
      enterprisePlan: true,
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

  const handleChoosePlan = (planName: string) => {
    console.log(`Chosen plan: ${planName}`)
    router.push("/metodo-de-pagamento") // Navigate to the payment method page
  }

  return (
    <ProtectedRoute>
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
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 lg:mb-12">
              {plans.map((plan, index) => (
                <Card
                  key={index}
                  className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white ${
                    plan.professionalPlan ? "ring-2 ring-blue-500 shadow-lg" : ""
                  } ${plan.basicPlan ? "ring-2 ring-green-500" : ""} ${plan.enterprisePlan ? "ring-2 shadow-lg" : ""}`}
                  style={plan.name === "Empresarial" ? { borderColor: "#a049f2" } : {}}
                >
                  {plan.professionalPlan && (
                    <div className="absolute top-0 left-0 bg-blue-500 text-white px-3 py-1 text-sm font-semibold rounded-br-lg">
                      Plano Profissional
                    </div>
                  )}
                  {plan.basicPlan && (
                    <div className="absolute top-0 left-0 bg-green-500 text-white px-3 py-1 text-sm font-semibold rounded-br-lg">
                      Plano Básico
                    </div>
                  )}
                  {plan.enterprisePlan && (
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
                        plan.basicPlan
                          ? "bg-green-500 hover:bg-green-600"
                          : plan.professionalPlan
                            ? "bg-blue-500 hover:bg-blue-600"
                            : plan.enterprisePlan
                              ? "text-white transition-colors duration-200"
                              : "bg-gray-500 hover:bg-gray-600"
                      } text-white transition-colors duration-200`}
                      style={plan.enterprisePlan ? { backgroundColor: "#a049f2" } : {}}
                      onClick={() => handleChoosePlan(plan.name)} // Add onClick handler
                    >
                      {plan.basicPlan
                        ? "Plano Básico"
                        : plan.professionalPlan
                          ? "Plano Profissional"
                          : plan.enterprisePlan
                            ? "Plano Empresarial"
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
                    <thead className="bg-white">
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
                            <tr
                              key={itemIndex}
                              className={`border-b hover:bg-white ${
                                [
                                  "Controle de Caixa",
                                  "Gestão de Estoque",
                                  "Relatórios Básicos",
                                  "Relatórios Avançados",
                                  "Análise Preditiva",
                                  "1 Usuário",
                                  "Até 5 Usuários",
                                  "Usuários Ilimitados",
                                  "Controle de Permissões",
                                  "Suporte por Email",
                                  "Suporte Prioritário",
                                  "Suporte 24/7",
                                  "Backup Semanal",
                                  "Backup Diário",
                                  "Backup em Tempo Real",
                                ].includes(item.name)
                                  ? "bg-white"
                                  : ""
                              }`}
                            >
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
            <Card className="bg-white">
              <CardContent className="pt-6 bg-white">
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
    </ProtectedRoute>
  )
}
