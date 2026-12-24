"use client"
import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { AtSignIcon as WhatsappIcon } from "lucide-react"
import Image from "next/image"
import { useOrcamento } from "@/contexts/orcamento-context"
import { useToast } from "@/components/ui/use-toast"

interface OrcamentoDetails {
  productName: string
  quantity: number
  normalPrice: number
  valorEntrada: number
  saldoPagar: number
  parcela12x: number
  parcela24x: number
  parcela36x: number
  precoAVista: number
}

interface CreateOrcamentoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  orcamentoDetails: OrcamentoDetails | null
  onSaveOrcamento: (clientName: string, phoneNumber: string, details: OrcamentoDetails) => void
}

export function CreateOrcamentoDialog({
  open,
  onOpenChange,
  orcamentoDetails,
  onSaveOrcamento,
}: CreateOrcamentoDialogProps) {
  const [clientName, setClientName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const { addOrcamento } = useOrcamento()
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      setClientName("")
      setPhoneNumber("")
    }
  }, [open])

  const formatCurrency = (value: number) => {
    return `Kz${value.toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const handleSend = () => {
    if (!clientName || !phoneNumber || !orcamentoDetails) return

    const message = `
Olá, ${clientName}! Tenho uma Proposta de Orcamento para si:

*Produto:* ${orcamentoDetails.productName}
*Quantidade:* ${orcamentoDetails.quantity}
*Preço Normal:* ${formatCurrency(orcamentoDetails.normalPrice)}
*Valor da Entrada:* ${formatCurrency(orcamentoDetails.valorEntrada)}
*Saldo a Pagar:* ${formatCurrency(orcamentoDetails.saldoPagar)}

*Simulação de Financiamento:*
- 12x de: Kz262,50
- 24x de: Kz131,25
- 36x de: Kz87,50

*Preço à Vista:* ${formatCurrency(orcamentoDetails.precoAVista)}

Entre em contacto para mais detalhes!
    `.trim()

    const encodedMessage = encodeURIComponent(message)
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, "_blank")

    onSaveOrcamento(clientName, phoneNumber, orcamentoDetails)

    // Constrói o orçamento no formato esperado pelo OrcamentoContext
    const quantity = orcamentoDetails.quantity
    const unitPrice = quantity > 0 ? orcamentoDetails.normalPrice / quantity : 0
    const itemTotal = orcamentoDetails.normalPrice
    addOrcamento({
      cliente: clientName,
      telefone: phoneNumber,
      dataCriacao: new Date(),
      validade: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Validade de 30 dias
      total: itemTotal,
      status: "rascunho",
      itens: [
        {
          id: `I${Date.now()}`,
          nome: orcamentoDetails.productName,
          quantidade: quantity,
          preco: unitPrice,
          total: itemTotal,
        },
      ],
      subtotal: itemTotal,
      desconto: 0,
    })
    toast({
      title: "Orçamento enviado!",
      description: "O orçamento foi enviado para o cliente via WhatsApp.",
    })
    onOpenChange(false)
  }

  const isFormValid = clientName.trim() !== "" && phoneNumber.trim() !== "" && orcamentoDetails !== null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[98vw] max-w-[98vw] sm:max-w-[600px] md:max-w-[700px] lg:max-w-[800px] h-[98vh] max-h-[98vh] sm:h-auto sm:max-h-[95vh] p-6 overflow-hidden mx-auto bg-white flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-bold text-gray-800">Criar Orçamento</DialogTitle>
          <DialogDescription className="text-gray-600">
            Preencha os dados do cliente para gerar e enviar a simulação de orçamento.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 my-4 overflow-y-auto pr-2 -mr-2">
          <div className="max-w-full mx-auto space-y-6">
            {/* Company Info */}
            <div
              className="flex flex-col sm:flex-row justify-between items-center mb-6 p-4 border rounded-lg shadow-sm"
              style={{ borderColor: "#D1D5DB" }}
            >
              <div className="flex items-center gap-4">
                <Image
                  src="/placeholder.svg?height=60&width=60&text=Logo" // Changed to generic placeholder logo
                  alt="Company Logo"
                  width={60}
                  height={60}
                  className="rounded-full"
                />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Nome da Empresa</h2> {/* Generic Company Name */}
                  <p className="text-sm text-gray-600">Simulação de Orçamentos</p>
                </div>
              </div>
            </div>

            {/* Client Details Input */}
            <Card className="shadow-sm mb-6">
              <CardHeader>
                <CardTitle>Dados do Cliente</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client-name" className="text-left">
                    Nome do Cliente
                  </Label>
                  <Input
                    id="client-name"
                    type="text"
                    placeholder="Nome completo do cliente"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone-number" className="text-left">
                    Número de Telefone
                  </Label>
                  <Input
                    id="phone-number"
                    type="tel"
                    placeholder="Ex: 2449XXXXXXXX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Budget Preview */}
            {isFormValid && orcamentoDetails && (
              <Card className="shadow-sm mb-6">
                <CardHeader>
                  <CardTitle>Pré-visualização do Orçamento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-700">
                    Olá, <span className="font-semibold">{clientName}</span>! Tenho uma Proposta de Orcamento para si:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">Produto:</Label>
                      <span className="font-semibold">{orcamentoDetails.productName}</span>
                    </div>
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">Quantidade:</Label>
                      <span className="font-semibold">{orcamentoDetails.quantity}</span>
                    </div>
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">Preço Normal:</Label>
                      <span className="font-semibold">{formatCurrency(orcamentoDetails.normalPrice)}</span>
                    </div>
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">Valor da Entrada:</Label>
                      <span className="font-semibold text-blue-600">
                        {formatCurrency(orcamentoDetails.valorEntrada)}
                      </span>
                    </div>
                    <Separator className="col-span-full my-2" />
                    <div className="flex items-center gap-x-4 text-base font-bold col-span-full">
                      <Label className="min-w-[150px] text-left">Saldo a Pagar:</Label>
                      <span>{formatCurrency(orcamentoDetails.saldoPagar)}</span>
                    </div>
                  </div>

                  <h3 className="text-md font-semibold mt-4">Simulação de Financiamento:</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">12x de: Kz262,50</Label>
                    </div>
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">24x de: Kz131,25</Label>
                    </div>
                    <div className="flex items-center gap-x-4">
                      <Label className="min-w-[150px] text-left">36x de: Kz87,50</Label>
                    </div>
                  </div>

                  <h3 className="text-md font-semibold mt-4">Preço à Vista:</h3>
                  <div className="flex items-center gap-x-4 text-lg font-bold">
                    <Label className="min-w-[150px] text-left">Preço à Vista:</Label>
                    <span className="text-green-600">{formatCurrency(orcamentoDetails.precoAVista)}</span>
                  </div>

                  <p className="text-gray-700 mt-4">Entre em contacto para mais detalhes!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-4 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Cancelar
          </Button>
          <Button
            onClick={handleSend}
            disabled={!isFormValid}
            className="bg-green-500 hover:bg-green-600 text-white w-full sm:w-auto flex items-center justify-center gap-2"
          >
            <WhatsappIcon className="h-5 w-5" />
            Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
