"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { useToast } from "@/hooks/use-toast"
import { Search, Filter, Users, Calendar, TrendingUp, Eye } from "lucide-react"
import { supabase } from "@/lib/supabase"
import type { AffiliateReferral } from "@/lib/types"
import { ProtectedRoute } from "@/components/auth-guard"

// Extended interface for referral with user details
interface ReferralWithUser extends AffiliateReferral {
  referred_user?: {
    id: string
    email: string
    name?: string
  }
  subscription_info?: {
    plan_name: string
    status: string
    value: number
  }
}

export default function IndicadosPage() {
  const [referrals, setReferrals] = useState<ReferralWithUser[]>([])
  const [filteredReferrals, setFilteredReferrals] = useState<ReferralWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("all")
  const { toast } = useToast()

  const loadReferrals = async () => {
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

      console.log("[v0] Loading referrals for user:", user.id)

      // Get user's affiliate record
      const { data: affiliate, error: affiliateError } = await supabase
        .from("affiliates")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      if (affiliateError) {
        console.error("[v0] Error loading affiliate:", affiliateError)
        throw affiliateError
      }

      if (!affiliate) {
        console.log("[v0] No affiliate record found")
        setReferrals([])
        setFilteredReferrals([])
        return
      }

      // Load referrals without JOIN - get basic referral data first
      const { data: referralsData, error: referralsError } = await supabase
        .from("affiliate_referrals")
        .select("*")
        .eq("affiliate_id", affiliate.id)
        .order("created_at", { ascending: false })

      if (referralsError) {
        console.error("[v0] Error loading referrals:", referralsError)
        throw referralsError
      }

      // Transform data to include user details (using available data)
      const transformedReferrals: ReferralWithUser[] = (referralsData || []).map((referral) => ({
        ...referral,
        referred_user: {
          id: referral.referred_user_id,
          email: `user-${referral.referred_user_id.slice(0, 8)}@example.com`, // Placeholder since we don't have access to auth.users
          name: `Usuário ${referral.referral_code}`,
        },
        subscription_info: {
          plan_name: "Plano Básico",
          status: referral.status,
          value: referral.subscription_value || 0,
        },
      }))

      setReferrals(transformedReferrals)
      setFilteredReferrals(transformedReferrals)

      console.log("[v0] Referrals loaded successfully:", transformedReferrals.length)
    } catch (error) {
      console.error("[v0] Error loading referrals:", error)
      toast({
        title: "Erro",
        description: "Erro ao carregar lista de indicados",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Filter referrals based on search and filters
  const applyFilters = () => {
    let filtered = [...referrals]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (referral) =>
          referral.referred_user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          referral.referred_user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          referral.referral_code.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((referral) => referral.status === statusFilter)
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = new Date()
      const filterDate = new Date()

      switch (dateFilter) {
        case "7days":
          filterDate.setDate(now.getDate() - 7)
          break
        case "30days":
          filterDate.setDate(now.getDate() - 30)
          break
        case "90days":
          filterDate.setDate(now.getDate() - 90)
          break
      }

      if (dateFilter !== "all") {
        filtered = filtered.filter((referral) => new Date(referral.created_at) >= filterDate)
      }
    }

    setFilteredReferrals(filtered)
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    loadReferrals()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [searchTerm, statusFilter, dateFilter, referrals])

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return { variant: "default" as const, label: "Ativo", color: "bg-green-500" }
      case "converted":
        return { variant: "default" as const, label: "Convertido", color: "bg-blue-500" }
      case "pending":
        return { variant: "secondary" as const, label: "Pendente", color: "bg-yellow-500" }
      case "cancelled":
        return { variant: "destructive" as const, label: "Cancelado", color: "bg-red-500" }
      default:
        return { variant: "outline" as const, label: "Desconhecido", color: "bg-gray-500" }
    }
  }

  // Calculate statistics
  const stats = {
    total: referrals.length,
    active: referrals.filter((r) => r.status === "active").length,
    converted: referrals.filter((r) => r.status === "converted").length,
    pending: referrals.filter((r) => r.status === "pending").length,
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <TopHeader title="Lista de Indicados" showBackButton={true} />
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
        <TopHeader title="Lista de Indicados" showBackButton={true} />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="afiliados" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-7xl mx-auto">
            <div className="space-y-6">
              {/* Statistics Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium">Total</p>
                        <p className="text-2xl font-bold text-blue-700">{stats.total}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <div>
                        <p className="text-sm font-medium">Ativos</p>
                        <p className="text-2xl font-bold text-green-700">{stats.active}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <div>
                        <p className="text-sm font-medium">Convertidos</p>
                        <p className="text-2xl font-bold text-blue-700">{stats.converted}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div>
                        <p className="text-sm font-medium">Pendentes</p>
                        <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Filters */}
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-purple-600" />
                    Filtros e Pesquisa
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Pesquisar por nome, email ou código..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filtrar por status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os status</SelectItem>
                        <SelectItem value="active">Ativo</SelectItem>
                        <SelectItem value="converted">Convertido</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="cancelled">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={dateFilter} onValueChange={setDateFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filtrar por período" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os períodos</SelectItem>
                        <SelectItem value="7days">Últimos 7 dias</SelectItem>
                        <SelectItem value="30days">Últimos 30 dias</SelectItem>
                        <SelectItem value="90days">Últimos 90 dias</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Referrals Table */}
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Lista de Indicados ({filteredReferrals.length})</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadReferrals}
                      className="bg-green-500 hover:bg-green-600 border-green-500 text-white"
                    >
                      <TrendingUp className="h-4 w-4 mr-2 text-white" />
                      Atualizar
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {filteredReferrals.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Nenhum indicado encontrado</h3>
                      <p className="text-muted-foreground">
                        {referrals.length === 0
                          ? "Você ainda não possui indicados. Compartilhe seu link de afiliado para começar!"
                          : "Nenhum indicado corresponde aos filtros aplicados."}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[60px]">Avatar</TableHead>
                            <TableHead>Nome/Email</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Código</TableHead>
                            <TableHead>Data de Indicação</TableHead>
                            <TableHead>Conversão</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead className="w-[100px]">Ações</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredReferrals.map((referral) => {
                            const statusInfo = getStatusBadge(referral.status)
                            return (
                              <TableRow key={referral.id} className="hover:bg-muted/50 transition-colors duration-200">
                                <TableCell>
                                  <Avatar className="h-10 w-10">
                                    <AvatarImage
                                      src={`/placeholder.svg?height=40&width=40&text=${referral.referred_user?.name?.charAt(0) || "U"}`}
                                      alt={referral.referred_user?.name || "Usuário"}
                                    />
                                    <AvatarFallback>{referral.referred_user?.name?.charAt(0) || "U"}</AvatarFallback>
                                  </Avatar>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">
                                      {referral.referred_user?.name || "Nome não disponível"}
                                    </p>
                                    <p className="text-sm text-muted-foreground">{referral.referred_user?.email}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant={statusInfo.variant} className="flex items-center gap-1">
                                    <div className={`w-2 h-2 rounded-full ${statusInfo.color}`}></div>
                                    {statusInfo.label}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <code className="text-xs bg-muted px-2 py-1 rounded">{referral.referral_code}</code>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3 text-muted-foreground" />
                                    {new Date(referral.created_at).toLocaleDateString("pt-AO")}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {referral.conversion_date ? (
                                    <div className="flex items-center gap-1 text-green-600">
                                      <TrendingUp className="h-3 w-3" />
                                      {new Date(referral.conversion_date).toLocaleDateString("pt-AO")}
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {referral.subscription_value ? (
                                    <span className="font-medium">
                                      {new Intl.NumberFormat("pt-AO", {
                                        style: "currency",
                                        currency: "AOA",
                                      }).format(referral.subscription_value)}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Info Note */}
              <div className="text-sm text-black bg-green-100 p-4 rounded-lg border border-green-200">
                <span className="font-semibold">Nota:</span> Esta página mostra todos os usuários que se registraram
                através do seu link de afiliado. Os status indicam o progresso de cada indicação: Pendente (aguardando
                ativação), Ativo (assinatura ativa), Convertido (primeira assinatura paga) e Cancelado (assinatura
                cancelada).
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
