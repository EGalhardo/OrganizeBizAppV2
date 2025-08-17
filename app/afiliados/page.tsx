"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Copy, DollarSign, Users, PlayCircle, TrendingUp, Eye, Share2, Calendar, Award, Target } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { useToast } from "@/hooks/use-toast"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { supabase } from "@/lib/supabase"
import type { Affiliate, AffiliateStats, AffiliateChartData } from "@/lib/types"

// Mock data for development - will be replaced with real Supabase data
const mockChartData: AffiliateChartData[] = [
  { month: "Jan", referrals: 12, earnings: 1200, conversions: 8 },
  { month: "Fev", referrals: 19, earnings: 1900, conversions: 12 },
  { month: "Mar", referrals: 15, earnings: 1500, conversions: 10 },
  { month: "Abr", referrals: 25, earnings: 2500, conversions: 18 },
  { month: "Mai", referrals: 22, earnings: 2200, conversions: 15 },
  { month: "Jun", referrals: 30, earnings: 3000, conversions: 22 },
]

export default function AfiliadosPage() {
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null)
  const [stats, setStats] = useState<AffiliateStats | null>(null)
  const [chartData, setChartData] = useState<AffiliateChartData[]>(mockChartData)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const loadAffiliateData = async () => {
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

      console.log("[v0] Loading affiliate data for user:", user.id)

      let { data: affiliateData, error: affiliateError } = await supabase
        .from("affiliates")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      if (affiliateError) {
        console.error("[v0] Error loading affiliate:", affiliateError)
        throw affiliateError
      }

      if (!affiliateData) {
        console.log("[v0] Creating new affiliate record")
        const referralCode = `REF${user.id.slice(0, 8).toUpperCase()}`

        const { data: newAffiliate, error: createError } = await supabase
          .from("affiliates")
          .insert({
            user_id: user.id,
            referral_code: referralCode,
            commission_rate: 10.0, // 10% commission rate
            total_referrals: 0,
            total_earnings: 0.0,
            status: "active",
          })
          .select()
          .single()

        if (createError) {
          console.error("[v0] Error creating affiliate:", createError)
          throw createError
        }

        affiliateData = newAffiliate
      }

      setAffiliate(affiliateData)

      const { data: referrals, error: referralsError } = await supabase
        .from("affiliate_referrals")
        .select("*")
        .eq("affiliate_id", affiliateData.id)

      if (referralsError) {
        console.error("[v0] Error loading referrals:", referralsError)
        throw referralsError
      }

      const { data: earnings, error: earningsError } = await supabase
        .from("affiliate_earnings")
        .select("*")
        .eq("affiliate_id", affiliateData.id)
        .order("earned_date", { ascending: false })

      if (earningsError) {
        console.error("[v0] Error loading earnings:", earningsError)
        throw earningsError
      }

      // Calculate statistics with real commission data
      const totalReferrals = referrals?.length || 0
      const activeReferrals = referrals?.filter((r) => r.status === "active" || r.status === "converted").length || 0
      const convertedReferrals = referrals?.filter((r) => r.status === "converted").length || 0
      const totalEarnings = earnings?.reduce((sum, e) => sum + e.amount, 0) || 0
      const pendingEarnings = earnings?.filter((e) => e.status === "pending").reduce((sum, e) => sum + e.amount, 0) || 0
      const paidEarnings = earnings?.filter((e) => e.status === "paid").reduce((sum, e) => sum + e.amount, 0) || 0
      const conversionRate = totalReferrals > 0 ? (convertedReferrals / totalReferrals) * 100 : 0

      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const monthlyEarnings =
        earnings
          ?.filter((e) => {
            const earnedDate = new Date(e.earned_date)
            return earnedDate.getMonth() === currentMonth && earnedDate.getFullYear() === currentYear
          })
          .reduce((sum, e) => sum + e.amount, 0) || 0

      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear
      const lastMonthEarnings =
        earnings
          ?.filter((e) => {
            const earnedDate = new Date(e.earned_date)
            return earnedDate.getMonth() === lastMonth && earnedDate.getFullYear() === lastMonthYear
          })
          .reduce((sum, e) => sum + e.amount, 0) || 0

      const earningsGrowth =
        lastMonthEarnings > 0 ? ((monthlyEarnings - lastMonthEarnings) / lastMonthEarnings) * 100 : 0

      setStats({
        totalReferrals,
        activeReferrals,
        convertedReferrals,
        totalEarnings,
        pendingEarnings,
        paidEarnings,
        conversionRate,
        monthlyEarnings,
        lastMonthEarnings,
        earningsGrowth,
      })

      console.log("[v0] Affiliate data loaded successfully")
    } catch (error) {
      console.error("[v0] Error loading affiliate data:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar dados do afiliado",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    loadAffiliateData()
  }, [])

  const affiliateLink = affiliate ? `https://organizebiz.app/signup?ref=${affiliate.referral_code}` : ""

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(affiliateLink)
      toast({
        title: "Copiado!",
        description: "Link de afiliado copiado para a área de transferência",
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao copiar link",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <TopHeader title="Programa de Afiliados" />
        <div className="flex flex-1">
          <div className="hidden lg:block">
            <Sidebar activeTab="afiliados" />
          </div>
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 lg:pb-6 max-w-7xl mx-auto w-full">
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
    <div className="min-h-screen bg-background flex flex-col">
      <TopHeader title="Programa de Afiliados" />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="afiliados" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 lg:pb-6 max-w-7xl mx-auto w-full">
          <div className="space-y-8">
            {/* Header Section */}
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Award className="h-8 w-8 text-primary" />
                <h1 className="text-3xl md:text-4xl font-bold text-foreground">Dashboard de Afiliados</h1>
              </div>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Acompanhe suas indicações, ganhos e performance em tempo real
              </p>
              {affiliate && (
                <Badge variant="secondary" className="text-sm">
                  Código: {affiliate.referral_code} • Taxa: {affiliate.commission_rate}%
                </Badge>
              )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Link href="/indicados" className="block">
                <Card className="hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total de Indicados</CardTitle>
                    <Users className="h-4 w-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats?.totalReferrals || 0}</div>
                    <p className="text-xs text-blue-100 mt-1">
                      {stats?.activeReferrals || 0} ativos • {stats?.convertedReferrals || 0} convertidos
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/total-ganho" className="block">
                <Card className="hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Ganho</CardTitle>
                    <DollarSign className="h-4 w-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                      }).format(stats?.totalEarnings || 0)}
                    </div>
                    <p className="text-xs text-green-100 mt-1">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                      }).format(stats?.paidEarnings || 0)}{" "}
                      pagos
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/rendimento-mensal" className="block">
                <Card className="hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Este Mês</CardTitle>
                    <Calendar className="h-4 w-4" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                      }).format(stats?.monthlyEarnings || 0)}
                    </div>
                    <div className="flex items-center text-xs text-purple-100 mt-1">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {stats?.earningsGrowth ? `${stats.earningsGrowth.toFixed(1)}%` : "0%"} vs mês anterior
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Card className="hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
                  <Target className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.conversionRate.toFixed(1) || 0}%</div>
                  <div className="mt-2">
                    <Progress value={stats?.conversionRate || 0} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Ganhos por Mês
                  </CardTitle>
                  <CardDescription>Evolução dos seus ganhos ao longo do tempo</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip
                        formatter={(value: number) => [
                          new Intl.NumberFormat("pt-AO", {
                            style: "currency",
                            currency: "AOA",
                          }).format(value),
                          "Ganhos",
                        ]}
                      />
                      <Line
                        type="monotone"
                        dataKey="earnings"
                        stroke="hsl(var(--primary))"
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Indicações vs Conversões
                  </CardTitle>
                  <CardDescription>Comparativo mensal de indicações e conversões</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="referrals" fill="hsl(var(--primary))" name="Indicações" />
                      <Bar dataKey="conversions" fill="hsl(var(--secondary))" name="Conversões" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Affiliate Link Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-primary" />
                  Seu Link de Afiliado
                </CardTitle>
                <CardDescription>Compartilhe este link para começar a ganhar comissões</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input readOnly value={affiliateLink} className="flex-1 font-mono text-sm" />
                  <Button onClick={copyToClipboard} variant="outline" size="icon">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                    <Eye className="h-4 w-4" />
                    Visualizar
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                    <Share2 className="h-4 w-4" />
                    Compartilhar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* How It Works Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayCircle className="h-5 w-5 text-primary" />
                  Como Funciona o Programa
                </CardTitle>
                <CardDescription>Entenda o processo em três passos simples</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                      1
                    </div>
                    <h3 className="font-semibold">Compartilhe seu link</h3>
                    <p className="text-sm text-muted-foreground">
                      Divulgue nas redes sociais, blog ou diretamente com amigos e clientes
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                      2
                    </div>
                    <h3 className="font-semibold">Ganhe por nova assinatura</h3>
                    <p className="text-sm text-muted-foreground">
                      Receba 10% automaticamente sempre que seu indicado pagar a assinatura
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                      3
                    </div>
                    <h3 className="font-semibold">Ganhe mensalmente</h3>
                    <p className="text-sm text-muted-foreground">
                      Continue recebendo 10% automaticamente a cada renovação de assinatura
                    </p>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-green-800 mb-1">Comissões Automáticas</h4>
                      <p className="text-sm text-green-700">
                        Suas comissões são creditadas automaticamente sempre que seus indicados efetuam o pagamento da
                        assinatura. Não é necessário nenhuma ação manual - o sistema processa tudo em tempo real!
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="afiliados" />
      </div>
    </div>
  )
}
