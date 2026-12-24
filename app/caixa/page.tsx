"use client"

import { useState } from "react"
import { ModuloTransacoes } from "@/components/modulo-transacoes"
import { CaixaTransactionDialog } from "@/components/dialogs/caixa-transaction-dialog"
import { CaixaItemDialog } from "@/components/dialogs/caixa-item-dialog"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"
import { partesAutomacao } from "@/lib/automation"
import type { CaixaItem, CaixaTransaction } from "@/lib/types"

export default function CaixaPage() {
  const { toast } = useToast()
  const { caixaTransactions, caixaItems, addCaixaItem, registarCaixaTransacao } = useModules()
  const [showTransacaoDialog, setShowTransacaoDialog] = useState(false)
  const [showItemDialog, setShowItemDialog] = useState(false)

  const handleRegistar = (data: Omit<CaixaTransaction, "id" | "data">) => {
    const resumo = registarCaixaTransacao(data)
    const partes = partesAutomacao(resumo)
    toast({
      title: "Transação registada!",
      description: partes.length > 0 ? `Automação aplicada: ${partes.join(" • ")}` : `O registo foi guardado no módulo Caixa.`,
      variant: "success",
    })
  }

  const handleAdicionarItem = (data: Omit<CaixaItem, "id">) => {
    addCaixaItem(data)
    toast({ title: "Item adicionado!", description: "O item foi cadastrado no módulo Caixa.", variant: "success" })
  }

  return (
    <ModuloTransacoes<CaixaTransaction>
      titulo="Módulo Caixa"
      activeTab="caixa"
      transacoes={caixaTransactions}
      campos={[
        { rotulo: "Tipo", valor: (t) => t.tipo },
        { rotulo: "Quantidade", valor: (t) => String(t.quantidade) },
        { rotulo: "Valor Total", valor: (t) => `Kz ${t.valorTotal.toLocaleString("pt-PT")}` },
        { rotulo: "Método", valor: (t) => t.metodoPagamento },
        { rotulo: "Status", valor: (t) => t.statusPagamento },
        { rotulo: "Entidade Devedora", valor: (t) => t.entidadeDevedora || "—" },
        { rotulo: "Categoria", valor: (t) => t.categoria || "Caixa" },
      ]}
      rotuloBotao="Registrar Transação"
      onRegistar={() => setShowTransacaoDialog(true)}
      descricaoBotao="Registe receitas e despesas — as integrações com os restantes módulos e as metas são atualizadas automaticamente."
      itens={caixaItems}
      rotuloItens="Itens de Caixa cadastrados"
      rotuloBotaoItem="Adicionar Item"
      onAdicionarItem={() => setShowItemDialog(true)}
    >
      <CaixaTransactionDialog
        open={showTransacaoDialog}
        onOpenChange={setShowTransacaoDialog}
        onSubmit={handleRegistar}
      />
      <CaixaItemDialog open={showItemDialog} onOpenChange={setShowItemDialog} onSubmit={handleAdicionarItem} />
    </ModuloTransacoes>
  )
}
