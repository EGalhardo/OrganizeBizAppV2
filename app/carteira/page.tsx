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
import type { Balance, BalanceHistoryEntry } from "@/lib/types" // Import new types
import { format } from "date-fns" // For date formatting

export default function CarteiraPage() {
  // Simulate user role - true for owner, false for collaborator/affiliate
  const [isAccountOwner, setIsAccountOwner] = useState(true) // For demonstration
  const currentUserId = "user-owner-123" // Simulate current user ID
  const currentUserName = "Titular da Conta" // Simulate current user name

  const [balance, setBalance] = useState<Balance>({
    id: "balance-1",
    userId: currentUserId,
    currentBalance: 500000, // Initial simulated balance
    initialBalance: 500000,
  })
  const [initialBalanceInput, setInitialBalanceInput] = useState(balance.initialBalance.toString())
  const [isEditingInitialBalance, setIsEditingInitialBalance] = useState(false)

  const [balanceHistory, setBalanceHistory] = useState<BalanceHistoryEntry[]>([
    {
      id: "hist-1",
      userId: "user-owner-123",
      userName: "Titular da Conta",
      timestamp: new Date("2025-07-01T10:00:00Z"),
      oldBalance: 0,
      newBalance: 500000,
    },
    {
      id: "hist-2",
      userId: "user-owner-123",
      userName: "Titular da Conta",
      timestamp: new Date("2025-07-15T14:30:00Z"),
      oldBalance: 500000,
      newBalance: 450000, // Example of a change
    },
  ])

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  useEffect(() => {
    setInitialBalanceInput(balance.initialBalance.toString())
  }, [balance.initialBalance])

  const handleSaveInitialBalance = () => {
    const newInitialBalance = Number.parseFloat(initialBalanceInput)
    if (!isNaN(newInitialBalance) && newInitialBalance >= 0) {
      const oldBalanceValue = balance.initialBalance
      const newBalanceValue = newInitialBalance

      // Update balance
      setBalance((prev) => ({
        ...prev,
        initialBalance: newInitialBalance,
        currentBalance: newInitialBalance, // Assuming current balance resets to initial for simplicity
      }))

      // Add to history
      setBalanceHistory((prev) => [
        {
          id: `hist-${Date.now()}`,
          userId: currentUserId,
          userName: currentUserName,
          timestamp: new Date(),
          oldBalance: oldBalanceValue,
          newBalance: newBalanceValue,
        },
        ...prev, // Add new entry to the top
      ])
      setIsEditingInitialBalance(false)
    } else {
      alert("Por favor, insira um valor numérico válido para o saldo inicial.")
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
          <Sidebar activeTab="configuracao" /> {/* Assuming Carteira is under Configuração */}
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
                    <Button variant="outline" onClick={handleCancelEdit}>
                      <X className="w-4 h-4 mr-2" />
                      Cancelar
                    </Button>
                    <Button onClick={handleSaveInitialBalance}>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar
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
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
