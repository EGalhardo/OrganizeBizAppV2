"use client"

import { useState } from "react"
import { ModuloTransacoes } from "@/components/modulo-transacoes"
import { PagamentoTransactionDialog } from "@/components/dialogs/pagamento-transaction-dialog"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"
import { partesAutomacao } from "@/lib/automation"
import type { PagamentoTransaction } from "@/lib/types"

export default function PagamentosPage() {
  const { toast } = useToast()
  const { pagamentoTransactions, registarPagamentoTransacao } = useModules()
  const [showTransacaoDialog, setShowTransacaoDialog] = useState(false)

  const handleRegistar = (data: Omit<PagamentoTransaction, "id" | "data">) => {
    const resumo = registarPagamentoTransacao(data)
    const partes = partesAutomacao(resumo)
    toast({
      title: "Pagamento registado!",
      description: partes.length > 0 ? `Automação aplicada: ${partes.join(" • ")}` : `O registo foi guardado no módulo Pagamentos.`,
      variant: "success",
    })
  }

  return (
    <ModuloTransacoes<PagamentoTransaction>
      titulo="Módulo Pagamentos"
      activeTab="pagamentos"
      transacoes={pagamentoTransactions}
      campos={[
        { rotulo: "Tipo", valor: (t) => t.tipo },
        { rotulo: "Descrição", valor: (t) => t.descricao || "—" },
        { rotulo: "Quantidade", valor: (t) => String(t.quantidade) },
        { rotulo: "Valor Total", valor: (t) => `Kz ${t.valorTotal.toLocaleString("pt-PT")}` },
        { rotulo: "Método", valor: (t) => t.metodoPagamento },
        { rotulo: "Status", valor: (t) => t.statusPagamento },
        { rotulo: "Entidade Devedora", valor: (t) => t.entidadeDevedora || "—" },
        { rotulo: "Categoria", valor: (t) => t.categoria || "Pagamentos" },
      ]}
      rotuloBotao="Registrar Pagamento"
      onRegistar={() => setShowTransacaoDialog(true)}
      descricaoBotao="Registe pagamentos — as integrações com Caixa, Fornecedores e Transferências são aplicadas automaticamente."
    >
      <PagamentoTransactionDialog
        open={showTransacaoDialog}
        onOpenChange={setShowTransacaoDialog}
        onSubmit={handleRegistar}
      />
    </ModuloTransacoes>
  )
}
