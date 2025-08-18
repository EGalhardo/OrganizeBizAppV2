"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { DollarSign, History, AlertTriangle, Info, Save, X } from "lucide-react"
import type { Balance, BalanceHistoryEntry } from "@/lib/types"
import { format } from "date-fns"
import { createClient } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import { ProtectedRoute } from "@/components/auth-guard"

export default function CarteiraPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isAccountOwner, setIsAccountOwner] = useState(false)

  const [balance, setBalance] = useState<Balance>({
    id: "",
    userId: "",
    currentBalance: 0,
    initialBalance: 0,
  })
  const [initialBalanceInput, setInitialBalanceInput] = useState("0")
  const [isEditingInitialBalance, setIsEditingInitialBalance] = useState(false)
  const [balanceHistory, setBalanceHistory] = useState<BalanceHistoryEntry[]>([])

  const { toast } = useToast()
  const supabase = createClient()

  const loadUserAndBalance = async () => {
    try {
      console.log("[v0] Iniciando carregamento de dados da carteira")

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      console.log("[v0] Usuário autenticado:", user?.id)

      if (userError || !user) {
        console.log("[v0] Erro de autenticação:", userError)
        toast({
          title: "Erro",
          description: "Usuário não autenticado",
          variant: "destructive",
        })
        return
      }

      setCurrentUser(user)
      setIsAccountOwner(true) // Por enquanto, todos são donos da conta

      const { data: balanceData, error: balanceError } = await supabase
        .from("balance")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      console.log("[v0] Dados do saldo:", balanceData, "Erro:", balanceError)

      if (balanceError) {
        console.error("[v0] Erro ao carregar saldo:", balanceError)
      }

      if (balanceData) {
        setBalance({
          id: balanceData.id,
          userId: balanceData.user_id,
          currentBalance: balanceData.saldo_atual,
          initialBalance: balanceData.saldo_atual,
        })
        setInitialBalanceInput(balanceData.saldo_atual.toString())
      } else {
        console.log("[v0] Criando novo saldo para usuário:", user.id)

        const { data: newBalance, error: createError } = await supabase
          .from("balance")
          .insert({
            user_id: user.id,
            saldo_atual: 0,
          })
          .select()
          .single()

        console.log("[v0] Novo saldo criado:", newBalance, "Erro:", createError)

        if (createError) {
          console.error("[v0] Erro ao criar saldo:", createError)
          toast({
            title: "Erro",
            description: `Erro ao criar saldo inicial: ${createError.message}`,
            variant: "destructive",
          })
        } else if (newBalance) {
          setBalance({
            id: newBalance.id,
            userId: newBalance.user_id,
            currentBalance: newBalance.saldo_atual,
            initialBalance: newBalance.saldo_atual,
          })
        }
      }

      const { data: historyData, error: historyError } = await supabase
        .from("balance_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      console.log("[v0] Histórico carregado:", historyData, "Erro:", historyError)

      if (historyError) {
        console.error("[v0] Erro ao carregar histórico:", historyError)
      } else if (historyData) {
        const formattedHistory: BalanceHistoryEntry[] = historyData.map((entry) => ({
          id: entry.id,
          userId: entry.user_id,
          userName: "Usuário", // Simplificado por enquanto
          timestamp: new Date(entry.created_at),
          oldBalance: entry.saldo_anterior,
          newBalance: entry.saldo_novo,
        }))
        setBalanceHistory(formattedHistory)
      }
    } catch (error) {
      console.error("[v0] Erro inesperado:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao carregar dados",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveInitialBalance = async () => {
    if (!currentUser || !isAccountOwner) {
      toast({
        title: "Erro",
        description: "Apenas o titular da conta pode alterar o saldo",
        variant: "destructive",
      })
      return
    }

    const newInitialBalance = Number.parseFloat(initialBalanceInput)
    if (isNaN(newInitialBalance) || newInitialBalance < 0) {
      toast({
        title: "Erro",
        description: "Por favor, insira um valor numérico válido para o saldo inicial",
        variant: "destructive",
      })
      return
    }

    try {
      setSaving(true)
      console.log("[v0] Salvando novo saldo:", newInitialBalance)

      const oldBalanceValue = balance.currentBalance

      const { error: updateError } = await supabase
        .from("balance")
        .update({
          saldo_atual: newInitialBalance,
        })
        .eq("id", balance.id)

      if (updateError) {
        console.error("[v0] Erro ao atualizar saldo:", updateError)
        toast({
          title: "Erro",
          description: `Erro ao salvar novo saldo: ${updateError.message}`,
          variant: "destructive",
        })
        return
      }

      const { error: historyError } = await supabase.from("balance_history").insert({
        user_id: currentUser.id,
        saldo_anterior: oldBalanceValue,
        saldo_novo: newInitialBalance,
        diferenca: newInitialBalance - oldBalanceValue,
        motivo: "Definição de saldo inicial",
        alterado_por: currentUser.id,
      })

      if (historyError) {
        console.error("[v0] Erro ao salvar histórico:", historyError)
      }

      toast({
        title: "Sucesso",
        description: "Saldo atualizado com sucesso!",
      })

      setIsEditingInitialBalance(false)

      // Recarregar dados
      await loadUserAndBalance()
    } catch (error) {
      console.error("[v0] Erro ao salvar saldo:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao salvar saldo",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    loadUserAndBalance()
  }, [])

  const handleCancelEdit = () => {
    setInitialBalanceInput(balance.initialBalance.toString())
    setIsEditingInitialBalance(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados da carteira...</p>
        </div>
      </div>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <TopHeader title="Carteira" />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            {/* Saldo da Conta Card */}
            <Card className="mb-6 shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-white" />
                  </div>
                  Saldo da Conta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Saldo Atual:</p>
                    <h3 className="text-2xl sm:text-3xl font-bold text-blue-700">
                      Kz {balance.currentBalance.toLocaleString("pt-AO")}
                    </h3>
                  </div>
                  {isAccountOwner && !isEditingInitialBalance && (
                    <Button
                      onClick={() => setIsEditingInitialBalance(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white w-fit"
                    >
                      Definir Saldo Inicial
                    </Button>
                  )}
                </div>

                {isEditingInitialBalance && isAccountOwner && (
                  <div className="space-y-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
                    <Label htmlFor="initial-balance" className="text-base font-semibold text-gray-800">
                      Novo Saldo Inicial (Kz)
                    </Label>
                    <Input
                      id="initial-balance"
                      type="number"
                      value={initialBalanceInput}
                      onChange={(e) => setInitialBalanceInput(e.target.value)}
                      placeholder="Ex: 500000"
                      className="w-full"
                    />
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={handleCancelEdit} disabled={saving}>
                        <X className="w-4 h-4 mr-2" />
                        Cancelar
                      </Button>
                      <Button onClick={handleSaveInitialBalance} disabled={saving}>
                        <Save className="w-4 h-4 mr-2" />
                        {saving ? "Salvando..." : "Salvar"}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Permission Message */}
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-blue-800">
                      Somente o titular da conta pode definir ou editar o saldo inicial.
                    </p>
                  </div>
                </div>

                {/* Warning Message */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-amber-800">
                      Alterar o saldo impacta diretamente os relatórios financeiros. Tenha certeza antes de prosseguir.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Histórico de Saldo Card */}
            <Card className="mb-6 shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <History className="w-4 h-4 text-white" />
                  </div>
                  Histórico de Saldo
                </CardTitle>
              </CardHeader>
              <CardContent>
                {balanceHistory.length === 0 ? (
                  <p className="text-gray-600">Nenhum histórico de saldo disponível.</p>
                ) : (
                  <div className="space-y-4">
                    {balanceHistory.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gray-50 transition-colors duration-200 hover:shadow-sm"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">
                            Alterado por: <span className="text-blue-600">{entry.userName}</span>
                          </p>
                          <p className="text-sm text-gray-600">Data: {format(entry.timestamp, "dd/MM/yyyy HH:mm")}</p>
                        </div>
                        <div className="mt-2 sm:mt-0 sm:text-right">
                          <p className="text-sm text-gray-600">
                            De:{" "}
                            <span className="font-semibold text-red-600">
                              Kz {entry.oldBalance.toLocaleString("pt-AO")}
                            </span>
                          </p>
                          <p className="text-sm text-gray-600">
                            Para:{" "}
                            <span className="font-semibold text-green-600">
                              Kz {entry.newBalance.toLocaleString("pt-AO")}
                            </span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Container informativo sobre cancelamento */}
            <Card className="mb-6 shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
              <CardContent className="pt-6">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-amber-800">
                      Após o cancelamento, você terá acesso até o final do período pago.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
