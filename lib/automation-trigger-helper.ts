// Helper functions for automation triggers across all modules
import { automationEngine } from "./automation-engine"

export interface AutomationTriggerData {
  moduleType: "caixa" | "estoque" | "clientes" | "fornecedores" | "pagamentos" | "transferencias"
  action: "create" | "update" | "delete"
  recordId: string
  data: any
}

export class AutomationTriggerHelper {
  // Generic trigger function that can be used across all modules
  static async triggerAutomation({ moduleType, action, recordId, data }: AutomationTriggerData): Promise<void> {
    try {
      console.log(`[v0] Triggering automation: ${moduleType} -> ${action}`)
      await automationEngine.executeAutomation(moduleType, action, recordId, data)
    } catch (error) {
      console.error(`[v0] Automation failed for ${moduleType} ${action}:`, error)
      // Don't throw error to prevent breaking the main operation
    }
  }

  static formatTriggerData(
    moduleType: string,
    action: "create" | "update" | "delete",
    transactionData: any,
  ): AutomationTriggerData {
    let formattedData: any

    switch (moduleType) {
      case "caixa":
        formattedData = this.formatCaixaData(transactionData, action)
        break
      case "estoque":
        formattedData = this.formatEstoqueData(transactionData, action)
        break
      case "clientes":
        formattedData = this.formatClienteData(transactionData, action)
        break
      case "fornecedores":
        formattedData = this.formatFornecedorData(transactionData, action)
        break
      case "pagamentos":
        formattedData = this.formatPagamentoData(transactionData, action)
        break
      case "transferencias":
        formattedData = this.formatTransferenciaData(transactionData, action)
        break
      default:
        formattedData = transactionData
    }

    return {
      moduleType: moduleType as "caixa" | "estoque" | "clientes" | "fornecedores" | "pagamentos" | "transferencias",
      action,
      recordId: transactionData.id || "",
      data: formattedData,
    }
  }

  // Standardize data format for caixa module
  static formatCaixaData(transactionData: any, action: "create" | "update" | "delete"): any {
    return {
      tipo: transactionData.tipo === "Receita" ? "entrada" : "saida",
      valor: transactionData.valor_total || transactionData.preco_unitario,
      categoria: transactionData.categoria || "Geral",
      descricao: transactionData.descricao || transactionData.nome,
      cliente: transactionData.tipo === "Receita" ? transactionData.entidade_devedora : undefined,
      fornecedor: transactionData.tipo === "Despesa" ? transactionData.entidade_devedora : undefined,
      tipo_pagamento: transactionData.metodo_pagamento?.toLowerCase().replace("ã", "a"),
      data_transacao: new Date().toISOString(),
    }
  }

  // Standardize data format for estoque module
  static formatEstoqueData(transactionData: any, action: "create" | "update" | "delete"): any {
    return {
      produto: transactionData.nome,
      quantidade: transactionData.quantidade,
      tipo_movimentacao: transactionData.tipo === "EntradaStock" ? "entrada" : "saida",
      valor_unitario: transactionData.valor_unitario,
      valor_total: transactionData.valor_total,
      observacoes: transactionData.observacoes || `${action} de estoque`,
      data_transacao: new Date().toISOString(),
    }
  }

  // Standardize data format for clientes module
  static formatClienteData(transactionData: any, action: "create" | "update" | "delete"): any {
    return {
      cliente_id: transactionData.cliente_id || transactionData.id,
      tipo_transacao: transactionData.tipo_transacao || "venda",
      valor: transactionData.valor || transactionData.valor_total,
      produto: transactionData.produto,
      quantidade_vendida: transactionData.quantidade,
      descricao: transactionData.descricao || `${action} de cliente`,
      data_transacao: new Date().toISOString(),
    }
  }

  // Standardize data format for fornecedores module
  static formatFornecedorData(transactionData: any, action: "create" | "update" | "delete"): any {
    return {
      fornecedor_id: transactionData.fornecedor_id || transactionData.id,
      tipo_transacao: transactionData.tipo_transacao || "compra",
      valor: transactionData.valor || transactionData.valor_total,
      produto: transactionData.produto,
      quantidade: transactionData.quantidade,
      preco_compra: transactionData.preco_compra || transactionData.valor_unitario,
      descricao: transactionData.descricao || `${action} de fornecedor`,
      data_transacao: new Date().toISOString(),
    }
  }

  // Standardize data format for pagamentos module
  static formatPagamentoData(transactionData: any, action: "create" | "update" | "delete"): any {
    return {
      tipo_pagamento: transactionData.tipo_pagamento || "dinheiro",
      valor: transactionData.valor || transactionData.valor_total,
      referencia: transactionData.referencia,
      fornecedor: transactionData.fornecedor,
      cliente: transactionData.cliente,
      descricao: transactionData.descricao || `${action} de pagamento`,
      data_pagamento: new Date().toISOString(),
    }
  }

  // Standardize data format for transferencias module
  static formatTransferenciaData(transactionData: any, action: "create" | "update" | "delete"): any {
    return {
      conta_origem: transactionData.conta_origem,
      conta_destino: transactionData.conta_destino,
      valor: transactionData.valor || transactionData.valor_total,
      taxa: transactionData.taxa || 0,
      referencia_pagamento: transactionData.referencia_pagamento,
      tipo_transferencia: transactionData.tipo_transferencia || "interna",
      descricao: transactionData.descricao || `${action} de transferência`,
      data_transferencia: new Date().toISOString(),
    }
  }
}
