"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { format } from "date-fns"
import { ExternalLink, DollarSign } from "lucide-react"

interface Indicado {
  id: string
  user_name: string
  user_email: string
  avatar_url?: string
  status: "active" | "pending" | "inactive"
  subscription_plan?: string
  created_at: string
  commission_earned: number
  last_payment_date?: string
}

export default function IndicadosPage() {
  const router = useRouter()
  const { user } = useAuth()

  const [indicadosList, setIndicadosList] = useState<Indicado[]>([])
  const [totalCommissions, setTotalCommissions] = useState(0)

  const { data: referralData, loading } = usePageData({
    table: "referrals",
    select: "*",
    orderBy: { column: "created_at", ascending: false },
  })

  const { data: earningsData } = usePageData({
    table: "affiliate_earnings",
    select: "*",
    filters: { referrer_id: user?.id },
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (referralData && earningsData) {
      const processedIndicados: Indicado[] = referralData.map((referral) => {
        const userEarnings = earningsData.filter((earning) => earning.referral_id === referral.id)
        const totalEarned = userEarnings.reduce((sum, earning) => sum + (earning.amount || 0), 0)
        const lastPayment = userEarnings.length > 0 ? userEarnings[0].created_at : undefined

        return {
          id: referral.id,
          user_name: referral.referred_user_name || "Usuário",
          user_email: referral.referred_user_email || "",
          avatar_url: referral.referred_user_avatar,
          status: referral.status || "pending",
          subscription_plan: referral.subscription_plan,
          created_at: referral.created_at,
          commission_earned: totalEarned,
          last_payment_date: lastPayment,
        }
      })

      setIndicadosList(processedIndicados)

      // Calcular total de comissões
      const total = processedIndicados.reduce((sum, indicado) => sum + indicado.commission_earned, 0)
      setTotalCommissions(total)
    }
  }, [referralData, earningsData])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "pending":
        return "secondary"
      case "inactive":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Ativo"
      case "pending":
        return "Pendente"
      case "inactive":
        return "Inativo"
      default:
        return "Pendente"
    }
  }

  const getPlanText = (plan?: string) => {
    switch (plan) {
      case "basic":
        return "Básico"
      case "professional":
        return "Profissional"
      case "enterprise":
        return "Empresarial"
      default:
        return "N/A"
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Nº de Indicados" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-6xl mx-auto">
          <div className="grid gap-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total de Indicados</p>
                      <p className="text-2xl font-bold">{indicadosList.length}</p>
                    </div>
                    <ExternalLink className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Indicados Ativos</p>
                      <p className="text-2xl font-bold text-green-600">
                        {indicadosList.filter((i) => i.status === "active").length}
                      </p>
                    </div>
                    <ExternalLink className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Comissões Totais</p>
                      <p className="text-2xl font-bold text-purple-600">
                        Kz {totalCommissions.toLocaleString("pt-AO")}
                      </p>
                    </div>
                    <DollarSign className="h-8 w-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle>Lista de Indicados</CardTitle>
                <p className="text-sm text-gray-600">
                  Acompanhe todos os usuários que se registraram através do seu link de afiliado
                </p>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Carregando indicados...</p>
                  </div>
                ) : indicadosList.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">Você ainda não tem indicados.</p>
                    <Button onClick={() => router.push("/afiliados")} className="bg-blue-600 hover:bg-blue-700">
                      Começar a Indicar
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[60px]">Foto</TableHead>
                          <TableHead>Nome</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Plano</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Data de Indicação</TableHead>
                          <TableHead>Comissão Ganha</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {indicadosList.map((indicado) => (
                          <TableRow key={indicado.id} className="hover:bg-muted/50 transition-colors duration-200">
                            <TableCell>
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={indicado.avatar_url || "/placeholder.svg"} alt={indicado.user_name} />
                                <AvatarFallback>{indicado.user_name.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                            </TableCell>
                            <TableCell className="font-medium">{indicado.user_name}</TableCell>
                            <TableCell className="text-sm text-gray-600">{indicado.user_email}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{getPlanText(indicado.subscription_plan)}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusColor(indicado.status)}>{getStatusText(indicado.status)}</Badge>
                            </TableCell>
                            <TableCell>{format(new Date(indicado.created_at), "dd/MM/yyyy")}</TableCell>
                            <TableCell className="font-semibold text-green-600">
                              Kz {indicado.commission_earned.toLocaleString("pt-AO")}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-bold">Nota:</span> Esta página mostra todos os usuários que se registraram através
              do seu link de afiliado. As comissões são calculadas automaticamente com base nas assinaturas ativas.
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
