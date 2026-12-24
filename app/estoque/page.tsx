"use client"

import { useState } from "react"
import { ModuloTransacoes } from "@/components/modulo-transacoes"
import { EstoqueTransactionDialog } from "@/components/dialogs/estoque-transaction-dialog"
import { EstoqueItemDialog } from "@/components/dialogs/estoque-item-dialog"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"
import { partesAutomacao } from "@/lib/automation"
import type { EstoqueItem, EstoqueTransaction } from "@/lib/types"

export default function EstoquePage() {
  const { toast } = useToast()
  const { estoqueTransactions, estoqueItems, addEstoqueItem, registarEstoqueTransacao } = useModules()
  const [showTransacaoDialog, setShowTransacaoDialog] = useState(false)
  const [showItemDialog, setShowItemDialog] = useState(false)

  const handleRegistar = (data: Omit<EstoqueTransaction, "id" | "data">) => {
    const resumo = registarEstoqueTransacao(data)
    const partes = partesAutomacao(resumo)
    toast({
      title: "Movimentação registada!",
      description: partes.length > 0 ? `Automação aplicada: ${partes.join(" • ")}` : `O registo foi guardado no módulo Estoque.`,
      variant: "success",
    })
  }

  const handleAdicionarItem = (data: Omit<EstoqueItem, "id">) => {
    addEstoqueItem(data)
    toast({ title: "Produto adicionado!", description: "O produto foi cadastrado no módulo Estoque.", variant: "success" })
  }

  return (
    <ModuloTransacoes<EstoqueTransaction>
      titulo="Módulo Estoque"
      activeTab="estoque"
      transacoes={estoqueTransactions}
      campos={[
        { rotulo: "Tipo", valor: (t) => t.tipo },
        { rotulo: "Quantidade", valor: (t) => String(t.quantidade) },
        { rotulo: "Valor Total", valor: (t) => `Kz ${t.valorTotal.toLocaleString("pt-PT")}` },
        { rotulo: "Cliente", valor: (t) => t.cliente || "—" },
        { rotulo: "Forma de Pagamento", valor: (t) => t.metodoPagamento || "—" },
        { rotulo: "Categoria", valor: (t) => t.categoria || "Estoque" },
      ]}
      rotuloBotao="Registrar Movimentações - Estoque"
      onRegistar={() => setShowTransacaoDialog(true)}
      descricaoBotao="Registe entradas e saídas de stock — as integrações com Caixa, Clientes e Fornecedores são aplicadas automaticamente."
      itens={estoqueItems}
      rotuloItens="Produtos cadastrados"
      rotuloBotaoItem="Adicionar Produto"
      onAdicionarItem={() => setShowItemDialog(true)}
    >
      <EstoqueTransactionDialog
        open={showTransacaoDialog}
        onOpenChange={setShowTransacaoDialog}
        onSubmit={handleRegistar}
      />
      <EstoqueItemDialog open={showItemDialog} onOpenChange={setShowItemDialog} onSubmit={handleAdicionarItem} />
    </ModuloTransacoes>
  )
}
