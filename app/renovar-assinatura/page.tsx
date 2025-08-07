"use client"

import { useState, useEffect } from "react" // Ensure useEffect is imported
import { useRouter } from "next/navigation"
import Image from "next/image"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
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

export default function RenovarAssinaturaPage() {
  const router = useRouter()
  const [selectedPlan, setSelectedPlan] = useState("basico")
  const [paymentMethod, setPaymentMethod] = useState("multicaixa")

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  // Current plan info
  const currentPlan = {
    name: "Básico",
    expiryDate: "20/07/2025",
    features: ["Orçamentos", "Relatórios", "Tarefas Básicas"],
    price: "Kz 5.000",
  }

  // Available plans for renewal
  const plans = [
    {
      id: "basico",
      name: "Básico",
      price: "Kz 5.000",
      period: "/mês",
      description: "Ideal para começar",
      icon: <Star className="h-5 w-5" />,
      color: "bg-green-500",
      borderColor: "border-green-500",
      features: ["Até 50 transações/mês", "1 usuário", "Relatórios básicos", "Suporte por email"],
      popular: false,
    },
    {
      id: "profissional",
      name: "Profissional",
      price: "Kz 10.000",
      period: "/mês",
      description: "Para pequenas empresas",
      icon: <Crown className="h-5 w-5" />,
      color: "bg-blue-500",
      borderColor: "border-blue-500",
      features: [
        "Transações ilimitadas",
        "Até 5 usuários",
        "Relatórios avançados",
        "Integração bancária",
        "Suporte prioritário",
      ],
      popular: true,
    },
    {
      id: "premium",
      name: "Empresarial",
      price: "Kz 20.000",
      period: "/mês",
      description: "Para grandes empresas",
      icon: <Zap className="h-5 w-5" />,
      color: "bg-purple-500",
      borderColor: "border-purple-500",
      features: ["Tudo do Profissional", "Usuários ilimitados", "IA personalizada", "API completa", "Suporte 24/7"],
      popular: false,
    },
  ]

  const paymentMethods = [
    { id: "multicaixa", name: "Multicaixa Express", icon: "/images/multicaixa-express-logo.png" },
    { id: "unitel", name: "Unitel Money", icon: "/images/unitel-money-logo.jpg" },
    { id: "debito-direto", name: "Debito Direto", icon: "/images/multicaixa-logo.png" },
    { id: "pagamento-referencia", name: "Pagamento por Referencia", icon: "/images/multicaixa-logo.png" },
  ]

  const selectedPlanData = plans.find((plan) => plan.id === selectedPlan)
  const selectedPaymentData = paymentMethods.find((method) => method.id === paymentMethod)

  const handleRenewNow = () => {
    console.log("Renovating subscription:", { selectedPlan, paymentMethod })
    router.push("/pagamento")
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Renovar Assinatura" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          {/* Current Plan Info */}
          <Card className="mb-6 border-l-4 border-l-orange-500 bg-gradient-to-r from-orange-50 to-white">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-full">
                    <Shield className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-orange-800">Plano Atual</CardTitle>
                    <CardDescription className="text-orange-600">
                      {currentPlan.name} - Expira em {currentPlan.expiryDate}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="outline" className="border-orange-500 text-orange-700 bg-orange-50">
                  <Clock className="h-3 w-3 mr-1" />
                  Ativo
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Recursos incluídos:</p>
                  <div className="flex flex-wrap gap-2">
                    {currentPlan.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="bg-orange-100 text-orange-800">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-orange-700">
                  <AlertCircle className="h-4 w-4" />
                  <span>Renove agora para continuar aproveitando todos os benefícios</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Plan Selection */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-blue-600" />
                Escolha seu novo plano
              </CardTitle>
              <CardDescription>Selecione o plano que melhor atende às suas necessidades</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                      selectedPlan === plan.id
                        ? `${plan.borderColor} bg-blue-50 shadow-md`
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {plan.popular && (
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-blue-500 text-white">Mais Popular</Badge>
                      </div>
                    )}

                    <div className="text-center">
                      <div
                        className={`w-10 h-10 mx-auto mb-3 rounded-full ${plan.color} flex items-center justify-center text-white`}
                      >
                        {plan.icon}
                      </div>
                      <h3 className="font-semibold text-lg mb-1">{plan.name}</h3>
                      <p className="text-sm text-gray-600 mb-3">{plan.description}</p>
                      <div className="mb-4">
                        <span className="text-2xl font-bold text-gray-900">{plan.price}</span>
                        <span className="text-gray-600">{plan.period}</span>
                      </div>

                      <div className="space-y-2 text-left">
                        {plan.features.slice(0, 3).map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                            <span className="text-gray-700">{feature}</span>
                          </div>
                        ))}
                        {plan.features.length > 3 && (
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
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="mb-6">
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
                      {/* Conditionally render Image or span based on icon type */}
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

              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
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
          <Card className="mb-6">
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
                  <p className="font-semibold">{selectedPlanData?.price}/mês</p>
                </div>

                <Separator />

                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-blue-600">{selectedPlanData?.price}/mês</span>
                </div>

                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Próxima cobrança: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Renew Button */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <Button
                onClick={handleRenewNow}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <RefreshCw className="h-5 w-5 mr-2" />
                Renovar Agora
              </Button>
            </CardContent>
          </Card>

          {/* Support Section */}
          <Card>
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

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
