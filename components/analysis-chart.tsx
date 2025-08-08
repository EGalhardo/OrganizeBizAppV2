"use client"

import { Label, Dot } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Line,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface AnalysisChartProps {
  chartType: "single" | "comparison"
  chartColor: string
  chartStyle: "area" | "line" | "bar" | "pie"
  title: string
  className?: string
  style?: React.CSSProperties
  tooltipFormatter?: (
    value: string | number | Array<string | number>,
    name: string,
    props: { payload: any; dataKey: string; value: any; name: string },
    index: number,
    payload: any[],
  ) => React.ReactNode
  tooltipLabelFormatter?: (label: string, payload: any[]) => React.ReactNode
}

export function AnalysisChart({
  chartType,
  chartColor,
  chartStyle,
  title,
  className,
  style,
  tooltipFormatter,
  tooltipLabelFormatter,
}: AnalysisChartProps) {
  const chartConfig: ChartConfig = {
    receitas: {
      label: "Receitas",
      color: "hsl(var(--chart-1))",
    },
    despesas: {
      label: "Despesas",
      color: "hsl(var(--chart-2))",
    },
    saldo: {
      label: "Saldo",
      color: "hsl(var(--chart-3))",
    },
    entrada: {
      label: "Entrada",
      color: "hsl(var(--chart-1))",
    },
    saida: {
      label: "Saída",
      color: "hsl(var(--chart-2))",
    },
    estoque: {
      label: "Estoque",
      color: "hsl(var(--chart-1))",
    },
    valorUnitario: {
      label: "Valor Unitário",
      color: "hsl(var(--chart-2))",
    },
    valorTotal: {
      label: "Valor Total",
      color: "hsl(var(--chart-3))",
    },
    pagos: {
      label: "Pagos",
      color: "hsl(var(--chart-1))",
    },
    devedores: {
      label: "Devedores",
      color: "hsl(var(--chart-2))",
    },
    naopagos: {
      label: "Não Pagos",
      color: "hsl(var(--chart-2))",
    },
    enviadas: {
      label: "Enviadas",
      color: "hsl(var(--chart-1))",
    },
    recebidas: {
      label: "Recebidas",
      color: "hsl(var(--chart-2))",
    },
    dinheiro: {
      label: "Dinheiro",
      color: "hsl(var(--chart-1))",
    },
    cartao: {
      label: "Cartão",
      color: "hsl(var(--chart-2))",
    },
    digital: {
      label: "Digital",
      color: "hsl(var(--chart-3))",
    },
  }

  // Mock data for charts (replace with actual data fetching)
  const mockData = {
    caixa: {
      receitas: [
        { name: "Jan", total: 15000 },
        { name: "Fev", total: 20000 },
        { name: "Mar", total: 18000 },
        { name: "Abr", total: 22000 },
        { name: "Mai", total: 25000 },
        { name: "Jun", total: 23000 },
      ],
      despesas: [
        { name: "Jan", total: 5000 },
        { name: "Fev", total: 7000 },
        { name: "Mar", total: 6000 },
        { name: "Abr", total: 8000 },
        { name: "Mai", total: 7500 },
        { name: "Jun", total: 8200 },
      ],
      comparacao: [
        { periodo: "Janeiro", receitas: 25800, despesas: 6250, saldo: 19550 },
        { periodo: "Fevereiro", receitas: 27000, despesas: 6500, saldo: 20500 },
        { periodo: "Março", receitas: 28500, despesas: 7000, saldo: 21500 },
        { periodo: "Abril", receitas: 29000, despesas: 7200, saldo: 21800 },
        { periodo: "Maio", receitas: 30000, despesas: 7500, saldo: 22500 },
        { periodo: "Junho", receitas: 31000, despesas: 7800, saldo: 23200 },
      ],
    },
    estoque: {
      entrada: [
        { name: "Jan", quantidade: 100 },
        { name: "Fev", quantidade: 120 },
        { name: "Mar", quantidade: 90 },
        { name: "Abr", quantidade: 110 },
        { name: "Mai", quantidade: 130 },
        { name: "Jun", quantidade: 105 },
      ],
      saida: [
        { name: "Jan", quantidade: 30 },
        { name: "Fev", quantidade: 40 },
        { name: "Mar", quantidade: 35 },
        { name: "Abr", quantidade: 45 },
        { name: "Mai", quantidade: 50 },
        { name: "Jun", quantidade: 42 },
      ],
      comparacao: [
        { produto: "Produto A", estoque: 70, valorUnitario: 50, valorTotal: 3500 },
        { produto: "Produto B", estoque: 30, valorUnitario: 50, valorTotal: 1500 },
        { produto: "Produto C", estoque: 50, valorUnitario: 50, valorTotal: 2500 },
      ],
    },
    clientes: {
      pagos: [
        { name: "Jan", total: 15 },
        { name: "Fev", total: 20 },
        { name: "Mar", total: 18 },
        { name: "Abr", total: 22 },
        { name: "Mai", total: 25 },
        { name: "Jun", total: 23 },
      ],
      devedores: [
        { name: "Jan", total: 5 },
        { name: "Fev", total: 7 },
        { name: "Mar", total: 6 },
        { name: "Abr", total: 8 },
        { name: "Mai", total: 7 },
        { name: "Jun", total: 8 },
      ],
      comparacao: [
        { name: "Pagos", value: 35800, count: 28 },
        { name: "Devedores", value: 16000, count: 11 },
      ],
    },
    fornecedores: {
      pagos: [
        { name: "Jan", total: 10 },
        { name: "Fev", total: 12 },
        { name: "Mar", total: 11 },
        { name: "Abr", total: 13 },
        { name: "Mai", total: 15 },
        { name: "Jun", total: 14 },
      ],
      naopagos: [
        { name: "Jan", total: 3 },
        { name: "Fev", total: 4 },
        { name: "Mar", total: 3 },
        { name: "Abr", total: 5 },
        { name: "Mai", total: 4 },
        { name: "Jun", total: 5 },
      ],
      comparacao: [
        { name: "Pagos", value: 285400, count: 28 },
        { name: "Não Pagos", value: 112800, count: 11 },
      ],
    },
    transferencias: {
      enviadas: [
        { name: "Jan", total: 5000 },
        { name: "Fev", total: 6000 },
        { name: "Mar", total: 5500 },
        { name: "Abr", total: 6500 },
        { name: "Mai", total: 7000 },
        { name: "Jun", total: 6200 },
      ],
      recebidas: [
        { name: "Jan", total: 12000 },
        { name: "Fev", total: 13000 },
        { name: "Mar", total: 12500 },
        { name: "Abr", total: 14000 },
        { name: "Mai", total: 15000 },
        { name: "Jun", total: 13500 },
      ],
      comparacao: [
        { periodo: "Janeiro", enviadas: 15500, recebidas: 17300, saldo: 1800 },
        { periodo: "Fevereiro", enviadas: 12400, recebidas: 15800, saldo: 3400 },
        { periodo: "Março", enviadas: 18100, recebidas: 16200, saldo: -1900 },
      ],
    },
    pagamentos: {
      dinheiro: [
        { name: "Jan", total: 2500 },
        { name: "Fev", total: 3000 },
        { name: "Mar", total: 2800 },
        { name: "Abr", total: 3200 },
        { name: "Mai", total: 3500 },
        { name: "Jun", total: 3100 },
      ],
      cartao: [
        { name: "Jan", total: 8500 },
        { name: "Fev", total: 9000 },
        { name: "Mar", total: 8800 },
        { name: "Abr", total: 9200 },
        { name: "Mai", total: 9500 },
        { name: "Jun", total: 9100 },
      ],
      digital: [
        { name: "Jan", total: 5500 },
        { name: "Fev", total: 6000 },
        { name: "Mar", total: 5800 },
        { name: "Abr", total: 6200 },
        { name: "Mai", total: 6500 },
        { name: "Jun", total: 6100 },
      ],
    },
  }

  let data: any[] = []
  let dataKeys: string[] = []
  let xAxisDataKey: string = "name"

  switch (title) {
    case "Análise de Receitas":
      data = mockData.caixa.receitas
      dataKeys = ["total"]
      break
    case "Análise de Despesas":
      data = mockData.caixa.despesas
      dataKeys = ["total"]
      break
    case "Comparação Receitas vs Despesas":
      data = mockData.caixa.comparacao
      dataKeys = ["receitas", "despesas", "saldo"]
      xAxisDataKey = "periodo"
      break
    case "Análise de EntradaStock":
      data = mockData.estoque.entrada
      dataKeys = ["quantidade"]
      break
    case "Análise de SaidaStock":
      data = mockData.estoque.saida
      dataKeys = ["quantidade"]
      break
    case "Comparação EntradaStock vs SaidaStock":
      data = mockData.estoque.comparacao
      dataKeys = ["estoque", "valorUnitario", "valorTotal"]
      xAxisDataKey = "produto"
      break
    case "Análise de Clientes Pagos":
      data = mockData.clientes.pagos
      dataKeys = ["total"]
      break
    case "Análise de Clientes Devedores":
      data = mockData.clientes.devedores
      dataKeys = ["total"]
      break
    case "Comparação Pagos vs Devedores":
      data = mockData.clientes.comparacao
      dataKeys = ["value"]
      xAxisDataKey = "name"
      break
    case "Análise de Fornecedores Pagos":
      data = mockData.fornecedores.pagos
      dataKeys = ["total"]
      break
    case "Análise de Fornecedores Não Pagos":
      data = mockData.fornecedores.naopagos
      dataKeys = ["total"]
      break
    case "Comparação Pagos vs Não Pagos":
      data = mockData.fornecedores.comparacao
      dataKeys = ["value"]
      xAxisDataKey = "name"
      break
    case "Análise de Transferências Enviadas":
      data = mockData.transferencias.enviadas
      dataKeys = ["total"]
      break
    case "Análise de Transferências Recebidas":
      data = mockData.transferencias.recebidas
      dataKeys = ["total"]
      break
    case "Comparação Enviadas vs Recebidas":
      data = mockData.transferencias.comparacao
      dataKeys = ["enviadas", "recebidas", "saldo"]
      xAxisDataKey = "periodo"
      break
    case "Análise de Pagamentos em Dinheiro":
      data = mockData.pagamentos.dinheiro
      dataKeys = ["total"]
      break
    case "Análise de Pagamentos no Cartão de Crédito":
      data = mockData.pagamentos.cartao
      dataKeys = ["total"]
      break
    case "Análise de Pagamentos Digitais":
      data = mockData.pagamentos.digital
      dataKeys = ["total"]
      break
    default:
      data = []
      dataKeys = []
  }

  const COLORS = ["#10b981", "#ef4444", "#3b82f6", "#f97316", "#8b5cf6", "#06b6d4"] // Tailwind colors

  return (
    <ChartContainer config={chartConfig} className={className} style={style}>
      {chartStyle === "pie" ? (
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent formatter={tooltipFormatter} labelFormatter={tooltipLabelFormatter} />}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          {chartStyle === "area" && (
            <Area
              data={data}
              type="monotone"
              dataKey={dataKeys[0]}
              stroke={chartColor}
              fill={chartColor}
              strokeWidth={2}
            />
          )}
          {chartStyle === "line" && (
            <Line
              data={data}
              type="monotone"
              dataKey={dataKeys[0]}
              stroke={chartColor}
              fill={chartColor}
              strokeWidth={2}
              dot={<Dot r={4} fill={chartColor} stroke={chartColor} />}
            />
          )}
          {chartStyle === "bar" && (
            <Bar data={data} dataKey={dataKeys[0]} fill={chartColor} radius={[4, 4, 0, 0]} />
          )}

          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey={xAxisDataKey} tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent formatter={tooltipFormatter} labelFormatter={tooltipLabelFormatter} />}
          />

          {chartType === "comparison" && (
            <>
              {chartStyle === "line" && (
                <>
                  <Line
                    data={data}
                    type="monotone"
                    dataKey="receitas"
                    stroke={chartConfig.receitas.color}
                    fill={chartConfig.receitas.color}
                    strokeWidth={2}
                    dot={<Dot r={4} fill={chartConfig.receitas.color} stroke={chartConfig.receitas.color} />}
                  />
                  <Line
                    data={data}
                    type="monotone"
                    dataKey="despesas"
                    stroke={chartConfig.despesas.color}
                    fill={chartConfig.despesas.color}
                    strokeWidth={2}
                    dot={<Dot r={4} fill={chartConfig.despesas.color} stroke={chartConfig.despesas.color} />}
                  />
                  <Line
                    data={data}
                    type="monotone"
                    dataKey="saldo"
                    stroke={chartConfig.saldo.color}
                    fill={chartConfig.saldo.color}
                    strokeWidth={2}
                    dot={<Dot r={4} fill={chartConfig.saldo.color} stroke={chartConfig.saldo.color} />}
                  />
                </>
              )}
              {chartStyle === "bar" && (
                <>
                  <Bar data={data} dataKey="estoque" fill={chartConfig.estoque.color} radius={[4, 4, 0, 0]} />
                  <Bar
                    data={data}
                    dataKey="valorUnitario"
                    fill={chartConfig.valorUnitario.color}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar data={data} dataKey="valorTotal" fill={chartConfig.valorTotal.color} radius={[4, 4, 0, 0]} />
                </>
              )}
            </>
          )}
        </ResponsiveContainer>
      )}
    </ChartContainer>
  )
}
