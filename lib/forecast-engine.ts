import { createClient } from "@/lib/supabase/server"
import { groq } from "@ai-sdk/groq"
import { generateObject } from "ai"
import { z } from "zod"

const ForecastSchema = z.object({
  predictions: z.array(
    z.object({
      period: z.string(),
      value: z.number(),
      confidence: z.number().min(0).max(1),
      trend: z.enum(["up", "down", "stable"]),
    }),
  ),
  insights: z.array(z.string()),
  recommendations: z.array(z.string()),
  assumptions: z.array(z.string()),
  confidence_interval: z.object({
    lower: z.number(),
    upper: z.number(),
  }),
  scenario_analysis: z.object({
    optimistic: z.number(),
    base: z.number(),
    pessimistic: z.number(),
  }),
})

export interface ForecastRequest {
  target: "caixa" | "vendas" | "despesas" | "estoque"
  horizon: { value: number; unit: "dias" | "semanas" | "meses" | "anos" }
  granularity: "diario" | "semanal" | "mensal" | "anual"
  scenario?: "base" | "otimista" | "pessimista"
  explain?: boolean
  confidence?: boolean
}

export interface ForecastResult {
  success: boolean
  data?: z.infer<typeof ForecastSchema>
  message: string
  error?: string
}

export class ForecastEngine {
  private supabase = createClient()

  async generateForecast(request: ForecastRequest, userId: string): Promise<ForecastResult> {
    try {
      // Get historical data based on target
      const historicalData = await this.getHistoricalData(request.target, userId)

      if (!historicalData || historicalData.length === 0) {
        return {
          success: false,
          message: "Dados históricos insuficientes para gerar previsão",
          error: "NO_DATA",
        }
      }

      // Generate AI forecast using Groq
      const { object: forecast } = await generateObject({
        model: groq("llama-3.1-70b-versatile"),
        schema: ForecastSchema,
        prompt: this.buildForecastPrompt(request, historicalData),
      })

      return {
        success: true,
        data: forecast,
        message: `Previsão de ${request.target} gerada com sucesso para ${request.horizon.value} ${request.horizon.unit}`,
      }
    } catch (error) {
      console.error("Erro ao gerar previsão:", error)
      return {
        success: false,
        message: "Erro interno ao gerar previsão",
        error: "INTERNAL_ERROR",
      }
    }
  }

  private async getHistoricalData(target: string, userId: string) {
    const supabase = createClient()

    switch (target) {
      case "caixa":
        const { data: caixaData } = await supabase
          .from("caixa_transacoes")
          .select("valor, tipo, data_transacao, descricao")
          .eq("usuario_id", userId)
          .order("data_transacao", { ascending: false })
          .limit(100)
        return caixaData

      case "vendas":
        const { data: vendasData } = await supabase
          .from("caixa_transacoes")
          .select("valor, data_transacao, descricao")
          .eq("usuario_id", userId)
          .eq("tipo", "entrada")
          .order("data_transacao", { ascending: false })
          .limit(100)
        return vendasData

      case "despesas":
        const { data: despesasData } = await supabase
          .from("caixa_transacoes")
          .select("valor, data_transacao, descricao")
          .eq("usuario_id", userId)
          .eq("tipo", "saida")
          .order("data_transacao", { ascending: false })
          .limit(100)
        return despesasData

      case "estoque":
        const { data: estoqueData } = await supabase
          .from("estoque_transacoes")
          .select("quantidade, tipo, data_transacao, produto")
          .eq("usuario_id", userId)
          .order("data_transacao", { ascending: false })
          .limit(100)
        return estoqueData

      default:
        return null
    }
  }

  private buildForecastPrompt(request: ForecastRequest, historicalData: any[]): string {
    const dataContext = this.formatHistoricalData(historicalData, request.target)

    return `
      Você é um especialista em análise financeira e previsões empresariais. Analise os dados históricos fornecidos e gere uma previsão detalhada.

      DADOS HISTÓRICOS (${request.target.toUpperCase()}):
      ${dataContext}

      PARÂMETROS DA PREVISÃO:
      - Alvo: ${request.target}
      - Horizonte: ${request.horizon.value} ${request.horizon.unit}
      - Granularidade: ${request.granularity}
      - Cenário: ${request.scenario || "base"}
      - Incluir explicações: ${request.explain ? "sim" : "não"}
      - Incluir intervalos de confiança: ${request.confidence ? "sim" : "não"}

      INSTRUÇÕES:
      1. Analise tendências, sazonalidade e padrões nos dados históricos
      2. Gere previsões realistas baseadas nos padrões identificados
      3. Forneça insights acionáveis sobre os resultados
      4. Inclua recomendações específicas para melhorar os resultados
      5. Liste as principais suposições utilizadas na análise
      6. Calcule intervalos de confiança (95%) para as previsões
      7. Forneça análise de cenários (otimista, base, pessimista)

      CONTEXTO EMPRESARIAL:
      - Empresa de pequeno/médio porte em Angola
      - Moeda: Kwanza Angolano (AOA)
      - Foco em gestão financeira e operacional
      - Dados em português brasileiro

      Seja preciso, realista e forneça insights valiosos para tomada de decisão empresarial.
    `
  }

  private formatHistoricalData(data: any[], target: string): string {
    if (!data || data.length === 0) return "Nenhum dado histórico disponível"

    const formatted = data.slice(0, 20).map((item, index) => {
      switch (target) {
        case "caixa":
          return `${index + 1}. Data: ${item.data_transacao}, Valor: ${item.valor} AOA, Tipo: ${item.tipo}, Descrição: ${item.descricao || "N/A"}`
        case "vendas":
        case "despesas":
          return `${index + 1}. Data: ${item.data_transacao}, Valor: ${item.valor} AOA, Descrição: ${item.descricao || "N/A"}`
        case "estoque":
          return `${index + 1}. Data: ${item.data_transacao}, Quantidade: ${item.quantidade}, Tipo: ${item.tipo}, Produto: ${item.produto || "N/A"}`
        default:
          return `${index + 1}. ${JSON.stringify(item)}`
      }
    })

    return formatted.join("\n")
  }

  async explainForecast(
    forecastId: string,
    question: string,
    userId: string,
  ): Promise<{ success: boolean; explanation: string }> {
    try {
      const { object: explanation } = await generateObject({
        model: groq("llama-3.1-70b-versatile"),
        schema: z.object({
          explanation: z.string(),
          technical_details: z.string(),
          business_impact: z.string(),
        }),
        prompt: `
          Explique de forma clara e didática a seguinte pergunta sobre previsões empresariais:
          
          Pergunta: "${question}"
          
          Contexto: Sistema de previsões para empresa angolana, dados em AOA, foco em gestão financeira.
          
          Forneça uma explicação completa que inclua:
          1. Resposta direta à pergunta
          2. Detalhes técnicos relevantes
          3. Impacto no negócio
          
          Use linguagem acessível mas precisa, adequada para empresários.
        `,
      })

      return {
        success: true,
        explanation: `${explanation.explanation}\n\n**Detalhes Técnicos:** ${explanation.technical_details}\n\n**Impacto no Negócio:** ${explanation.business_impact}`,
      }
    } catch (error) {
      return {
        success: false,
        explanation: "Erro ao gerar explicação. Tente novamente.",
      }
    }
  }
}
