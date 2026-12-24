"use client"

import { useState } from "react"
import { ModuloTransacoes } from "@/components/modulo-transacoes"
import { TransferenciaTransactionDialog } from "@/components/dialogs/transferencia-transaction-dialog"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"
import { partesAutomacao } from "@/lib/automation"
import type { TransferenciaTransaction } from "@/lib/types"

export default function TransferenciasPage() {
  const { toast } = useToast()
  const { transferenciaTransactions, registarTransferenciaTransacao } = useModules()
  const [showTransacaoDialog, setShowTransacaoDialog] = useState(false)

  const handleRegistar = (data: Omit<TransferenciaTransaction, "id" | "data">) => {
    const resumo = registarTransferenciaTransacao(data)
    const partes = partesAutomacao(resumo)
    toast({
      title: "Transferência registada!",
      description: partes.length > 0 ? `Automação aplicada: ${partes.join(" • ")}` : `O registo foi guardado no módulo Transferências.`,
      variant: "success",
    })
  }

  return (
    <ModuloTransacoes<TransferenciaTransaction>
      titulo="Módulo Transferências"
      activeTab="transferencias"
      transacoes={transferenciaTransactions}
      campos={[
        { rotulo: "Tipo", valor: (t) => t.tipo },
        { rotulo: "Quantidade", valor: (t) => String(t.quantidade) },
        { rotulo: "Valor Total", valor: (t) => `Kz ${t.valorTotal.toLocaleString("pt-PT")}` },
        { rotulo: "Método", valor: (t) => t.metodoPagamento },
        { rotulo: "Status", valor: (t) => t.statusPagamento },
        { rotulo: "Entidade", valor: (t) => t.entidadeDevedora || "—" },
        { rotulo: "Operação Bancária", valor: (t) => t.operacaoBancaria || "—" },
        { rotulo: "Conta Origem", valor: (t) => t.contaOrigem || "—" },
        { rotulo: "Conta Destino", valor: (t) => t.contaDestino || "—" },
        { rotulo: "Motivo", valor: (t) => t.motivo || "—" },
        { rotulo: "Categoria", valor: (t) => t.categoria || "Transferências" },
      ]}
      rotuloBotao="Registrar Transferência"
      onRegistar={() => setShowTransacaoDialog(true)}
      descricaoBotao="Registe transferências — as integrações com Caixa (saída e entrada), Pagamentos e Metas são aplicadas automaticamente."
    >
      <TransferenciaTransactionDialog
        open={showTransacaoDialog}
        onOpenChange={setShowTransacaoDialog}
        onSubmit={handleRegistar}
      />
    </ModuloTransacoes>
  )
}
