"use client"

import { useState } from "react"
import { ModuloTransacoes } from "@/components/modulo-transacoes"
import { ClienteTransactionDialog } from "@/components/dialogs/cliente-transaction-dialog"
import { ClienteItemDialog } from "@/components/dialogs/cliente-item-dialog"
import { useModules } from "@/contexts/modules-context"
import { useToast } from "@/hooks/use-toast"
import { partesAutomacao } from "@/lib/automation"
import type { ClienteItem, ClienteTransaction } from "@/lib/types"

export default function ClientesPage() {
  const { toast } = useToast()
  const { clienteTransactions, clienteItems, addClienteItem, registarClienteTransacao } = useModules()
  const [showTransacaoDialog, setShowTransacaoDialog] = useState(false)
  const [showItemDialog, setShowItemDialog] = useState(false)

  const handleRegistar = (data: Omit<ClienteTransaction, "id" | "data">) => {
    const resumo = registarClienteTransacao(data)
    const partes = partesAutomacao(resumo)
    toast({
      title: "Transação registada!",
      description: partes.length > 0 ? `Automação aplicada: ${partes.join(" • ")}` : `O registo foi guardado no módulo Clientes.`,
      variant: "success",
    })
  }

  const handleAdicionarItem = (data: Omit<ClienteItem, "id">) => {
    addClienteItem(data)
    toast({ title: "Cliente cadastrado!", description: "O cliente foi cadastrado no módulo Clientes.", variant: "success" })
  }

  return (
    <ModuloTransacoes<ClienteTransaction>
      titulo="Módulo Clientes"
      activeTab="clientes"
      transacoes={clienteTransactions}
      campos={[
        { rotulo: "Tipo", valor: (t) => t.tipo },
        { rotulo: "Quantidade", valor: (t) => String(t.quantidade) },
        { rotulo: "Valor Total", valor: (t) => `Kz ${t.valorTotal.toLocaleString("pt-PT")}` },
        { rotulo: "Método", valor: (t) => t.metodoPagamento },
        { rotulo: "Status", valor: (t) => t.statusPagamento },
        { rotulo: "Entidade Devedora", valor: (t) => t.entidadeDevedora || "—" },
        { rotulo: "Categoria", valor: (t) => t.categoria || "Clientes" },
      ]}
      rotuloBotao="Registrar Transação"
      onRegistar={() => setShowTransacaoDialog(true)}
      descricaoBotao="Registe vendas e pagamentos de clientes — as integrações com Caixa e Estoque são aplicadas automaticamente."
      itens={clienteItems}
      rotuloItens="Clientes cadastrados"
      rotuloBotaoItem="Adicionar Cliente"
      onAdicionarItem={() => setShowItemDialog(true)}
    >
      <ClienteTransactionDialog
        open={showTransacaoDialog}
        onOpenChange={setShowTransacaoDialog}
        onSubmit={handleRegistar}
      />
      <ClienteItemDialog open={showItemDialog} onOpenChange={setShowItemDialog} onSubmit={handleAdicionarItem} />
    </ModuloTransacoes>
  )
}
