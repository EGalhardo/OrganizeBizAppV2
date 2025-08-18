// Automation Engine - Core system for processing automation rules
import { createClient } from "@/lib/supabase/client"
import {
  validateAutomationData,
  AutomationRuleSchema,
  AutomationLogSchema,
  type AutomationRule,
  type AutomationLog,
} from "./automation-schemas"

export class AutomationEngine {
  private supabase = createClient()
  private maxRetries = 3
  private retryDelay = 1000 // 1 second

  // Get active automation rules for a specific module and action
  async getActiveRules(sourceModule: string, triggerAction: string): Promise<AutomationRule[]> {
    const { data, error } = await this.supabase
      .from("automation_rules")
      .select("*")
      .eq("source_module", sourceModule)
      .eq("trigger_action", triggerAction)
      .eq("is_active", true)

    if (error) {
      console.error("[v0] Error fetching automation rules:", error)
      return []
    }

    // Validate rules with Zod
    const validRules =
      data?.filter((rule) => {
        const validation = AutomationRuleSchema.safeParse(rule)
        if (!validation.success) {
          console.error("[v0] Invalid rule schema:", rule.id, validation.error)
          return false
        }
        return true
      }) || []

    return validRules
  }

  // Execute automation rules for a given trigger
  async executeAutomation(
    sourceModule: string,
    triggerAction: string,
    sourceRecordId: string,
    sourceData: any,
  ): Promise<void> {
    console.log("[v0] Executing automation for:", { sourceModule, triggerAction, sourceRecordId })

    // Validate source data
    const dataValidation = validateAutomationData(sourceModule, sourceData)
    if (!dataValidation.success) {
      console.error("[v0] Invalid source data:", dataValidation.error)
      return
    }

    try {
      const rules = await this.getActiveRules(sourceModule, triggerAction)
      console.log("[v0] Found", rules.length, "active rules")

      // Execute rules in parallel for better performance
      const rulePromises = rules.map((rule) => this.executeRuleWithRetry(rule, sourceRecordId, sourceData))

      await Promise.allSettled(rulePromises)
    } catch (error) {
      console.error("[v0] Automation execution failed:", error)
    }
  }

  // Execute a rule with retry logic
  private async executeRuleWithRetry(
    rule: AutomationRule,
    sourceRecordId: string,
    sourceData: any,
    retryCount = 0,
  ): Promise<void> {
    try {
      await this.executeRule(rule, sourceRecordId, sourceData, retryCount)
    } catch (error) {
      if (retryCount < this.maxRetries) {
        console.log("[v0] Retrying rule execution:", rule.rule_name, "attempt", retryCount + 1)

        // Exponential backoff
        const delay = this.retryDelay * Math.pow(2, retryCount)
        await new Promise((resolve) => setTimeout(resolve, delay))

        return this.executeRuleWithRetry(rule, sourceRecordId, sourceData, retryCount + 1)
      } else {
        console.error("[v0] Rule execution failed after", this.maxRetries, "retries:", rule.rule_name)
        throw error
      }
    }
  }

  // Execute a specific automation rule
  private async executeRule(
    rule: AutomationRule,
    sourceRecordId: string,
    sourceData: any,
    retryCount = 0,
  ): Promise<void> {
    const logEntry: AutomationLog = {
      rule_id: rule.id,
      source_record_id: sourceRecordId,
      execution_status: "pending",
      execution_data: sourceData,
      retry_count: retryCount,
    }

    try {
      console.log("[v0] Executing rule:", rule.rule_name)

      // Process the rule based on source and target modules
      const targetRecordId = await this.processRuleLogic(rule, sourceData)

      // Update log with success
      logEntry.execution_status = "success"
      logEntry.target_record_id = targetRecordId

      await this.createLog(logEntry)
      console.log("[v0] Rule executed successfully:", rule.rule_name)
    } catch (error) {
      console.error("[v0] Rule execution failed:", rule.rule_name, error)

      // Update log with failure
      logEntry.execution_status = retryCount < this.maxRetries ? "retrying" : "failed"
      logEntry.error_message = error instanceof Error ? error.message : "Unknown error"

      await this.createLog(logEntry)
      throw error
    }
  }

  // Process the actual rule logic based on modules
  private async processRuleLogic(rule: AutomationRule, sourceData: any): Promise<string | undefined> {
    const { source_module, target_module, rule_config } = rule
    const ruleKey = `${source_module}_to_${target_module}`

    console.log("[v0] Processing rule logic:", ruleKey)

    switch (ruleKey) {
      // CAIXA rules (6 rules)
      case "caixa_to_estoque":
        return await this.processCaixaToEstoque(sourceData, rule_config)
      case "caixa_to_clientes":
        return await this.processCaixaToClientes(sourceData, rule_config)
      case "caixa_to_fornecedores":
        return await this.processCaixaToFornecedores(sourceData, rule_config)
      case "caixa_to_pagamentos":
        return await this.processCaixaToPagamentos(sourceData, rule_config)
      case "caixa_to_transferencias":
        return await this.processCaixaToTransferencias(sourceData, rule_config)
      case "caixa_to_metas":
        return await this.processCaixaToMetas(sourceData, rule_config)

      // ESTOQUE rules (3 rules)
      case "estoque_to_fornecedores":
        return await this.processEstoqueToFornecedores(sourceData, rule_config)
      case "estoque_to_caixa":
        return await this.processEstoqueToCaixa(sourceData, rule_config)
      case "estoque_to_clientes":
        return await this.processEstoqueToClientes(sourceData, rule_config)

      // CLIENTES rules (3 rules)
      case "clientes_to_caixa":
        return await this.processClientesToCaixa(sourceData, rule_config)
      case "clientes_to_estoque":
        return await this.processClientesToEstoque(sourceData, rule_config)
      case "clientes_to_metas":
        return await this.processClientesToMetas(sourceData, rule_config)

      // FORNECEDORES rules (4 rules)
      case "fornecedores_to_estoque":
        return await this.processFornecedoresToEstoque(sourceData, rule_config)
      case "fornecedores_to_caixa":
        return await this.processFornecedoresToCaixa(sourceData, rule_config)
      case "fornecedores_to_pagamentos":
        return await this.processFornecedoresToPagamentos(sourceData, rule_config)
      case "fornecedores_to_transferencias":
        return await this.processFornecedoresToTransferencias(sourceData, rule_config)

      // PAGAMENTOS rules (3 rules)
      case "pagamentos_to_caixa":
        return await this.processPagamentosToCaixa(sourceData, rule_config)
      case "pagamentos_to_fornecedores":
        return await this.processPagamentosToFornecedores(sourceData, rule_config)
      case "pagamentos_to_transferencias":
        return await this.processPagamentosToTransferencias(sourceData, rule_config)

      // TRANSFERENCIAS rules (3 rules)
      case "transferencias_to_caixa":
        return await this.processTransferenciasToCaixa(sourceData, rule_config)
      case "transferencias_to_pagamentos":
        return await this.processTransferenciasToPagamentos(sourceData, rule_config)
      case "transferencias_to_metas":
        return await this.processTransferenciasToMetas(sourceData, rule_config)

      default:
        console.log("[v0] No specific processor for:", ruleKey)
        return undefined
    }
  }

  // CAIXA rule processors
  private async processCaixaToEstoque(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "product_transaction" && sourceData.produto) {
      const { data, error } = await this.supabase
        .from("estoque_transactions")
        .insert({
          produto: sourceData.produto,
          quantidade: sourceData.quantidade || 0,
          tipo_movimentacao: sourceData.tipo === "entrada" ? "entrada" : "saida",
          valor_unitario: sourceData.valor_unitario,
          valor_total: sourceData.valor,
          observacoes: `Automação: ${sourceData.descricao || "Movimentação de caixa"}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processCaixaToClientes(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "revenue_transaction" && sourceData.cliente) {
      const { data, error } = await this.supabase
        .from("cliente_transactions")
        .insert({
          cliente_id: sourceData.cliente,
          tipo_transacao: "receita",
          valor: sourceData.valor,
          descricao: `Automação: ${sourceData.descricao || "Receita registrada no caixa"}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processCaixaToFornecedores(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "expense_transaction" && sourceData.fornecedor) {
      const { data, error } = await this.supabase
        .from("fornecedor_transactions")
        .insert({
          fornecedor_id: sourceData.fornecedor,
          tipo_transacao: "pagamento",
          valor: sourceData.valor,
          descricao: `Automação: ${sourceData.descricao || "Despesa registrada no caixa"}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processCaixaToPagamentos(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "payment_transaction") {
      const { data, error } = await this.supabase
        .from("pagamentos")
        .insert({
          tipo_pagamento: sourceData.tipo_pagamento || "dinheiro",
          valor: sourceData.valor,
          referencia: sourceData.referencia,
          descricao: `Automação: ${sourceData.descricao || "Pagamento do caixa"}`,
          data_pagamento: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processCaixaToTransferencias(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "transfer_transaction" && sourceData.conta_origem && sourceData.conta_destino) {
      const { data, error } = await this.supabase
        .from("transferencias")
        .insert({
          conta_origem: sourceData.conta_origem,
          conta_destino: sourceData.conta_destino,
          valor: sourceData.valor,
          tipo_transferencia: "interna",
          descricao: `Automação: ${sourceData.descricao || "Transferência do caixa"}`,
          data_transferencia: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processCaixaToMetas(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "goal_progress") {
      // Update goal progress based on cash transaction
      const { data: metas, error: metasError } = await this.supabase
        .from("metas")
        .select("*")
        .eq("modulo", "Caixa")
        .eq("tipo", sourceData.tipo === "entrada" ? "Receita" : "Despesa")
        .eq("status", "ativa")

      if (metasError) throw metasError

      for (const meta of metas || []) {
        const novoValor = (meta.valor_atual || 0) + sourceData.valor

        await this.supabase
          .from("metas")
          .update({
            valor_atual: novoValor,
            progresso: (novoValor / meta.valor_meta) * 100,
            updated_at: new Date().toISOString(),
          })
          .eq("id", meta.id)
      }

      return metas?.[0]?.id
    }
    return undefined
  }

  // ESTOQUE rule processors
  private async processEstoqueToFornecedores(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "supplier_product" && sourceData.produto && sourceData.tipo_movimentacao === "entrada") {
      // When stock enters, create/update supplier record
      const { data, error } = await this.supabase
        .from("fornecedor_transactions")
        .insert({
          fornecedor_id: sourceData.fornecedor || "fornecedor-automatico",
          tipo_transacao: "compra",
          valor: sourceData.valor_total || 0,
          produto: sourceData.produto,
          quantidade: sourceData.quantidade,
          preco_compra: sourceData.valor_unitario,
          descricao: `Automação: Entrada de estoque - ${sourceData.produto}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processEstoqueToCaixa(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "inventory_financial") {
      const { data, error } = await this.supabase
        .from("caixa_transactions")
        .insert({
          tipo: sourceData.tipo_movimentacao === "entrada" ? "entrada" : "saida",
          valor: sourceData.valor_total || 0,
          categoria: "Estoque",
          descricao: `Automação: Movimentação de estoque - ${sourceData.produto}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processEstoqueToClientes(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "sale_transaction" && sourceData.produto && sourceData.tipo_movimentacao === "saida") {
      // When stock exits (sale), create client transaction
      const { data, error } = await this.supabase
        .from("cliente_transactions")
        .insert({
          cliente_id: sourceData.cliente || "cliente-automatico",
          tipo_transacao: "venda",
          valor: sourceData.valor_total || 0,
          produto: sourceData.produto,
          quantidade_vendida: sourceData.quantidade,
          descricao: `Automação: Venda de produto - ${sourceData.produto}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  // CLIENTES rule processors
  private async processClientesToCaixa(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "customer_revenue") {
      const { data, error } = await this.supabase
        .from("caixa_transactions")
        .insert({
          tipo: "entrada",
          valor: sourceData.valor,
          categoria: "Vendas",
          descricao: `Automação: Venda para cliente - ${sourceData.cliente}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processClientesToEstoque(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "sale_inventory" && sourceData.produto && sourceData.quantidade_vendida) {
      // When sale is registered, update stock (exit)
      const { data, error } = await this.supabase
        .from("estoque_transactions")
        .insert({
          produto: sourceData.produto,
          quantidade: sourceData.quantidade_vendida,
          tipo_movimentacao: "saida",
          valor_unitario: sourceData.valor / sourceData.quantidade_vendida,
          valor_total: sourceData.valor,
          observacoes: `Automação: Venda para cliente - ${sourceData.cliente}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processClientesToMetas(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "sales_goal") {
      // Update sales goals based on client transactions
      const { data: metas, error: metasError } = await this.supabase
        .from("metas")
        .select("*")
        .eq("modulo", "Clientes")
        .eq("tipo", "Total")
        .eq("status", "ativa")

      if (metasError) throw metasError

      for (const meta of metas || []) {
        const novoValor = (meta.valor_atual || 0) + sourceData.valor

        await this.supabase
          .from("metas")
          .update({
            valor_atual: novoValor,
            progresso: (novoValor / meta.valor_meta) * 100,
            updated_at: new Date().toISOString(),
          })
          .eq("id", meta.id)
      }

      return metas?.[0]?.id
    }
    return undefined
  }

  // FORNECEDORES rule processors
  private async processFornecedoresToEstoque(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "purchase_inventory" && sourceData.produto && sourceData.quantidade) {
      // When purchase from supplier is registered, add to stock
      const { data, error } = await this.supabase
        .from("estoque_transactions")
        .insert({
          produto: sourceData.produto,
          quantidade: sourceData.quantidade,
          tipo_movimentacao: "entrada",
          valor_unitario: sourceData.preco_compra || sourceData.valor / sourceData.quantidade,
          valor_total: sourceData.valor,
          observacoes: `Automação: Compra de fornecedor - ${sourceData.fornecedor}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processFornecedoresToCaixa(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "supplier_payment") {
      // When payment to supplier is made, create cash outflow
      const { data, error } = await this.supabase
        .from("caixa_transactions")
        .insert({
          tipo: "saida",
          valor: sourceData.valor,
          categoria: "Fornecedores",
          descricao: `Automação: Pagamento a fornecedor - ${sourceData.fornecedor}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processFornecedoresToPagamentos(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "supplier_payment_record") {
      // When supplier transaction occurs, create payment record
      const { data, error } = await this.supabase
        .from("pagamentos")
        .insert({
          tipo_pagamento: sourceData.metodo_pagamento || "transferencia",
          valor: sourceData.valor,
          referencia: `FORN-${Date.now()}`,
          fornecedor: sourceData.fornecedor,
          descricao: `Automação: Pagamento a fornecedor - ${sourceData.fornecedor}`,
          data_pagamento: new Date().toISOString(),
          vencimento: sourceData.vencimento,
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processFornecedoresToTransferencias(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "supplier_transfer" && sourceData.conta_origem && sourceData.conta_destino) {
      // When supplier payment involves bank transfer, create transfer record
      const { data, error } = await this.supabase
        .from("transferencias")
        .insert({
          conta_origem: sourceData.conta_origem,
          conta_destino: sourceData.conta_destino,
          valor: sourceData.valor,
          tipo_transferencia: "pagamento",
          referencia_pagamento: `FORN-${sourceData.fornecedor}`,
          descricao: `Automação: Transferência para fornecedor - ${sourceData.fornecedor}`,
          data_transferencia: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  // PAGAMENTOS rule processors
  private async processPagamentosToCaixa(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "payment_cash") {
      // When payment is processed, register cash movement
      const { data, error } = await this.supabase
        .from("caixa_transactions")
        .insert({
          tipo: sourceData.tipo_pagamento === "recebimento" ? "entrada" : "saida",
          valor: sourceData.valor,
          categoria: sourceData.categoria || "Pagamentos",
          descricao: `Automação: ${sourceData.tipo_pagamento} - ${sourceData.descricao}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processPagamentosToFornecedores(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "payment_supplier" && sourceData.fornecedor) {
      // When payment to supplier is processed, update supplier record
      const { data, error } = await this.supabase
        .from("fornecedor_transactions")
        .insert({
          fornecedor_id: sourceData.fornecedor,
          tipo_transacao: "pagamento",
          valor: sourceData.valor_pago,
          descricao: `Automação: Pagamento processado - ${sourceData.valor_pago}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error

      // Update supplier balance if applicable
      if (sourceData.saldo_devedor !== undefined) {
        await this.supabase
          .from("fornecedores")
          .update({ saldo_devedor: sourceData.saldo_devedor })
          .eq("id", sourceData.fornecedor)
      }

      return data?.id
    }
    return undefined
  }

  private async processPagamentosToTransferencias(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "payment_transfer" && sourceData.conta_origem && sourceData.conta_destino) {
      // When payment involves transfer between accounts, create transfer record
      const { data, error } = await this.supabase
        .from("transferencias")
        .insert({
          conta_origem: sourceData.conta_origem,
          conta_destino: sourceData.conta_destino,
          valor: sourceData.valor,
          tipo_transferencia: "pagamento",
          referencia_pagamento: sourceData.referencia_pagamento,
          descricao: `Automação: Transferência de pagamento - ${sourceData.referencia_pagamento}`,
          data_transferencia: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  // TRANSFERENCIAS rule processors
  private async processTransferenciasToCaixa(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "transfer_cash") {
      // When transfer is made, create both outflow and inflow in cash
      const { data: outflow, error: outflowError } = await this.supabase
        .from("caixa_transactions")
        .insert({
          tipo: "saida",
          valor: sourceData.valor + (sourceData.taxa || 0),
          categoria: "Transferências",
          descricao: `Automação: Transferência saída - ${sourceData.conta_origem} → ${sourceData.conta_destino}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (outflowError) throw outflowError

      // Create inflow record
      const { data: inflow, error: inflowError } = await this.supabase
        .from("caixa_transactions")
        .insert({
          tipo: "entrada",
          valor: sourceData.valor,
          categoria: "Transferências",
          descricao: `Automação: Transferência entrada - ${sourceData.conta_origem} → ${sourceData.conta_destino}`,
          data_transacao: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (inflowError) throw inflowError

      return outflow?.id // Return the outflow ID as primary
    }
    return undefined
  }

  private async processTransferenciasToPagamentos(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "transfer_payment" && sourceData.referencia_transferencia) {
      // When transfer is related to payment, create payment record
      const { data, error } = await this.supabase
        .from("pagamentos")
        .insert({
          tipo_pagamento: "transferencia",
          valor: sourceData.valor,
          referencia: sourceData.referencia_transferencia,
          descricao: `Automação: Pagamento via transferência - ${sourceData.referencia_transferencia}`,
          data_pagamento: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (error) throw error
      return data?.id
    }
    return undefined
  }

  private async processTransferenciasToMetas(sourceData: any, config: any): Promise<string | undefined> {
    if (config.type === "transfer_goal") {
      // When transfers impact financial goals, update goal progress
      const { data: metas, error: metasError } = await this.supabase
        .from("metas")
        .select("*")
        .eq("modulo", "Transferencias")
        .eq("tipo", "Total")
        .eq("status", "ativa")

      if (metasError) throw metasError

      for (const meta of metas || []) {
        const impactoValor = sourceData.impacto_valor || sourceData.valor
        const novoValor = (meta.valor_atual || 0) + impactoValor

        await this.supabase
          .from("metas")
          .update({
            valor_atual: novoValor,
            progresso: (novoValor / meta.valor_meta) * 100,
            updated_at: new Date().toISOString(),
          })
          .eq("id", meta.id)
      }

      return metas?.[0]?.id
    }
    return undefined
  }

  // Create automation log entry
  private async createLog(logEntry: AutomationLog): Promise<void> {
    // Validate log entry
    const validation = AutomationLogSchema.safeParse(logEntry)
    if (!validation.success) {
      console.error("[v0] Invalid log entry:", validation.error)
      return
    }

    const { error } = await this.supabase.from("automation_logs").insert(logEntry)

    if (error) {
      console.error("[v0] Error creating automation log:", error)
    }
  }

  // Get automation logs for monitoring
  async getAutomationLogs(limit = 50): Promise<AutomationLog[]> {
    const { data, error } = await this.supabase
      .from("automation_logs")
      .select(`
        *,
        automation_rules (rule_name, source_module, target_module)
      `)
      .order("executed_at", { ascending: false })
      .limit(limit)

    if (error) {
      console.error("[v0] Error fetching automation logs:", error)
      return []
    }

    return data || []
  }
}

// Export singleton instance
export const automationEngine = new AutomationEngine()
