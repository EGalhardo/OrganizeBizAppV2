"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { DollarSign, Calendar, FileText, User, Info } from "lucide-react"
import type { Orcamento } from "@/lib/types"

interface OrcamentoViewDialogProps {
  isOpen: boolean
  onClose: () => void
  orcamento: Orcamento
}

export function OrcamentoViewDialog({ isOpen, onClose, orcamento }: OrcamentoViewDialogProps) {
  if (!orcamento) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-blue-600" />
            Detalhes do Orçamento
          </DialogTitle>
          <DialogDescription>Visualize os detalhes completos do orçamento selecionado.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">ID do Orçamento</p>
              <p className="text-lg font-semibold">{orcamento.id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <p
                className={`text-lg font-semibold capitalize ${
                  orcamento.status === "aprovado"
                    ? "text-green-600"
                    : orcamento.status === "rejeitado"
                      ? "text-red-600"
                      : "text-blue-600"
                }`}
              >
                {orcamento.status}
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500 flex items-center gap-1">
                <User className="h-4 w-4" /> Cliente
              </p>
              <p className="text-lg font-semibold">{orcamento.cliente}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 flex items-center gap-1">
                <Calendar className="h-4 w-4" /> Data de Criação
              </p>
              <p className="text-lg font-semibold">{orcamento.dataCriacao.toLocaleDateString("pt-AO")}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500 flex items-center gap-1">
                <Calendar className="h-4 w-4" /> Validade
              </p>
              <p className="text-lg font-semibold">{orcamento.validade.toLocaleDateString("pt-AO")}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 flex items-center gap-1">
                <DollarSign className="h-4 w-4" /> Total
              </p>
              <p className="text-lg font-semibold text-green-600">Kz{orcamento.total.toLocaleString("pt-AO")}</p>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-md font-semibold mb-2">Itens do Orçamento</h3>
            {orcamento.itens.length === 0 ? (
              <p className="text-gray-500">Nenhum item neste orçamento.</p>
            ) : (
              <div className="space-y-2">
                {orcamento.itens.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded-md">
                    <span className="font-medium">{item.nome}</span>
                    <span>
                      {item.quantidade} x Kz{item.preco.toLocaleString("pt-AO")} ={" "}
                      <span className="font-semibold">Kz{item.total.toLocaleString("pt-AO")}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Subtotal</p>
              <p className="text-lg font-semibold">Kz{orcamento.subtotal.toLocaleString("pt-AO")}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Desconto</p>
              <p className="text-lg font-semibold text-red-500">- Kz{orcamento.desconto.toLocaleString("pt-AO")}</p>
            </div>
          </div>

          {orcamento.observacoes && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <Info className="h-4 w-4" /> Observações
                </p>
                <p className="text-base text-gray-700">{orcamento.observacoes}</p>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
