"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import type { RendimentoMensalIndicado } from "@/lib/types"

export default function RendimentoMensalPage() {
  const router = useRouter()
  const [indicados, setIndicados] = useState<RendimentoMensalIndicado[]>([])
  const [totalGanhoNoMes, setTotalGanhoNoMes] = useState(0)
  const [numeroIndicadosAtivos, setNumeroIndicadosAtivos] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  useEffect(() => {
    // Simulate fetching data for referred users
    const mockIndicados: RendimentoMensalIndicado[] = [
      {
        id: "1",
        nome: "João Silva",
        foto: "/placeholder.svg?height=40&width=40",
        status: "ativo",
        dataIndicacao: new Date("2024-07-15"),
        statusAssinatura: "Ativo",
        valorMensalGerado: 100,
      },
      {
        id: "2",
        nome: "Maria Souza",
        foto: "/placeholder.svg?height=40&width=40",
        status: "ativo",
        dataIndicacao: new Date("2024-07-10"),
        statusAssinatura: "Inativo", // This user is inactive for the month
        valorMensalGerado: 0,
      },
      {
        id: "3",
        nome: "Carlos Pereira",
        foto: "/placeholder.svg?height=40&width=40",
        status: "ativo",
        dataIndicacao: new Date("2024-06-20"),
        statusAssinatura: "Ativo",
        valorMensalGerado: 100,
      },
      {
        id: "4",
        nome: "Ana Costa",
        foto: "/placeholder.svg?height=40&width=40",
        status: "inativo",
        dataIndicacao: new Date("2024-07-01"),
        statusAssinatura: "Inativo", // This user is inactive for the month
        valorMensalGerado: 0,
      },
      {
        id: "5",
        nome: "Pedro Santos",
        foto: "/placeholder.svg?height=40&width=40",
        status: "ativo",
        dataIndicacao: new Date("2024-07-20"),
        statusAssinatura: "Ativo",
        valorMensalGerado: 100,
      },
    ]

    // Sort all indicados by dataIndicacao from most recent to oldest
    const sortedIndicados = [...mockIndicados].sort((a, b) => b.dataIndicacao.getTime() - a.dataIndicacao.getTime())

    // Filter indicados to show only those with active subscriptions for the table display
    const indicadosForTable = sortedIndicados.filter((indicado) => indicado.statusAssinatura === "Ativo")
    setIndicados(indicadosForTable)

    // Calculate total earned and active referrals from the *original* mock data
    // to ensure summary reflects all relevant active users, not just those in the filtered table.
    let totalEarned = 0
    let activeReferrals = 0
    mockIndicados.forEach((indicado) => {
      if (indicado.statusAssinatura === "Ativo") {
        totalEarned += 100 // Kz 100 per active referral
        activeReferrals += 1
      }
    })
    setTotalGanhoNoMes(totalEarned)
    setNumeroIndicadosAtivos(activeReferrals)
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Header */}
      <TopHeader title="Rendimento Mensal" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          {" "}
          {/* Hidden on small/medium screens, visible on large */}
          <Sidebar activeTab="" /> {/* No specific active tab for this page in the current sidebar structure */}
        </div>

        <main className="min-w-0 flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 mb-6">
            {" "}
            {/* Stacks on small, 2 columns on medium/large */}
            <Card className="bg-[#2563eb] text-white hover:shadow-lg transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Ganho no Mês</CardTitle>
                <span className="text-white text-2xl font-bold">Kz</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Kz {totalGanhoNoMes.toLocaleString("pt-AO")}</div>
                <p className="text-xs text-white">Baseado em indicados ativos</p>
              </CardContent>
            </Card>
            <Card className="bg-[#16a34a] text-white hover:shadow-lg transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Indicados Ativos</CardTitle>
                <span className="text-white text-2xl font-bold">#</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{numeroIndicadosAtivos}</div>
                <p className="text-xs text-white">Indicados com assinatura ativa</p>
              </CardContent>
            </Card>
          </div>

          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader>
              <CardTitle>Lista de Indicados Ativos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                {" "}
                {/* Ensures table is scrollable on small screens */}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">Foto</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Data Indicação</TableHead>
                      <TableHead>Status Assinatura</TableHead>
                      <TableHead className="text-right">Valor Mensal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {indicados.map((indicado) => (
                      <TableRow
                        key={indicado.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150"
                      >
                        <TableCell>
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={indicado.foto || "/placeholder.svg"} alt={indicado.nome} />
                            <AvatarFallback>
                              {indicado.nome.split(" ")[0][0]}
                              {indicado.nome.split(" ").length > 1 ? indicado.nome.split(" ")[1][0] : ""}
                            </AvatarFallback>
                          </Avatar>
                        </TableCell>
                        <TableCell className="font-medium">{indicado.nome}</TableCell>
                        <TableCell>{indicado.dataIndicacao.toLocaleDateString("pt-AO")}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              indicado.statusAssinatura === "Ativo"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            }`}
                          >
                            {indicado.statusAssinatura}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          Kz {indicado.valorMensalGerado.toLocaleString("pt-AO")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            <p>
              <span className="font-bold">Nota:</span> Página Rendimento Mensal – Afiliados. Mostra quanto ganhaste
              neste mês com os teus indicados!
            </p>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        {" "}
        {/* Hidden on large screens, visible on small/medium */}
        <BottomNav activeTab="" /> {/* No specific active tab for this page in the current bottom nav structure */}
      </div>
    </div>
  )
}
