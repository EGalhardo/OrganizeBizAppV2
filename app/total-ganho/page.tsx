"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DollarSign, Users, CalendarDays } from "lucide-react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"

interface MonthlyEarning {
  month: string
  year: number
  amount: number
}

export default function TotalGanhoPage() {
  const router = useRouter()
  const [totalAccumulatedEarnings, setTotalAccumulatedEarnings] = useState(0)
  const [totalReferrals, setTotalReferrals] = useState(0)
  const [activeReferrals, setActiveReferrals] = useState(0)
  const [firstEarningDate, setFirstEarningDate] = useState<Date | null>(null)
  const [monthlyHistory, setMonthlyHistory] = useState<MonthlyEarning[]>([])

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  useEffect(() => {
    // Simulate fetching data for total earnings and referrals
    const mockOverallAffiliateData = {
      totalAccumulatedEarnings: 45000, // Kz
      totalReferrals: 15,
      activeReferrals: 5,
      firstEarningDate: new Date("2024-05-01"),
    }

    const mockMonthlyHistoryData: MonthlyEarning[] = [
      { month: "Julho", year: 2024, amount: 15000 },
      { month: "Junho", year: 2024, amount: 10000 },
      { month: "Maio", year: 2024, amount: 20000 },
    ]

    setTotalAccumulatedEarnings(mockOverallAffiliateData.totalAccumulatedEarnings)
    setTotalReferrals(mockOverallAffiliateData.totalReferrals)
    setActiveReferrals(mockOverallAffiliateData.activeReferrals)
    setFirstEarningDate(mockOverallAffiliateData.firstEarningDate)
    setMonthlyHistory(mockMonthlyHistoryData)
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Header */}
      <TopHeader title="Total Ganho" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="total-ganho" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 mb-6">
            <Card className="hover:shadow-lg transition-shadow duration-200 bg-[#2563eb]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-white">Total Acumulado</CardTitle>
                <DollarSign className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">
                  Kz {totalAccumulatedEarnings.toLocaleString("pt-AO")}
                </div>
                <p className="text-xs text-gray-200 dark:text-gray-300">Desde o início do programa</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow duration-200 bg-[#16a34a]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-white">Total de Indicados</CardTitle>
                <Users className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{totalReferrals}</div>
                <p className="text-xs text-gray-200 dark:text-gray-300">Pessoas que você indicou</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow duration-200 bg-[#9333ea]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-white">Indicados Ativos</CardTitle>
                <Users className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{activeReferrals}</div>
                <p className="text-xs text-gray-200 dark:text-gray-300">Com assinatura ativa</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow duration-200 bg-[#f97316]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-white">Primeiro Ganho</CardTitle>
                <CalendarDays className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">
                  {firstEarningDate ? firstEarningDate.toLocaleDateString("pt-AO") : "N/A"}
                </div>
                <p className="text-xs text-gray-200 dark:text-gray-300">Data do seu primeiro rendimento</p>
              </CardContent>
            </Card>
          </div>

          <Card className="hover:shadow-lg transition-shadow duration-200 mt-6">
            <CardHeader>
              <CardTitle>Histórico Mensal de Ganhos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mês</TableHead>
                      <TableHead>Ano</TableHead>
                      <TableHead className="text-right">Valor Ganho</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlyHistory.length > 0 ? (
                      monthlyHistory.map((entry, index) => (
                        <TableRow
                          key={index}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150"
                        >
                          <TableCell className="font-medium">{entry.month}</TableCell>
                          <TableCell>{entry.year}</TableCell>
                          <TableCell className="text-right font-semibold">
                            Kz {entry.amount.toLocaleString("pt-AO")}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-gray-500">
                          Nenhum histórico de ganhos disponível.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            <span className="font-bold">Nota:</span> Página Rendimento Total – Afiliados. Mostra tudo o que já ganhaste
            como afiliado desde o início!
          </p>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="total-ganho" />
      </div>
    </div>
  )
}
