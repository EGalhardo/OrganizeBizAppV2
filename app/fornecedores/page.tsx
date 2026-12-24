"use client"

import { useState } from "react"
import { ModuloTransacoes } from "@/components/modulo-transacoes"
import { FornecedorTransactionDialog } from "@/components/dialogs/fornecedor-transaction-dialog"
import { FornecedorItemDialog } from "@/components/dialogs/fornecedor-item-dialog"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"
import { partesAutomacao } from "@/lib/automation"
import type { FornecedorItem, FornecedorTransaction } from "@/lib/types"

export default function FornecedoresPage() {
  const { toast } = useToast()
  const { fornecedorTransactions, fornecedorItems, addFornecedorItem, registarFornecedorTransacao } = useModules()
  const [showTransacaoDialog, setShowTransacaoDialog] = useState(false)
  const [showItemDialog, setShowItemDialog] = useState(false)

  const handleRegistar = (data: Omit<FornecedorTransaction, "id" | "data">) => {
    const resumo = registarFornecedorTransacao(data)
    const partes = partesAutomacao(resumo)
    toast({
      title: "Transação registada!",
      description: partes.length > 0 ? `Automação aplicada: ${partes.join(" • ")}` : `O registo foi guardado no módulo Fornecedores.`,
      variant: "success",
    })
  }

  const handleAdicionarItem = (data: Omit<FornecedorItem, "id">) => {
    addFornecedorItem(data)
    toast({ title: "Fornecedor cadastrado!", description: "O fornecedor foi cadastrado no módulo Fornecedores.", variant: "success" })
  }

  return (
    <ModuloTransacoes<FornecedorTransaction>
      titulo="Módulo Fornecedores"
      activeTab="fornecedores"
      transacoes={fornecedorTransactions}
      campos={[
        { rotulo: "Tipo", valor: (t) => t.tipo },
        { rotulo: "Quantidade", valor: (t) => String(t.quantidade) },
        { rotulo: "Valor Total", valor: (t) => `Kz ${t.valorTotal.toLocaleString("pt-PT")}` },
        { rotulo: "Método", valor: (t) => t.metodoPagamento },
        { rotulo: "Status", valor: (t) => t.statusPagamento },
        { rotulo: "Entidade Devedora", valor: (t) => t.entidadeDevedora || "—" },
        { rotulo: "Categoria", valor: (t) => t.categoria || "Fornecedores" },
      ]}
      rotuloBotao="Registrar Transação"
      onRegistar={() => setShowTransacaoDialog(true)}
      descricaoBotao="Registe compras e pagamentos a fornecedores — as integrações com Estoque, Caixa, Pagamentos e Transferências são aplicadas automaticamente."
      itens={fornecedorItems}
      rotuloItens="Fornecedores cadastrados"
      rotuloBotaoItem="Adicionar Fornecedor"
      onAdicionarItem={() => setShowItemDialog(true)}
    >
      <FornecedorTransactionDialog
        open={showTransacaoDialog}
        onOpenChange={setShowTransacaoDialog}
        onSubmit={handleRegistar}
      />
      <FornecedorItemDialog open={showItemDialog} onOpenChange={setShowItemDialog} onSubmit={handleAdicionarItem} />
    </ModuloTransacoes>
  )
}
