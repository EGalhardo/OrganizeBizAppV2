"use client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AnalysisChart } from "@/components/analysis-chart"
import { AnimatedCounter } from "@/components/animated-counter"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Wallet,
  FileText,
  Package,
  Users,
  Truck,
  ArrowUpDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image" // Import Image component

interface ReportPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: string
  format: "excel" | "pdf" | "csv" | "whatsapp" | "email"
  onConfirmExport: () => void
  reportData: any // Pass the specific report data for the selected category
  reportDate: string // Add reportDate prop
}

type Category = "caixa" | "estoque" | "clientes" | "fornecedores" | "transferencias" | "pagamentos"

const categoryConfig = {
  caixa: {
    title: "MÓDULO CAIXA",
    icon: DollarSign,
    color: "from-emerald-500 to-teal-600",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50",
    description:
      "Relatório completo de todas as transações de caixa incluindo receitas, despesas e movimentações financeiras.",
  },
  estoque: {
    title: "MÓDULO ESTOQUE",
    icon: Package,
    color: "from-blue-500 to-indigo-600",
    textColor: "text-blue-700",
    bgColor: "bg-blue-50",
    description: "Relatório detalhado de movimentações de estoque incluindo entradas, saídas e controle de inventário.",
  },
  clientes: {
    title: "MÓDULO CLIENTES",
    icon: Users,
    color: "from-purple-500 to-violet-600",
    textColor: "text-purple-700",
    bgColor: "bg-purple-50",
    description: "Relatório completo de transações com clientes incluindo vendas, pagamentos e status de crédito.",
  },
  fornecedores: {
    title: "MÓDULO FORNECEDORES",
    icon: Truck,
    color: "from-orange-500 to-red-600",
    textColor: "text-orange-700",
    bgColor: "bg-orange-50",
    description: "Relatório de transações com fornecedores incluindo compras, pagamentos e status de contas a pagar.",
  },
  pagamentos: {
    title: "MÓDULO PAGAMENTOS",
    icon: CreditCard,
    color: "from-teal-500 to-cyan-600",
    textColor: "text-teal-700",
    bgColor: "bg-teal-50",
    description:
      "Relatório de pagamentos diversos incluindo serviços públicos, impostos e outras obrigações financeiras.",
  },
  transferencias: {
    title: "MÓDULO TRANSFERÊNCIAS",
    icon: ArrowUpDown,
    color: "from-indigo-500 to-purple-600",
    textColor: "text-indigo-700",
    bgColor: "bg-indigo-50",
    description: "Relatório de transferências bancárias incluindo movimentações internas e operações entre contas.",
  },
}

export function ReportPreviewDialog({
  open,
  onOpenChange,
  category,
  format,
  onConfirmExport,
  reportData,
  reportDate, // Receive reportDate prop
}: ReportPreviewDialogProps) {
  const config = categoryConfig[category as Category] || categoryConfig.caixa
  const data = reportData // Use the passed reportData

  const handleConfirmExport = () => {
    onConfirmExport()
    onOpenChange(false)
  }

  const getResumoLabels = (cat: Category) => {
    switch (cat) {
      case "caixa":
        return { label1: "Receitas", label2: "Despesas", label3: "Saldo", label4: "Transações" }
      case "estoque":
        return { label1: "Entradas", label2: "Saídas", label3: "Saldo", label4: "Transações" }
      case "clientes":
        return { label1: "Vendas", label2: "Recebimentos", label3: "Pendente", label4: "Transações" }
      case "fornecedores":
        return { label1: "Compras", label2: "Pagamentos", label3: "Pendente", label4: "Transações" }
      case "pagamentos":
        return { label1: "Recebidos", label2: "Enviados", label3: "Saldo", label4: "Transações" }
      case "transferencias":
        return { label1: "Enviadas", label2: "Recebidas", label3: "Saldo", label4: "Transações" }
      default:
        return { label1: "Receitas", label2: "Despesas", label3: "Saldo", label4: "Transações" }
    }
  }

  const getEntradaSaidaLabels = (cat: Category) => {
    switch (cat) {
      case "caixa":
        return { entrada: "Entradas", saida: "Saídas" }
      case "estoque":
        return { entrada: "Entradas", saida: "Saídas" }
      case "clientes":
        return { entrada: "Vendas", saida: "Devoluções" }
      case "fornecedores":
        return { entrada: "Compras", saida: "Pagamentos" }
      case "pagamentos":
        return { entrada: "Recebimentos", saida: "Pagamentos" }
      case "transferencias":
        return { entrada: "Recebidas", saida: "Enviadas" }
      default:
        return { entrada: "Entradas", saida: "Saídas" }
    }
  }

  const getChartDataKeys = (cat: Category) => {
    switch (cat) {
      case "caixa":
        return {
          name: "name",
          primary: "receitas",
          secondary: "despesas",
          primaryLabel: "Receitas",
          secondaryLabel: "Despesas",
        }
      case "estoque":
        return {
          name: "name",
          primary: "entradas",
          secondary: "saidas",
          primaryLabel: "Entradas",
          secondaryLabel: "Saídas",
        }
      case "clientes":
        return {
          name: "name",
          primary: "vendas",
          secondary: "devolucoes",
          primaryLabel: "Vendas",
          secondaryLabel: "Devoluções",
        }
      case "fornecedores":
        return {
          name: "name",
          primary: "compras",
          secondary: "pagamentos",
          primaryLabel: "Compras",
          secondaryLabel: "Pagamentos",
        }
      case "pagamentos":
        return {
          name: "name",
          primary: "recebimentos",
          secondary: "pagamentos",
          primaryLabel: "Recebimentos",
          secondaryLabel: "Pagamentos",
        }
      case "transferencias":
        return {
          name: "name",
          primary: "recebidas",
          secondary: "enviadas",
          primaryLabel: "Recebidas",
          secondaryLabel: "Enviadas",
        }
      default:
        return {
          name: "name",
          primary: "receitas",
          secondary: "despesas",
          primaryLabel: "Receitas",
          secondaryLabel: "Despesas",
        }
    }
  }

  const getTransactionTypeColor = (tipo: string, cat: Category) => {
    const positiveTypes = ["receita", "entrada", "venda", "pagamento", "recebimento", "recebida", "deposito"]
    const negativeTypes = ["despesa", "saida", "compra", "devolucao", "enviada", "saque"]

    if (positiveTypes.includes(tipo)) {
      return "text-emerald-600"
    } else if (negativeTypes.includes(tipo)) {
      return "text-red-600"
    }
    return "text-gray-600"
  }

  const getTransactionBadgeVariant = (tipo: string) => {
    const positiveTypes = ["receita", "entrada", "venda", "pagamento", "recebimento", "recebida", "deposito"]
    return positiveTypes.includes(tipo) ? "default" : "destructive"
  }

  const formatTransactionType = (tipo: string) => {
    const typeLabels: { [key: string]: string } = {
      receita: "Receita",
      despesa: "Despesa",
      entrada: "Entrada",
      saida: "Saída",
      venda: "Venda",
      pagamento: "Pagamento",
      devolucao: "Devolução",
      compra: "Compra",
      recebimento: "Recebimento",
      recebida: "Recebida",
      enviada: "Enviada",
      deposito: "Depósito",
      saque: "Saque",
    }
    return typeLabels[tipo] || tipo
  }

  // Format the date for display
  const formattedDate = new Date(reportDate).toLocaleDateString("pt-AO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[98vw] max-w-[98vw] sm:max-w-[600px] md:max-w-[90vw] lg:max-w-[85vw] xl:max-w-7xl h-[98vh] max-h-[98vh] sm:h-[95vh] sm:max-h-[95vh] p-6 overflow-hidden mx-auto bg-white flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-bold text-gray-800">Pré-visualização de Relatório</DialogTitle>
          <DialogDescription className="text-gray-600">
            Aqui está uma pré-visualização do seu relatório de {config.title.toLowerCase()} no formato{" "}
            {format.toUpperCase()}.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 my-4 overflow-y-auto pr-2 -mr-2">
          {" "}
          {/* Added pr-2 -mr-2 for custom scrollbar */}
          <div className="max-w-full mx-auto space-y-6">
            {/* Company Info and Date */}
            <div
              className="flex flex-col sm:flex-row justify-between items-center mb-6 p-4 border rounded-lg shadow-sm"
              style={{ borderColor: "#D1D5DB" }}
            >
              <div className="flex items-center gap-4">
                <Image
                  src="/placeholder.svg?height=60&width=60&text=Logo" // Changed to generic placeholder logo
                  alt="Company Logo"
                  width={60}
                  height={60}
                  className="rounded-full"
                />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Nome da Empresa</h2> {/* Generic Company Name */}
                  <p className="text-sm text-gray-600">Relatórios Financeiros e de Gestão</p>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 text-right">
                <p className="text-sm font-medium text-gray-700">Data do Relatório:</p>
                <p className="text-lg font-semibold text-blue-600">{formattedDate}</p>
              </div>
            </div>

            {/* Header com Filtros - Adaptado para o Preview */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      {config.icon && <config.icon className="w-5 h-5 text-blue-600" />}
                    </div>
                    <CardTitle className="text-lg sm:text-xl text-blue-600 truncate">{config.title}</CardTitle>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{config.description}</p>
              </CardHeader>
            </Card>

            {/* Resumo do Período */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(data.resumo).map(([key, value], index) => {
                const labels = getResumoLabels(category as Category)
                const label = labels[`label${index + 1}` as keyof typeof labels]
                const icons = [TrendingUp, TrendingDown, DollarSign, FileText]
                const colors = ["emerald-600", "red-600", "blue-600", "gray-600"]
                const bgColors = ["emerald-50", "red-50", "blue-50", "gray-50"]

                const IconComponent = icons[index]
                const color = colors[index]
                const bgColor = bgColors[index]

                return (
                  <Card key={key} className="shadow-md border" style={{ borderColor: "#D1D5DB" }}>
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-gray-600 truncate">{label}</p>
                          <p className={`text-xl sm:text-2xl font-bold text-${color} truncate`}>
                            {typeof value === "number" && category !== "estoque" ? (
                              <AnimatedCounter value={value} prefix="Kz " duration={1000} />
                            ) : (
                              <AnimatedCounter
                                value={Number(value)}
                                suffix={category === "estoque" ? " unidades" : ""}
                                formatAsUnits
                                duration={1000}
                              />
                            )}
                          </p>
                        </div>
                        <div
                          className={`w-10 h-10 sm:w-12 sm:h-12 bg-${bgColor} rounded-xl flex items-center justify-center flex-shrink-0 ${
                            index === 3 ? "border" : ""
                          }`}
                          style={index === 3 ? { borderColor: "#D1D5DB" } : {}}
                        >
                          {index === 2 ? (
                            <span className={`text-${color} font-bold text-sm sm:text-base`}>Kz</span>
                          ) : (
                            <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 text-${color}`} />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Gráfico de Análise */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <span className="truncate">Análise do Período - {config.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2 sm:p-6">
                <div className="w-full h-64 sm:h-80 lg:h-96 overflow-hidden">
                  <AnalysisChart
                    title=""
                    chartType="comparison"
                    chartColor="#10b981"
                    chartStyle="bar"
                    className="h-full border-0 shadow-none w-full"
                    style={{ height: "100%", width: "100%" }}
                    data={data.chartData}
                    dataKeys={getChartDataKeys(category as Category)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Entradas e Saídas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
                <CardHeader className="pb-4">
                  <CardTitle className="text-base sm:text-lg text-emerald-600 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 flex-shrink-0" />
                    <span className="truncate">{getEntradaSaidaLabels(category as Category).entrada}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.entradas.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg border"
                        style={{ borderColor: "#D1D5DB" }}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-800 truncate">{item.descricao}</p>
                          <p className="text-sm text-gray-500">{item.hora}</p>
                        </div>
                        <div className="text-left sm:text-right flex-shrink-0">
                          <p className="font-bold text-emerald-600">
                            {category === "estoque" ? (
                              <AnimatedCounter value={item.valor} suffix=" unidades" formatAsUnits />
                            ) : (
                              <AnimatedCounter value={item.valor} prefix="Kz " />
                            )}
                          </p>
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">
                            {item.categoria}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
                <CardHeader className="pb-4">
                  <CardTitle className="text-base sm:text-lg text-red-600 flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 flex-shrink-0" />
                    <span className="truncate">{getEntradaSaidaLabels(category as Category).saida}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.saidas.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg border"
                        style={{ borderColor: "#D1D5DB" }}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-800 truncate">{item.descricao}</p>
                          <p className="text-sm text-gray-500">{item.hora}</p>
                        </div>
                        <div className="text-left sm:text-right flex-shrink-0">
                          <p className="font-bold text-red-600">
                            {category === "estoque" ? (
                              <AnimatedCounter value={item.valor} suffix=" unidades" formatAsUnits />
                            ) : (
                              <AnimatedCounter value={item.valor} prefix="Kz " />
                            )}
                          </p>
                          <Badge variant="destructive" className="text-xs">
                            {item.categoria}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Métodos de Pagamento */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 flex-shrink-0" />
                  <span className="truncate">Métodos de Pagamento</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border"
                    style={{ borderColor: "#D1D5DB" }}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <Wallet className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 truncate">Dinheiro</p>
                        <p className="text-sm text-gray-500">Cash</p>
                      </div>
                    </div>
                    <p className="font-bold text-green-600 text-sm sm:text-base flex-shrink-0">
                      {category === "estoque" ? (
                        <AnimatedCounter value={data.pagamentos.dinheiro} suffix=" unidades" formatAsUnits />
                      ) : (
                        <AnimatedCounter value={data.pagamentos.dinheiro} prefix="Kz " />
                      )}
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between p-4 rounded-lg border"
                    style={{ borderColor: "#D1D5DB" }}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <CreditCard className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 truncate">Cartão</p>
                        <p className="text-sm text-gray-500">Card</p>
                      </div>
                    </div>
                    <p className="font-bold text-blue-600 text-sm sm:text-base flex-shrink-0">
                      {category === "estoque" ? (
                        <AnimatedCounter value={data.pagamentos.cartao} suffix=" unidades" formatAsUnits />
                      ) : (
                        <AnimatedCounter value={data.pagamentos.cartao} prefix="Kz " />
                      )}
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between p-4 rounded-lg border"
                    style={{ borderColor: "#D1D5DB" }}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 truncate">Transferência</p>
                        <p className="text-sm text-gray-500">Transfer</p>
                      </div>
                    </div>
                    <p className="font-bold text-purple-600 text-sm sm:text-base flex-shrink-0">
                      {category === "estoque" ? (
                        <AnimatedCounter value={data.pagamentos.transferencia} suffix=" unidades" formatAsUnits />
                      ) : (
                        <AnimatedCounter value={data.pagamentos.transferencia} prefix="Kz " />
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Últimas Transações */}
            <Card className="shadow-lg border" style={{ borderColor: "#D1D5DB" }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800">Últimas Transações</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.ultimasTransacoes.map((transacao: any) => (
                    <div
                      key={transacao.id}
                      className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg border cursor-pointer"
                      style={{ borderColor: "#D1D5DB" }}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            [
                              "receita",
                              "entrada",
                              "venda",
                              "pagamento",
                              "recebimento",
                              "recebida",
                              "deposito",
                            ].includes(transacao.tipo)
                              ? "bg-emerald-50"
                              : "bg-red-50"
                          }`}
                        >
                          {["receita", "entrada", "venda", "pagamento", "recebimento", "recebida", "deposito"].includes(
                            transacao.tipo,
                          ) ? (
                            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-800 truncate text-sm sm:text-base">
                            {transacao.descricao}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-500">{transacao.hora}</p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right flex-shrink-0">
                        <p
                          className={`font-bold text-sm sm:text-base ${getTransactionTypeColor(transacao.tipo, category as Category)}`}
                        >
                          {transacao.valor > 0 ? "+" : ""}
                          {category === "estoque" ? (
                            <AnimatedCounter value={Math.abs(transacao.valor)} suffix=" unidades" formatAsUnits />
                          ) : (
                            <AnimatedCounter value={Math.abs(transacao.valor)} prefix="Kz " />
                          )}
                        </p>
                        <Badge
                          variant={getTransactionBadgeVariant(transacao.tipo)}
                          className={cn(
                            "text-xs",
                            transacao.tipo === "entrada" && "bg-emerald-600 text-white hover:bg-emerald-700",
                          )}
                        >
                          {formatTransactionType(transacao.tipo)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-4 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Cancelar
          </Button>
          <Button onClick={handleConfirmExport} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
            Confirmar Exportação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
