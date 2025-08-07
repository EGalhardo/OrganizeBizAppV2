import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Crown, DollarSign, Calendar, Users } from 'lucide-react'
import { Progress } from "@/components/ui/progress"
import { PlanRenewalDialog } from "@/components/dialogs/plan-renewal-dialog"
import { useState } from "react"
import Link from "next/link"

export default function PlanoAtualPage() {
  const [isRenewalDialogOpen, setIsRenewalDialogOpen] = useState(false)

  const currentPlan = {
    name: "Plano Premium",
    price: 10000, // Kz
    billingCycle: "Mensal",
    nextBillingDate: "2023-11-15",
    features: [
      "Gestão de Caixa Ilimitada",
      "Gestão de Estoque Avançada",
      "Gestão de Clientes e Fornecedores",
      "Relatórios e Análises Completas",
      "Suporte Prioritário",
      "5 Usuários Adicionais",
      "Acesso a Guias e Modelos Premium",
    ],
    usage: {
      users: { current: 3, limit: 5 },
      storage: { current: 1.5, limit: 10, unit: "GB" },
      reports: { current: 25, limit: 50, unit: "relatórios" },
    },
  }

  const renewalOptions = [
    { id: "premium_monthly", name: "Plano Premium", price: 10000, duration: "mês" },
    { id: "premium_quarterly", name: "Plano Premium (Trimestral)", price: 27000, duration: "3 meses" }, // 10% off
    { id: "premium_annual", name: "Plano Premium (Anual)", price: 108000, duration: "ano" }, // 10% off
    { id: "enterprise", name: "Plano Enterprise", price: 25000, duration: "mês" }, // Exemplo de upgrade
  ]

  const handleOpenRenewalDialog = () => setIsRenewalDialogOpen(true)
  const handleCloseRenewalDialog = () => setIsRenewalDialogOpen(false)

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Seu Plano Atual</CardTitle>
              <CardDescription>
                Visualize os detalhes do seu plano de assinatura e gerencie sua renovação.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Crown className="h-5 w-5 text-yellow-500" />
                    Detalhes do Plano
                  </h3>
                  <p className="text-2xl font-bold text-blue-600 mb-2">{currentPlan.name}</p>
                  <p className="text-lg text-muted-foreground mb-1">
                    Preço: Kz {currentPlan.price.toFixed(2)} / {currentPlan.billingCycle}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Próxima Cobrança: {currentPlan.nextBillingDate}
                  </p>
                  <Button onClick={handleOpenRenewalDialog} className="mt-4">
                    Renovar / Mudar Plano
                  </Button>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Recursos Inclusos
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {currentPlan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid gap-4">
                <h3 className="text-lg font-semibold mt-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-500" />
                  Uso do Plano
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <CardTitle className="text-md mb-2">Usuários</CardTitle>
                    <Progress value={(currentPlan.usage.users.current / currentPlan.usage.users.limit) * 100} className="h-2 mb-2" />
                    <CardDescription className="text-sm">
                      {currentPlan.usage.users.current} de {currentPlan.usage.users.limit} usuários
                    </CardDescription>
                  </Card>
                  <Card className="p-4">
                    <CardTitle className="text-md mb-2">Armazenamento</CardTitle>
                    <Progress value={(currentPlan.usage.storage.current / currentPlan.usage.storage.limit) * 100} className="h-2 mb-2" />
                    <CardDescription className="text-sm">
                      {currentPlan.usage.storage.current} {currentPlan.usage.storage.unit} de {currentPlan.usage.storage.limit} {currentPlan.usage.storage.unit}
                    </CardDescription>
                  </Card>
                  <Card className="p-4">
                    <CardTitle className="text-md mb-2">Relatórios Gerados</CardTitle>
                    <Progress value={(currentPlan.usage.reports.current / currentPlan.usage.reports.limit) * 100} className="h-2 mb-2" />
                    <CardDescription className="text-sm">
                      {currentPlan.usage.reports.current} de {currentPlan.usage.reports.limit} {currentPlan.usage.reports.unit}
                    </CardDescription>
                  </Card>
                </div>
              </div>

              <div className="grid gap-4 mt-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  Gerenciar Assinatura
                </h3>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/metodo-de-pagamento" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Método de Pagamento
                    </Button>
                  </Link>
                  <Link href="/historico-cobranca" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Histórico de Cobrança
                    </Button>
                  </Link>
                  <Link href="/cancelar-assinatura" className="flex-1">
                    <Button variant="destructive" className="w-full">
                      Cancelar Assinatura
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
      <PlanRenewalDialog
        open={isRenewalDialogOpen}
        onOpenChange={setIsRenewalDialogOpen}
        currentPlan={currentPlan.name}
        renewalOptions={renewalOptions}
      />
    </div>
  )
}
