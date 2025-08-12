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
import type { Balance } from "@/lib/types"
import { format } from "date-fns"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { toast } from "@/hooks/use-toast"

export default function CarteiraPage() {
  const { user, userProfile } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const [isAccountOwner, setIsAccountOwner] = useState(true)
  const [isEditingInitialBalance, setIsEditingInitialBalance] = useState(false)
  const [initialBalanceInput, setInitialBalanceInput] = useState("")

  const {
    data: walletData,
    addItem: addWalletEntry,
    updateItem: updateWallet,
    loading,
  } = usePageData({
    table: "wallet",
    select: "*",
    orderBy: { column: "created_at", ascending: false },
  })

  const { data: balanceHistory, addItem: addBalanceHistory } = usePageData({
    table: "balance_history",
    select: "*",
    orderBy: { column: "created_at", ascending: false },
  })

  const [balance, setBalance] = useState<Balance>({
    id: walletData?.[0]?.id || "balance-1",
    userId: user?.id || "",
    currentBalance: walletData?.[0]?.current_balance || businessData.totalRevenue || 0,
    initialBalance: walletData?.[0]?.initial_balance || 0,
  })

  useEffect(() => {
    window.scrollTo(0, 0)

    if (userProfile) {
      setIsAccountOwner(userProfile.subscription_plan === "owner" || user?.id === userProfile.id)
    }
  }, [userProfile, user])

  useEffect(() => {
    if (walletData?.[0]) {
      setBalance({
        id: walletData[0].id,
        userId: user?.id || "",
        currentBalance: walletData[0].current_balance || 0,
        initialBalance: walletData[0].initial_balance || 0,
      })
      setInitialBalanceInput(walletData[0].initial_balance?.toString() || "0")
    }
  }, [walletData, user])

  const handleSaveInitialBalance = async () => {
    const newInitialBalance = Number.parseFloat(initialBalanceInput)
    if (!isNaN(newInitialBalance) && newInitialBalance >= 0 && user) {
      try {
        const oldBalanceValue = balance.initialBalance
        const newBalanceValue = newInitialBalance

        // Atualizar ou criar entrada na carteira
        if (walletData?.[0]) {
          await updateWallet(walletData[0].id, {
            initial_balance: newInitialBalance,
            current_balance: newInitialBalance,
            updated_at: new Date().toISOString(),
          })
        } else {
          await addWalletEntry({
            initial_balance: newInitialBalance,
            current_balance: newInitialBalance,
            balance_type: "main",
          })
        }

        // Adicionar ao histórico
        await addBalanceHistory({
          user_name: userProfile?.full_name || "Usuário",
          old_balance: oldBalanceValue,
          new_balance: newBalanceValue,
          change_type: "initial_balance_update",
          description: "Atualização do saldo inicial",
        })

        // Atualizar estado local
        setBalance((prev) => ({
          ...prev,
          initialBalance: newInitialBalance,
          currentBalance: newInitialBalance,
        }))

        // Atualizar dados de negócio
        updateBusinessData({
          totalRevenue: newInitialBalance,
        })

        setIsEditingInitialBalance(false)

        toast({
          title: "Sucesso!",
          description: "Saldo inicial atualizado com sucesso.",
        })
      } catch (error) {
        console.error("Erro ao salvar saldo:", error)
        toast({
          title: "Erro",
          description: "Erro ao atualizar saldo inicial. Tente novamente.",
          variant: "destructive",
        })
      }
    } else {
      toast({
        title: "Erro",
        description: "Por favor, insira um valor numérico válido para o saldo inicial.",
        variant: "destructive",
      })
    }
  }

  const handleCancelEdit = () => {
    setInitialBalanceInput(balance.initialBalance.toString())
    setIsEditingInitialBalance(false)
  }

  return (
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
                  <p className="text-xs text-gray-500 mt-1">
                    Proprietário: {userProfile?.full_name || "Carregando..."}
                  </p>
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
                    <Button variant="outline" onClick={handleCancelEdit}>
                      <X className="w-4 h-4 mr-2" />
                      Cancelar
                    </Button>
                    <Button onClick={handleSaveInitialBalance} disabled={loading}>
                      <Save className="w-4 h-4 mr-2" />
                      {loading ? "Salvando..." : "Salvar"}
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
                          Alterado por: <span className="text-blue-600">{entry.user_name}</span>
                        </p>
                        <p className="text-sm text-gray-600">
                          Data: {format(new Date(entry.created_at), "dd/MM/yyyy HH:mm")}
                        </p>
                        {entry.description && <p className="text-xs text-gray-500 mt-1">{entry.description}</p>}
                      </div>
                      <div className="mt-2 sm:mt-0 sm:text-right">
                        <p className="text-sm text-gray-600">
                          De:{" "}
                          <span className="font-semibold text-red-600">
                            Kz {entry.old_balance?.toLocaleString("pt-AO") || "0"}
                          </span>
                        </p>
                        <p className="text-sm text-gray-600">
                          Para:{" "}
                          <span className="font-semibold text-green-600">
                            Kz {entry.new_balance?.toLocaleString("pt-AO") || "0"}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
