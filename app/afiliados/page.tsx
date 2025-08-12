"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Copy, DollarSign, Users, Percent, Info, PlayCircle } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { useEffect, useState } from "react"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { toast } from "@/hooks/use-toast"

export default function AfiliadosPage() {
  const { user, userProfile } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const [affiliateStats, setAffiliateStats] = useState({
    totalReferrals: 0,
    totalEarnings: 0,
    monthlyEarnings: 0,
  })

  const {
    data: affiliateData,
    addItem: createAffiliate,
    updateItem: updateAffiliate,
  } = usePageData({
    table: "affiliates",
    select: "*",
  })

  const { data: referralData } = usePageData({
    table: "referrals",
    select: "*",
    orderBy: { column: "created_at", ascending: false },
  })

  const { data: earningsData } = usePageData({
    table: "affiliate_earnings",
    select: "*",
    orderBy: { column: "created_at", ascending: false },
  })

  const affiliateLink = `https://organizebiz.com/ref/${user?.id || "seucodigo"}`

  useEffect(() => {
    window.scrollTo(0, 0)

    if (user && !affiliateData?.[0]) {
      createAffiliate({
        affiliate_code: user.id,
        status: "active",
        commission_rate: 0.1, // 10%
        total_referrals: 0,
        total_earnings: 0,
        monthly_earnings: 0,
      })
    }
  }, [user, affiliateData])

  useEffect(() => {
    if (referralData && earningsData) {
      const totalReferrals = referralData.length
      const totalEarnings = earningsData.reduce((sum, earning) => sum + (earning.amount || 0), 0)

      // Calcular ganhos do mês atual
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const monthlyEarnings = earningsData
        .filter((earning) => {
          const earningDate = new Date(earning.created_at)
          return earningDate.getMonth() === currentMonth && earningDate.getFullYear() === currentYear
        })
        .reduce((sum, earning) => sum + (earning.amount || 0), 0)

      setAffiliateStats({
        totalReferrals,
        totalEarnings,
        monthlyEarnings,
      })

      updateBusinessData({
        affiliateReferrals: totalReferrals,
        affiliateEarnings: totalEarnings,
        monthlyAffiliateEarnings: monthlyEarnings,
      })
    }
  }, [referralData, earningsData, updateBusinessData])

  const copyAffiliateLink = () => {
    navigator.clipboard.writeText(affiliateLink)
    toast({
      title: "Link copiado!",
      description: "Seu link de afiliado foi copiado para a área de transferência.",
    })
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <TopHeader title="Programa de Afiliados" />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="afiliados" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 lg:pb-6 max-w-7xl mx-auto w-full">
          <div className="space-y-8">
            {/* Header Section */}
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Programa de Afiliados</h1>
              <p className="text-lg text-gray-600">Ganhe comissões indicando nossos serviços!</p>
              {userProfile && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg inline-block">
                  <p className="text-sm text-blue-800">
                    Afiliado: <span className="font-semibold">{userProfile.full_name || user?.email}</span>
                  </p>
                  <p className="text-xs text-blue-600">
                    Código: <span className="font-mono">{user?.id?.slice(0, 8) || "N/A"}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Link href="/indicados" className="block">
                <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-[#2563eb] text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">N° Indicados</CardTitle>
                    <Users className="h-4 w-4 text-white" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{affiliateStats.totalReferrals}</div>
                    <p className="text-xs text-blue-100 mt-1">
                      {affiliateStats.totalReferrals > 0 ? "Usuários ativos" : "Comece a indicar!"}
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/total-ganho" className="block">
                <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-[#16a34a] text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Ganho</CardTitle>
                    <DollarSign className="h-4 w-4 text-white" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">Kz {affiliateStats.totalEarnings.toLocaleString("pt-AO")}</div>
                    <p className="text-xs text-green-100 mt-1">Comissões acumuladas</p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/rendimento-mensal" className="block">
                <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300 bg-[#9333ea] text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rendimento Mensal</CardTitle>
                    <Percent className="h-4 w-4 text-white" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      Kz {affiliateStats.monthlyEarnings.toLocaleString("pt-AO")}
                    </div>
                    <p className="text-xs text-purple-100 mt-1">Este mês</p>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Affiliate Link Section */}
            <Card className="border-[#E6E6E6]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link href="#" className="text-blue-600 hover:underline">
                    Seu Link de Afiliado
                  </Link>
                  <Info className="h-4 w-4 text-gray-500" />
                </CardTitle>
                <CardDescription>Compartilhe este link para começar a ganhar.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2">
                  <Input readOnly value={affiliateLink} className="flex-1" />
                  <Button onClick={copyAffiliateLink} variant="outline" size="icon">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  <p>Cliques no link: {affiliateData?.[0]?.link_clicks || 0}</p>
                  <p>Taxa de conversão: {affiliateData?.[0]?.conversion_rate || 0}%</p>
                </div>
              </CardContent>
            </Card>

            {/* How It Works Section */}
            <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayCircle className="h-5 w-5 text-blue-600" />
                  Como Funciona?
                </CardTitle>
                <CardDescription>Entenda o processo em três passos simples.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold">Compartilhe seu link exclusivo</h3>
                    <p className="text-sm text-gray-600">
                      Divulgue o seu link de afiliado nas redes sociais, no blog, por mensagem ou diretamente com amigos
                      e clientes. Quanto mais pessoas alcançadas, maiores as suas chances de ganhar.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold">Ganhe 100 Kz por cada nova assinatura</h3>
                    <p className="text-sm text-gray-600">
                      Sempre que alguém se cadastrar através do seu link e ativar a assinatura pela primeira vez, você
                      recebe 100 Kz de recompensa.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold">Ganhe 100 Kz todos os meses com cada renovação</h3>
                    <p className="text-sm text-gray-600">
                      Enquanto o indicado mantiver a assinatura ativa, você continuará a receber 100 Kz por mês, de
                      forma recorrente.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-[#E6E6E6]">
                <CardHeader>
                  <CardTitle className="text-lg">Performance do Mês</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Novos indicados:</span>
                    <span className="font-semibold">
                      {referralData?.filter((ref) => {
                        const refDate = new Date(ref.created_at)
                        const currentMonth = new Date().getMonth()
                        return refDate.getMonth() === currentMonth
                      }).length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Comissões ganhas:</span>
                    <span className="font-semibold text-green-600">
                      Kz {affiliateStats.monthlyEarnings.toLocaleString("pt-AO")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Próximo pagamento:</span>
                    <span className="font-semibold text-blue-600">
                      {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 5).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-[#E6E6E6]">
                <CardHeader>
                  <CardTitle className="text-lg">Dicas para Aumentar Ganhos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm text-gray-600">• Compartilhe em grupos de empreendedores</div>
                  <div className="text-sm text-gray-600">• Use stories no Instagram e Facebook</div>
                  <div className="text-sm text-gray-600">• Crie conteúdo sobre gestão empresarial</div>
                  <div className="text-sm text-gray-600">• Indique para clientes e parceiros</div>
                  <div className="text-sm text-gray-600">• Participe de eventos de negócios</div>
                </CardContent>
              </Card>
            </div>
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
