// Automation validation schemas using Zod
import { z } from "zod"

// Base automation rule schema
export const AutomationRuleSchema = z.object({
  id: z.string().uuid(),
  rule_name: z.string().min(1, "Rule name is required"),
  source_module: z.enum(["caixa", "estoque", "clientes", "fornecedores", "pagamentos", "transferencias"]),
  target_module: z.enum(["caixa", "estoque", "clientes", "fornecedores", "pagamentos", "transferencias", "metas"]),
  trigger_action: z.enum(["create", "update", "delete"]),
  rule_description: z.string().optional(),
  rule_config: z.record(z.any()),
  is_active: z.boolean().default(true),
})

// Automation execution data schemas
export const CaixaTransactionSchema = z.object({
  tipo: z.enum(["entrada", "saida"]),
  valor: z.number().positive("Value must be positive"),
  categoria: z.string().min(1, "Category is required"),
  descricao: z.string().optional(),
  produto: z.string().optional(),
  cliente: z.string().optional(),
  fornecedor: z.string().optional(),
  conta_origem: z.string().optional(),
  conta_destino: z.string().optional(),
  data_transacao: z.string().datetime().optional(),
})

export const EstoqueTransactionSchema = z.object({
  produto: z.string().min(1, "Product is required"),
  quantidade: z.number().positive("Quantity must be positive"),
  tipo_movimentacao: z.enum(["entrada", "saida"]),
  valor_unitario: z.number().positive("Unit value must be positive").optional(),
  valor_total: z.number().positive("Total value must be positive").optional(),
  fornecedor: z.string().optional(),
  cliente: z.string().optional(),
  observacoes: z.string().optional(),
})

export const ClienteTransactionSchema = z.object({
  cliente_id: z.string().min(1, "Client ID is required"),
  tipo_transacao: z.enum(["receita", "despesa", "venda"]),
  valor: z.number().positive("Value must be positive"),
  produto: z.string().optional(),
  quantidade_vendida: z.number().positive().optional(),
  descricao: z.string().optional(),
  data_transacao: z.string().datetime().optional(),
})

export const FornecedorTransactionSchema = z.object({
  fornecedor_id: z.string().min(1, "Supplier ID is required"),
  tipo_transacao: z.enum(["compra", "pagamento"]),
  valor: z.number().positive("Value must be positive"),
  produto: z.string().optional(),
  quantidade: z.number().positive().optional(),
  preco_compra: z.number().positive().optional(),
  descricao: z.string().optional(),
  data_transacao: z.string().datetime().optional(),
})

export const PagamentoTransactionSchema = z.object({
  tipo_pagamento: z.enum([
    "dinheiro",
    "cartao_credito",
    "cartao_debito",
    "transferencia",
    "multicaixa",
    "unitel_money",
  ]),
  valor: z.number().positive("Value must be positive"),
  referencia: z.string().optional(),
  fornecedor: z.string().optional(),
  cliente: z.string().optional(),
  descricao: z.string().optional(),
  data_pagamento: z.string().datetime().optional(),
})

export const TransferenciaTransactionSchema = z.object({
  conta_origem: z.string().min(1, "Origin account is required"),
  conta_destino: z.string().min(1, "Destination account is required"),
  valor: z.number().positive("Value must be positive"),
  taxa: z.number().min(0, "Fee cannot be negative").optional(),
  referencia_pagamento: z.string().optional(),
  tipo_transferencia: z.enum(["interna", "externa", "pagamento"]),
  descricao: z.string().optional(),
  data_transferencia: z.string().datetime().optional(),
})

// Automation log schema
export const AutomationLogSchema = z.object({
  id: z.string().uuid().optional(),
  rule_id: z.string().uuid(),
  source_record_id: z.string().uuid(),
  target_record_id: z.string().uuid().optional(),
  execution_status: z.enum(["success", "failed", "pending", "retrying"]),
  execution_data: z.record(z.any()).optional(),
  error_message: z.string().optional(),
  retry_count: z.number().min(0).default(0),
  executed_at: z.string().datetime().optional(),
})

// Validation helper functions
export function validateAutomationData(sourceModule: string, data: any) {
  switch (sourceModule) {
    case "caixa":
      return CaixaTransactionSchema.safeParse(data)
    case "estoque":
      return EstoqueTransactionSchema.safeParse(data)
    case "clientes":
      return ClienteTransactionSchema.safeParse(data)
    case "fornecedores":
      return FornecedorTransactionSchema.safeParse(data)
    case "pagamentos":
      return PagamentoTransactionSchema.safeParse(data)
    case "transferencias":
      return TransferenciaTransactionSchema.safeParse(data)
    default:
      return { success: false, error: { message: `Unknown source module: ${sourceModule}` } }
  }
}
