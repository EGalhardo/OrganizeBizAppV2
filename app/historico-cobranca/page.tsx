"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { Badge } from "@/components/ui/badge"
import { Download, Calendar, DollarSign, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { InvoicePreviewDialog } from "@/components/dialogs/invoice-preview-dialog"
import { Input } from "@/components/ui/input"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import type { BillingHistory } from "@/lib/types"
import { ProtectedRoute } from "@/components/auth-guard"

export default function HistoricoCobrancaPage() {
  const [isInvoicePreviewOpen, setIsInvoicePreviewOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [billingRecords, setBillingRecords] = useState<BillingHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [filteredRecords, setFilteredRecords] = useState<BillingHistory[]>([])
  const { toast } = useToast()

  useEffect(() => {
    window.scrollTo(0, 0)
    loadBillingHistory()
  }, [])

  useEffect(() => {
    if (selectedDate && billingRecords.length > 0) {
      const filtered = billingRecords.filter((record) => {
        const recordDate = new Date(record.created_at).toISOString().split("T")[0]
        const selectedDateOnly = selectedDate
        return recordDate === selectedDateOnly
      })
      setFilteredRecords(filtered)
    } else {
      setFilteredRecords(billingRecords)
    }
  }, [selectedDate, billingRecords])

  const loadBillingHistory = async () => {
    try {
      setLoading(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast({
          title: "Erro de autenticação",
          description: "Usuário não encontrado. Faça login novamente.",
          variant: "destructive",
        })
        return
      }

      const { data: billingData, error } = await supabase
        .from("billing_history")
        .select(`
          *,
          subscription:subscriptions(
            *,
            plan:plans(*)
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Erro ao carregar histórico de cobrança:", error)
        toast({
          title: "Erro ao carregar dados",
          description: "Não foi possível carregar o histórico de cobrança.",
          variant: "destructive",
        })
        return
      }

      setBillingRecords(billingData || [])
      setFilteredRecords(billingData || [])
    } catch (error) {
      console.error("Erro ao carregar histórico:", error)
      toast({
        title: "Erro",
        description: "Erro inesperado ao carregar histórico de cobrança.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Pago"
      case "pending":
        return "Pendente"
      case "failed":
        return "Falhado"
      case "cancelled":
        return "Cancelado"
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500 hover:bg-green-600 text-white"
      case "pending":
        return "bg-yellow-500 hover:bg-yellow-600 text-white"
      case "failed":
        return "bg-red-500 hover:bg-red-600 text-white"
      case "cancelled":
        return "bg-gray-500 hover:bg-gray-600 text-white"
      default:
        return "bg-gray-500 hover:bg-gray-600 text-white"
    }
  }

  const convertToInvoiceFormat = (record: BillingHistory) => {
    const planName = record.subscription?.plan?.name || "Plano Desconhecido"
    const description = record.description || `Assinatura ${planName}`

    return {
      id: `INV${record.id.slice(-6).toUpperCase()}`,
      date: formatDate(record.created_at),
      description: description,
      amount: formatCurrency(record.amount),
      status: getStatusText(record.status) as "Pago" | "Pendente" | "Vencido",
      invoiceUrl: `/invoices/invoice-${record.id}.pdf`,
      items: [
        {
          description: description,
          quantity: 1,
          unitPrice: formatCurrency(record.amount),
          total: formatCurrency(record.amount),
        },
      ],
      subtotal: formatCurrency(record.amount),
      tax: formatCurrency(0),
      totalAmount: formatCurrency(record.amount),
      paymentMethod: record.payment_method || "Não especificado",
    }
  }

  const handleRowClick = (record: BillingHistory) => {
    const invoiceData = convertToInvoiceFormat(record)
    setSelectedInvoice(invoiceData)
    setIsInvoicePreviewOpen(true)
  }

  const handleDownload = (record: BillingHistory, e: React.MouseEvent) => {
    e.stopPropagation()
    // In a real application, you would generate and download the PDF
    toast({
      title: "Download iniciado",
      description: `Baixando fatura ${record.id.slice(-6).toUpperCase()}...`,
    })
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-white">
          <TopHeader title="Histórico de Cobrança" showBackButton={true} />
          <div className="flex">
            <div className="hidden lg:block">
              <Sidebar activeTab="configuracao" />
            </div>
            <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-8 bg-gray-300 rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </main>
          </div>
          <div className="lg:hidden">
            <BottomNav activeTab="" />
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Histórico de Cobrança" showBackButton={true} />

        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="bg-white hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total de Transações</p>
                      <p className="text-xl font-bold">{billingRecords.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Pago</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(
                          billingRecords.filter((r) => r.status === "completed").reduce((sum, r) => sum + r.amount, 0),
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Calendar className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Pendentes</p>
                      <p className="text-xl font-bold">{billingRecords.filter((r) => r.status === "pending").length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white mb-6 hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <CardTitle className="text-lg sm:text-xl">Histórico de Transações</CardTitle>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full sm:w-48 border hover:bg-blue-50/30 transition-colors duration-200"
                      style={{ borderColor: "#D1D5DB" }}
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedDate("")
                        setFilteredRecords(billingRecords)
                      }}
                      className="w-full sm:w-auto"
                    >
                      Limpar Filtro
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredRecords.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {selectedDate ? "Nenhuma transação encontrada" : "Nenhuma transação disponível"}
                    </h3>
                    <p className="text-gray-500">
                      {selectedDate
                        ? "Não há transações para a data selecionada."
                        : "Suas transações aparecerão aqui quando disponíveis."}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">ID da Fatura</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead className="hidden md:table-cell">Descrição</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="hidden md:table-cell text-center">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRecords.map((record) => (
                          <TableRow
                            key={record.id}
                            onClick={() => handleRowClick(record)}
                            className="cursor-pointer hover:bg-white"
                          >
                            <TableCell className="font-medium">INV{record.id.slice(-6).toUpperCase()}</TableCell>
                            <TableCell>{formatDate(record.created_at)}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              {record.description || `Assinatura ${record.subscription?.plan?.name || "Plano"}`}
                            </TableCell>
                            <TableCell className="text-right">{formatCurrency(record.amount)}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(record.status)}>{getStatusText(record.status)}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-center">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => handleDownload(record, e)}
                                aria-label={`Baixar fatura ${record.id.slice(-6).toUpperCase()}`}
                              >
                                <Download className="h-4 w-4 text-blue-600" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Informational Message */}
            <Card className="bg-white hover:shadow-lg transition-shadow duration-200">
              <CardContent className="pt-6">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <p className="text-sm sm:text-base text-blue-800">
                      Para qualquer dúvida sobre suas faturas, entre em contato com nosso suporte.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>

        {selectedInvoice && (
          <InvoicePreviewDialog
            open={isInvoicePreviewOpen}
            onOpenChange={setIsInvoicePreviewOpen}
            invoiceData={selectedInvoice}
          />
        )}

        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
