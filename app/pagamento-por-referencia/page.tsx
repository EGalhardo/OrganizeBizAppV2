import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { CheckCircle, XCircle, Info, ReceiptText } from 'lucide-react'
import { useState } from "react"

export default function PagamentoPorReferenciaPage() {
  const [entity, setEntity] = useState("")
  const [reference, setReference] = useState("")
  const [amount, setAmount] = useState("")
  const [paymentResult, setPaymentResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSimulatePayment = async () => {
    setLoading(true)
    setError(null)
    setPaymentResult(null)

    // Simulação de pagamento por referência
    await new Promise(resolve => setTimeout(resolve, 2000))

    if (entity === "12345" && reference === "678901234" && parseFloat(amount) > 0) {
      setPaymentResult({
        status: "success",
        message: `Pagamento de Kz ${parseFloat(amount).toFixed(2)} para Entidade ${entity} e Referência ${reference} processado com sucesso!`,
        transactionId: "REF" + Date.now(),
      })
    } else if (entity === "99999") {
      setError("Entidade inválida. Verifique os dados.")
    } else {
      setError("Dados de entidade, referência ou valor inválidos. Por favor, verifique.")
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-4">
                <Image src="/images/multicaixa-header.png" alt="Multicaixa Logo" width={120} height={40} className="object-contain" />
                <CardTitle>Pagamento por Referência Multicaixa</CardTitle>
              </div>
              <CardDescription>
                Realize pagamentos de serviços e faturas usando a entidade e referência Multicaixa.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="entity" className="text-right">
                    Entidade
                  </Label>
                  <Input
                    id="entity"
                    value={entity}
                    onChange={(e) => setEntity(e.target.value)}
                    className="col-span-3"
                    placeholder="Ex: 12345"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="reference" className="text-right">
                    Referência
                  </Label>
                  <Input
                    id="reference"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="col-span-3"
                    placeholder="Ex: 678901234"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Valor (Kz)
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="col-span-3"
                    placeholder="0.00"
                  />
                </div>
                <Button onClick={handleSimulatePayment} disabled={loading || !entity || !reference || !amount}>
                  {loading ? "Processando Pagamento..." : "Pagar por Referência"}
                  {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <ReceiptText className="ml-2 h-4 w-4" />}
                </Button>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              {paymentResult && (
                <Card className="mt-6 border-2 border-blue-200 dark:border-blue-800">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-lg font-medium">Resultado do Pagamento</CardTitle>
                    {paymentResult.status === "success" ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-500" />
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className={`text-lg font-semibold ${paymentResult.status === "success" ? "text-green-600" : "text-red-600"}`}>
                      {paymentResult.message}
                    </p>
                    {paymentResult.transactionId && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        ID da Transação: {paymentResult.transactionId}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Informações Importantes</CardTitle>
                  <CardDescription>
                    Orientações sobre o pagamento por referência.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>A entidade e a referência são fornecidas pelo prestador de serviço ou fatura.</span>
                  </p>
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Verifique cuidadosamente os dados antes de confirmar o pagamento para evitar erros.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Pagamentos por referência são processados pela rede Multicaixa.</span>
                  </p>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
