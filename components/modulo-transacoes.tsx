"use client"

import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Inbox } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { EmptyState } from "@/components/empty-state"

export interface CampoModulo<T> {
  rotulo: string
  valor: (t: T) => string
}

interface ModuloTransacoesProps<T extends { id: string; data: string; nome: string; quantidade: number; valorTotal: number }> {
  titulo: string
  activeTab: string
  transacoes: T[]
  campos: CampoModulo<T>[]
  rotuloBotao: string
  onRegistar: () => void
  descricaoBotao: string
  itens?: { id: string; nome: string }[]
  rotuloItens?: string
  rotuloBotaoItem?: string
  onAdicionarItem?: () => void
  children?: React.ReactNode
}

export function ModuloTransacoes<T extends { id: string; data: string; nome: string; quantidade: number; valorTotal: number }>({
  titulo,
  activeTab,
  transacoes,
  campos,
  rotuloBotao,
  onRegistar,
  descricaoBotao,
  itens,
  rotuloItens,
  rotuloBotaoItem,
  onAdicionarItem,
  children,
}: ModuloTransacoesProps<T>) {
  const total = transacoes.reduce((soma, t) => soma + (t.valorTotal || 0), 0)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopHeader title={titulo} showBackButton={true} />

      <div className="flex flex-1">
        <div className="hidden lg:block">
          <Sidebar activeTab={activeTab} />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Cabeçalho do módulo */}
            <Card className="shadow-md border">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle className="text-2xl text-gray-800">{titulo}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">{descricaoBotao}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {onAdicionarItem && rotuloBotaoItem && (
                      <Button variant="outline" onClick={onAdicionarItem} className="hover:bg-gray-100">
                        <Plus className="w-4 h-4 mr-2" />
                        {rotuloBotaoItem}
                      </Button>
                    )}
                    <Button
                      onClick={onRegistar}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {rotuloBotao}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="secondary" className="text-sm">
                    {transacoes.length} {transacoes.length === 1 ? "registo" : "registos"}
                  </Badge>
                  <Badge variant="outline" className="text-sm">
                    Total: Kz {total.toLocaleString("pt-PT")}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Itens cadastrados (base das integrações automáticas) */}
            {itens && rotuloItens && (
              <Card className="shadow-sm border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-gray-700">{rotuloItens}</CardTitle>
                </CardHeader>
                <CardContent>
                  {itens.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      Ainda nenhum registo. Use o botão “{rotuloBotaoItem}” para adicionar.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {itens.map((item) => (
                        <Badge key={item.id} variant="outline" className="text-sm">
                          {item.nome}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Lista de transações do módulo */}
            <Card className="shadow-md border">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-gray-800">Registos</CardTitle>
              </CardHeader>
              <CardContent>
                {transacoes.length === 0 ? (
                  <EmptyState
                    icon={Inbox}
                    title="Nenhum registo ainda"
                    description={`Clique em “${rotuloBotao}” para criar o primeiro registo deste módulo.`}
                    actionLabel={rotuloBotao}
                    onAction={onRegistar}
                  />
                ) : (
                  <div className="space-y-3">
                    {[...transacoes].reverse().map((t) => (
                      <div
                        key={t.id}
                        className="p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <p className="font-semibold text-gray-900">{t.nome}</p>
                          <Badge variant="secondary" className="text-xs">
                            {t.data}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                          {campos.map((campo) => (
                            <p key={campo.rotulo} className="text-sm text-gray-600 truncate">
                              <span className="font-medium text-gray-700">{campo.rotulo}:</span> {campo.valor(t)}
                            </p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab={activeTab} />
      </div>

      {children}
    </div>
  )
}
