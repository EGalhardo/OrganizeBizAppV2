"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useToast } from "@/hooks/use-toast"
import { DollarSign, Users, Calendar, TrendingUp, Download, Eye, Target } from "lucide-react"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { supabase } from "@/lib/supabase"
import type { Affiliate } from "@/lib/types"
import { ProtectedRoute } from "@/components/auth-guard"

// Extended interface for monthly referral with earnings details
interface MonthlyReferralData {
  id: string
  name: string
  email: string
  avatar?: string
  status: string
  referral_date: Date
  subscription_status: string
  monthly_value: number
  total_earned: number
  last_payment_date?: Date
  conversion_date?: Date
}

// Interface for earnings breakdown
interface EarningsBreakdown {
  type: string
  amount: number
  count: number
  color: string
}

export default function RendimentoMensalPage() {
  const router = useRouter()
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null)
  const [monthlyReferrals, setMonthlyReferrals] = useState<MonthlyReferralData[]>([])
  const [totalMonthlyEarnings, setTotalMonthlyEarnings] = useState(0)
  const [activeReferralsCount, setActiveReferralsCount] = useState(0)
  const [earningsBreakdown, setEarningsBreakdown] = useState<EarningsBreakdown[]>([])
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7))
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const loadMonthlyData = async () => {
    try {
      setLoading(true)

      // Get current user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError || !user) {
        console.log("[v0] User not authenticated:", userError)
        return
      }

      console.log("[v0] Loading monthly data for user:", user.id)

      // Get user's affiliate record
      const { data: affiliateData, error: affiliateError } = await supabase
        .from("affiliates")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      if (affiliateError) {
        console.error("[v0] Error loading affiliate:", affiliateError)
        throw affiliateError
      }

      if (!affiliateData) {
        console.log("[v0] No affiliate record found")
        return
      }

      setAffiliate(affiliateData)

      // Parse selected month
      const [year, month] = selectedMonth.split("-").map(Number)
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0, 23, 59, 59)

      console.log("[v0] Loading data for period:", startDate, "to", endDate)

      const { data: referrals, error: referralsError } = await supabase
        .from("affiliate_referrals")
        .select("*")
        .eq("affiliate_id", affiliateData.id)
        .order("created_at", { ascending: false })

      if (referralsError) {
        console.error("[v0] Error loading referrals:", referralsError)
        throw referralsError
      }

      // Load earnings for the selected month
      const { data: earnings, error: earningsError } = await supabase
        .from("affiliate_earnings")
        .select("*")
        .eq("affiliate_id", affiliateData.id)
        .gte("earned_date", startDate.toISOString())
        .lte("earned_date", endDate.toISOString())

      if (earningsError) {
        console.error("[v0] Error loading earnings:", earningsError)
        throw earningsError
      }

      const processedReferrals: MonthlyReferralData[] = (referrals || []).map((referral, index) => {
        // Calculate earnings for this referral in the selected month
        const referralEarnings = earnings?.filter((e) => e.referral_id === referral.id) || []
        const monthlyValue = referralEarnings.reduce((sum, e) => sum + e.amount, 0)

        return {
          id: referral.id,
          name: `Indicado ${index + 1}`,
          email: `indicado${index + 1}@exemplo.com`,
          status: referral.status,
          referral_date: new Date(referral.created_at),
          subscription_status:
            referral.status === "converted"
              ? "Ativo"
              : referral.status === "active"
                ? "Ativo"
                : referral.status === "pending"
                  ? "Pendente"
                  : "Inativo",
          monthly_value: monthlyValue,
          total_earned: monthlyValue, // For this month
          conversion_date: referral.conversion_date ? new Date(referral.conversion_date) : undefined,
        }
      })

      // Filter only referrals that generated earnings this month
      const activeMonthlyReferrals = processedReferrals.filter((r) => r.monthly_value > 0)
      setMonthlyReferrals(activeMonthlyReferrals)

      // Calculate totals
      const totalEarnings = earnings?.reduce((sum, e) => sum + e.amount, 0) || 0
      const activeCount = activeMonthlyReferrals.length

      setTotalMonthlyEarnings(totalEarnings)
      setActiveReferralsCount(activeCount)

      // Calculate earnings breakdown
      const breakdown: EarningsBreakdown[] = [
        {
          type: "Bônus de Indicação",
          amount:
            earnings?.filter((e) => e.earning_type === "referral_bonus").reduce((sum, e) => sum + e.amount, 0) || 0,
          count: earnings?.filter((e) => e.earning_type === "referral_bonus").length || 0,
          color: "#3b82f6",
        },
        {
          type: "Comissão Mensal",
          amount:
            earnings?.filter((e) => e.earning_type === "monthly_commission").reduce((sum, e) => sum + e.amount, 0) || 0,
          count: earnings?.filter((e) => e.earning_type === "monthly_commission").length || 0,
          color: "#10b981",
        },
        {
          type: "Bônus de Conversão",
          amount:
            earnings?.filter((e) => e.earning_type === "conversion_bonus").reduce((sum, e) => sum + e.amount, 0) || 0,
          count: earnings?.filter((e) => e.earning_type === "conversion_bonus").length || 0,
          color: "#f59e0b",
        },
      ].filter((item) => item.amount > 0)

      setEarningsBreakdown(breakdown)

      console.log("[v0] Monthly data loaded successfully")
    } catch (error) {
      console.error("[v0] Error loading monthly data:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar dados mensais",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    loadMonthlyData()
  }, [selectedMonth])

  // Export monthly data
  const exportMonthlyData = () => {
    const csvContent = [
      ["Nome", "Email", "Status", "Data Indicação", "Status Assinatura", "Valor Mensal"],
      ...monthlyReferrals.map((referral) => [
        referral.name,
        referral.email,
        referral.status,
        referral.referral_date.toLocaleDateString("pt-AO"),
        referral.subscription_status,
        referral.monthly_value.toString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `rendimento-mensal-${selectedMonth}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Exportado!",
      description: "Dados mensais exportados com sucesso",
    })
  }

  // Generate month options for the last 12 months
  const getMonthOptions = () => {
    const options = []
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const value = date.toISOString().slice(0, 7)
      const label = date.toLocaleDateString("pt-AO", { month: "long", year: "numeric" })
      options.push({ value, label })
    }
    return options
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <TopHeader title="Rendimento Mensal" showBackButton={true} />
          <div className="flex">
            <div className="hidden lg:block">
              <Sidebar activeTab="afiliados" />
            </div>
            <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            </main>
          </div>
          <div className="lg:hidden">
            <BottomNav activeTab="afiliados" />
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <TopHeader title="Rendimento Mensal" showBackButton={true} />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="afiliados" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
            <div className="space-y-6">
              {/* Month Selector */}
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-blue-600" />
                      Selecionar Período
                    </span>
                    <Button
                      onClick={exportMonthlyData}
                      variant="outline"
                      size="sm"
                      className="border-green-200 hover:bg-green-50 bg-transparent"
                    >
                      <Download className="h-4 w-4 mr-2 text-green-600" />
                      Exportar
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-full md:w-64 border border-gray-300">
                      <SelectValue placeholder="Selecionar mês" />
                    </SelectTrigger>
                    <SelectContent>
                      {getMonthOptions().map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Summary Cards */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 pt-8 pb-4">
                {/* Total do Mês Card */}
                <div className="bg-blue-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Total do Mês</h3>
                    <DollarSign className="h-5 w-5 opacity-90" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-2xl font-bold mb-1">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                      }).format(totalMonthlyEarnings)}
                    </div>
                    <p className="text-xs opacity-80">Ganhos no período selecionado</p>
                  </div>
                </div>

                {/* Indicados Ativos Card */}
                <div className="bg-green-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Indicados Ativos</h3>
                    <Users className="h-5 w-5 opacity-90" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-2xl font-bold mb-1">{activeReferralsCount}</div>
                    <p className="text-xs opacity-80">Geraram ganhos este mês</p>
                  </div>
                </div>

                {/* Média por Indicado Card */}
                <div className="bg-purple-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Média por Indicado</h3>
                    <Target className="h-5 w-5 opacity-90" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-2xl font-bold mb-1">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                      }).format(activeReferralsCount > 0 ? totalMonthlyEarnings / activeReferralsCount : 0)}
                    </div>
                    <p className="text-xs opacity-80">Valor médio por indicado</p>
                  </div>
                </div>

                {/* Tipos de Ganho Card */}
                <div className="bg-orange-500 text-white rounded-lg shadow-lg p-6 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium opacity-90">Tipos de Ganho</h3>
                    <TrendingUp className="h-5 w-5 opacity-90" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="text-2xl font-bold mb-1">{earningsBreakdown.length}</div>
                    <p className="text-xs opacity-80">Diferentes tipos de comissão</p>
                  </div>
                </div>
              </div>

              {/* Earnings Breakdown Charts */}
              {earningsBreakdown.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-purple-700">Distribuição por Tipo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={earningsBreakdown}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            dataKey="amount"
                            nameKey="type"
                          >
                            {earningsBreakdown.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => [
                              new Intl.NumberFormat("pt-AO", {
                                style: "currency",
                                currency: "AOA",
                              }).format(value),
                              "Valor",
                            ]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-orange-700">Valores por Tipo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={earningsBreakdown}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="type" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <Tooltip
                            formatter={(value: number) => [
                              new Intl.NumberFormat("pt-AO", {
                                style: "currency",
                                currency: "AOA",
                              }).format(value),
                              "Valor",
                            ]}
                          />
                          <Bar dataKey="amount" fill="hsl(var(--primary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Monthly Referrals Table */}
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-green-700">
                    Indicados Ativos no Período ({monthlyReferrals.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {monthlyReferrals.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Nenhum ganho no período</h3>
                      <p className="text-muted-foreground">Não houve ganhos de indicados no mês selecionado.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[60px]">Avatar</TableHead>
                            <TableHead>Nome/Email</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Data Indicação</TableHead>
                            <TableHead>Status Assinatura</TableHead>
                            <TableHead className="text-right">Valor Mensal</TableHead>
                            <TableHead className="w-[100px]">Ações</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {monthlyReferrals.map((referral) => (
                            <TableRow key={referral.id} className="hover:bg-muted/50">
                              <TableCell>
                                <Avatar className="h-10 w-10">
                                  <AvatarImage
                                    src={
                                      referral.avatar ||
                                      `/placeholder.svg?height=40&width=40&text=${referral.name.charAt(0) || "/placeholder.svg"}`
                                    }
                                    alt={referral.name}
                                  />
                                  <AvatarFallback>{referral.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{referral.name}</p>
                                  <p className="text-sm text-muted-foreground">{referral.email}</p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    referral.status === "converted"
                                      ? "default"
                                      : referral.status === "active"
                                        ? "secondary"
                                        : "outline"
                                  }
                                >
                                  {referral.status === "converted"
                                    ? "Convertido"
                                    : referral.status === "active"
                                      ? "Ativo"
                                      : "Pendente"}
                                </Badge>
                              </TableCell>
                              <TableCell>{referral.referral_date.toLocaleDateString("pt-AO")}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={referral.subscription_status === "Ativo" ? "default" : "secondary"}
                                  className={referral.subscription_status === "Ativo" ? "bg-green-500" : ""}
                                >
                                  {referral.subscription_status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right font-semibold">
                                {new Intl.NumberFormat("pt-AO", {
                                  style: "currency",
                                  currency: "AOA",
                                }).format(referral.monthly_value)}
                              </TableCell>
                              <TableCell>
                                <Button variant="ghost" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Info Note */}
              <div className="text-sm text-black bg-green-100 p-4 rounded-lg border border-green-200">
                <span className="font-semibold">Nota:</span> Esta página mostra os ganhos mensais detalhados do programa
                de afiliados. Selecione diferentes meses para analisar a evolução dos seus rendimentos. Os valores
                incluem todas as comissões geradas pelos seus indicados no período selecionado.
              </div>
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden">
          <BottomNav activeTab="afiliados" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
