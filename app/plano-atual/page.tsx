"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Check, Calendar, DollarSign, Download, Shield, Headphones, Ban } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import Link from "next/link"
import { useEffect } from "react" // Ensure useEffect is imported

export default function PlanoAtualPage() {
  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Plano Atual" />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          {/* Plan Details */}
          <Card className="mb-6 hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Detalhes do Plano</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">Plano Profissional</h3>
                </div>
                <Badge className="bg-blue-600 hover:bg-blue-700 text-white w-fit">Ativo</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-[#2563eb] border border-[#2563eb] rounded-lg text-white">
                  <Calendar className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-sm text-white">Data de Início</p>
                    <p className="font-medium">15/05/2025</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-[#16a34a] border border-[#16a34a] rounded-lg text-white">
                  <Calendar className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-sm text-white">Próxima Renovação</p>
                    <p className="font-medium">15/12/2025</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-[#9333ea] border border-[#9333ea] rounded-lg sm:col-span-2 lg:col-span-1 text-white">
                  <DollarSign className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-sm text-white">Valor</p>
                    <p className="font-medium">Kz 10,000/mês</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Plan Benefits */}
          <Card className="mb-6 hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Benefícios do Plano</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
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
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="mb-6 hover:shadow-lg transition-shadow duration-200">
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
                    className="border-blue-600 text-blue-600 hover:bg-blue-50 w-fit bg-transparent"
                  >
                    Alterar Método de Pagamento
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Subscription Actions */}
          <Card className="mb-6 hover:shadow-lg transition-shadow duration-200">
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
                  <Button variant="outline" className="bg-[#16a34a] hover:bg-[#148a3e] text-white w-full">
                    Histórico de Cobrança
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Informational Message */}
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="pt-6">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm sm:text-base text-amber-800">
                    Após o cancelamento, você terá acesso até o final do período pago. Sua assinatura não será renovada
                    automaticamente.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Removido o componente PlanRenewalDialog */}
          {/* <PlanRenewalDialog open={showRenewalDialog} onOpenChange={setShowRenewalDialog} /> */}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
