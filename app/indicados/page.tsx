"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import type { Indicado } from "@/lib/types"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function IndicadosPage() {
  const router = useRouter()
  const [indicadosList, setIndicadosList] = useState<Indicado[]>([])

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  useEffect(() => {
    // Simulated data for referred users
    const indicados: Indicado[] = [
      {
        id: "1",
        nome: "Ana Silva",
        foto: "/placeholder.svg?height=40&width=40&text=AS",
        status: "ativo",
        dataIndicacao: new Date("2024-07-18T10:00:00Z"),
      },
      {
        id: "2",
        nome: "Bruno Costa",
        foto: "/placeholder.svg?height=40&width=40&text=BC",
        status: "pendente",
        dataIndicacao: new Date("2024-07-15T14:30:00Z"),
      },
      {
        id: "3",
        nome: "Carla Dias",
        foto: "/placeholder.svg?height=40&width=40&text=CD",
        status: "ativo",
        dataIndicacao: new Date("2024-07-20T09:15:00Z"),
      },
      {
        id: "4",
        nome: "Daniel Rocha",
        foto: "/placeholder.svg?height=40&width=40&text=DR",
        status: "inativo",
        dataIndicacao: new Date("2024-07-10T11:00:00Z"),
      },
      {
        id: "5",
        nome: "Elisa Fernandes",
        foto: "/placeholder.svg?height=40&width=40&text=EF",
        status: "ativo",
        dataIndicacao: new Date("2024-07-19T16:45:00Z"),
      },
    ]

    // Sort indicados by dataIndicacao from most recent to oldest
    const sortedIndicados = [...indicados].sort((a, b) => b.dataIndicacao.getTime() - a.dataIndicacao.getTime())
    setIndicadosList(sortedIndicados)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Nº de Indicados" showBackButton={true} />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="" />
        </div>

        <main className="min-w-0 flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="grid gap-6 min-w-0">
            <Card className="hover:shadow-lg transition-shadow duration-200 min-w-0 overflow-hidden">
              <CardHeader>
                <CardTitle>Lista de Indicados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  {/* Ensures table is scrollable on small screens */}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[60px]">Foto</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Data de Indicação</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {indicadosList.map((indicado) => (
                        <TableRow key={indicado.id} className="hover:bg-muted/50 transition-colors duration-200">
                          <TableCell>
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={indicado.foto || "/placeholder.svg"} alt={indicado.nome} />
                              <AvatarFallback>{indicado.nome.charAt(0)}</AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-medium">{indicado.nome}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                indicado.status === "ativo"
                                  ? "default"
                                  : indicado.status === "pendente"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {indicado.status.charAt(0).toUpperCase() + indicado.status.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell>{indicado.dataIndicacao.toLocaleDateString("pt-BR")}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-bold">Nota:</span> Página Usuários Indicados – Afiliados. Mostra quem se registou
              com o teu link de afiliado!
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        {/* Hidden on large screens, visible on small/medium */}
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
