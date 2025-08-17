"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DollarSign, Users, CalendarDays, TrendingUp, Download, Filter, Eye } from "lucide-react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useToast } from "@/hooks/use-toast"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { supabase } from "@/lib/supabase"
import type { Affiliate } from "@/lib/types"

interface MonthlyEarning {
  month: string
  year: number
  amount: number
  referral_bonus: number
  monthly_commission: number
  conversion_bonus: number
  transactions_count: number
}

interface EarningsChartData {
  month: string
  total: number
  bonus: number
  commission: number
  conversion: number
}

export default function TotalGanhoPage() {
  const router = useRouter()
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null)
  const [totalAccumulatedEarnings, setTotalAccumulatedEarnings] = useState(0)
  const [paidEarnings, setPaidEarnings] = useState(0)
  const [pendingEarnings, setPendingEarnings] = useState(0)
  const [totalReferrals, setTotalReferrals] = useState(0)
  const [activeReferrals, setActiveReferrals] = useState(0)
  const [firstEarningDate, setFirstEarningDate] = useState<Date | null>(null)
  const [monthlyHistory, setMonthlyHistory] = useState<MonthlyEarning[]>([])
  const [chartData, setChartData] = useState<EarningsChartData[]>([])
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const loadEarningsData = async () => {
    try {
      setLoading(true)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError || !user) {
        console.log("[v0] User not authenticated:", userError)
        return
      }

      console.log("[v0] Loading earnings data for user:", user.id)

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

      const { data: earnings, error: earningsError } = await supabase
        .from("affiliate_earnings")
        .select(`
          *,
          affiliate_referrals!referral_id (
            referred_user_id,
            referral_code,
            conversion_date
          )
        `)
        .eq("affiliate_id", affiliateData.id)
        .order("earned_date", { ascending: false })

      if (earningsError) {
        console.error("[v0] Error loading earnings:", earningsError)
        throw earningsError
      }

      const { data: referrals, error: referralsError } = await supabase
        .from("affiliate_referrals")
        .select("*")
        .eq("affiliate_id", affiliateData.id)

      if (referralsError) {
        console.error("[v0] Error loading referrals:", referralsError)
        throw referralsError
      }

      const totalEarnings = earnings?.reduce((sum, e) => sum + e.amount, 0) || 0
      const paid = earnings?.filter((e) => e.status === "paid").reduce((sum, e) => sum + e.amount, 0) || 0
      const pending = earnings?.filter((e) => e.status === "pending").reduce((sum, e) => sum + e.amount, 0) || 0
      const totalRefs = referrals?.length || 0
      const activeRefs = referrals?.filter((r) => r.status === "active" || r.status === "converted").length || 0
      const firstEarning = earnings && earnings.length > 0 ? new Date(earnings[earnings.length - 1].earned_date) : null

      setTotalAccumulatedEarnings(totalEarnings)
      setPaidEarnings(paid)
      setPendingEarnings(pending)
      setTotalReferrals(totalRefs)
      setActiveReferrals(activeRefs)
      setFirstEarningDate(firstEarning)

      const monthlyMap = new Map<string, MonthlyEarning>()

      earnings?.forEach((earning) => {
        const date = new Date(earning.earned_date)
        const monthKey = `${date.getFullYear()}-${date.getMonth()}`
        const monthName = date.toLocaleDateString("pt-AO", { month: "long" })
        const year = date.getFullYear()

        if (!monthlyMap.has(monthKey)) {
          monthlyMap.set(monthKey, {
            month: monthName,
            year,
            amount: 0,
            referral_bonus: 0,
            monthly_commission: 0,
            conversion_bonus: 0,
            transactions_count: 0,
          })
        }

        const monthData = monthlyMap.get(monthKey)!
        monthData.amount += earning.amount
        monthData.transactions_count += 1

        switch (earning.earning_type) {
          case "referral_bonus":
            monthData.referral_bonus += earning.amount
            break
          case "monthly_commission":
            monthData.monthly_commission += earning.amount
            break
          case "conversion_bonus":
            monthData.conversion_bonus += earning.amount
            break
        }
      })

      const monthlyData = Array.from(monthlyMap.values()).sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year
        return new Date(`${a.month} 1, ${a.year}`).getMonth() - new Date(`${b.month} 1, ${b.year}`).getMonth()
      })

      setMonthlyHistory(monthlyData)

      const chartMonthlyData = monthlyData
        .slice(0, 6)
        .reverse()
        .map((item) => ({
          month: item.month.substring(0, 3),
          total: item.amount,
          bonus: item.referral_bonus,
          commission: item.monthly_commission,
          conversion: item.conversion_bonus,
        }))

      setChartData(chartMonthlyData)

      console.log("[v0] Earnings data loaded successfully")
    } catch (error) {
      console.error("[v0] Error loading earnings data:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar dados de ganhos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    loadEarningsData()
  }, [])

  const filteredHistory = monthlyHistory.filter((item) => {
    if (yearFilter !== "all" && item.year.toString() !== yearFilter) return false
    if (typeFilter !== "all") {
      switch (typeFilter) {
        case "referral_bonus":
          return item.referral_bonus > 0
        case "monthly_commission":
          return item.monthly_commission > 0
        case "conversion_bonus":
          return item.conversion_bonus > 0
      }
    }
    return true
  })

  const exportData = () => {
    const csvContent = [
      ["Mês", "Ano", "Total", "Bônus Indicação", "Comissão Mensal", "Bônus Conversão", "Transações"],
      ...filteredHistory.map((item) => [
        item.month,
        item.year.toString(),
        item.amount.toString(),
        item.referral_bonus.toString(),
        item.monthly_commission.toString(),
        item.conversion_bonus.toString(),
        item.transactions_count.toString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `total-ganhos-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Exportado!",
      description: "Dados de ganhos exportados com sucesso",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <TopHeader title="Total Ganho" showBackButton={true} />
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
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <TopHeader title="Total Ganho" showBackButton={true} />

      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar activeTab="afiliados" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Acumulado</CardTitle>
                  <DollarSign className="h-5 w-5" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                    }).format(totalAccumulatedEarnings)}
                  </div>
                  <p className="text-xs text-blue-100">Desde o início do programa</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Ganhos Pagos</CardTitle>
                  <TrendingUp className="h-5 w-5" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                    }).format(paidEarnings)}
                  </div>
                  <p className="text-xs text-green-100">
                    {new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                    }).format(pendingEarnings)}{" "}
                    pendentes
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total de Indicados</CardTitle>
                  <Users className="h-5 w-5" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalReferrals}</div>
                  <p className="text-xs text-purple-100">{activeReferrals} ativos</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Primeiro Ganho</CardTitle>
                  <CalendarDays className="h-5 w-5" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {firstEarningDate ? firstEarningDate.toLocaleDateString("pt-AO") : "N/A"}
                  </div>
                  <p className="text-xs text-orange-100">Data do primeiro rendimento</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Evolução dos Ganhos (Últimos 6 Meses)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number, name: string) => [
                        new Intl.NumberFormat("pt-AO", {
                          style: "currency",
                          currency: "AOA",
                        }).format(value),
                        name === "total"
                          ? "Total"
                          : name === "bonus"
                            ? "Bônus"
                            : name === "commission"
                              ? "Comissão"
                              : "Conversão",
                      ]}
                    />
                    <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={3} name="total" />
                    <Line type="monotone" dataKey="bonus" stroke="hsl(var(--secondary))" strokeWidth={2} name="bonus" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Histórico Detalhado
                  </span>
                  <Button onClick={exportData} variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filtrar por ano" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os anos</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                      <SelectItem value="2023">2023</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filtrar por tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os tipos</SelectItem>
                      <SelectItem value="referral_bonus">Bônus de Indicação</SelectItem>
                      <SelectItem value="monthly_commission">Comissão Mensal</SelectItem>
                      <SelectItem value="conversion_bonus">Bônus de Conversão</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Período</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Bônus Indicação</TableHead>
                        <TableHead className="text-right">Comissão Mensal</TableHead>
                        <TableHead className="text-right">Bônus Conversão</TableHead>
                        <TableHead className="text-center">Transações</TableHead>
                        <TableHead className="w-[100px]">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredHistory.length > 0 ? (
                        filteredHistory.map((entry, index) => (
                          <TableRow key={index} className="hover:bg-muted/50">
                            <TableCell className="font-medium">
                              {entry.month} {entry.year}
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              {new Intl.NumberFormat("pt-AO", {
                                style: "currency",
                                currency: "AOA",
                              }).format(entry.amount)}
                            </TableCell>
                            <TableCell className="text-right">
                              {new Intl.NumberFormat("pt-AO", {
                                style: "currency",
                                currency: "AOA",
                              }).format(entry.referral_bonus)}
                            </TableCell>
                            <TableCell className="text-right">
                              {new Intl.NumberFormat("pt-AO", {
                                style: "currency",
                                currency: "AOA",
                              }).format(entry.monthly_commission)}
                            </TableCell>
                            <TableCell className="text-right">
                              {new Intl.NumberFormat("pt-AO", {
                                style: "currency",
                                currency: "AOA",
                              }).format(entry.conversion_bonus)}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="secondary">{entry.transactions_count}</Badge>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            Nenhum histórico de ganhos encontrado para os filtros aplicados.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg">
              <span className="font-semibold">Nota:</span> Esta página mostra todo o histórico de ganhos como afiliado
              desde o início. Os valores incluem bônus de indicação, comissões mensais recorrentes e bônus de conversão
              processados automaticamente sempre que seus indicados efetuam pagamentos de assinatura. Use os filtros
              para analisar períodos específicos ou tipos de ganhos.
            </div>
          </div>
        </main>
      </div>

      <div className="lg:hidden">
        <BottomNav activeTab="afiliados" />
      </div>
    </div>
  )
}
