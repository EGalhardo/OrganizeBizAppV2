import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { CheckCircle, XCircle, Info } from 'lucide-react'
import { useState } from "react"

export default function UnitelMoneyPage() {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [amount, setAmount] = useState("")
  const [transactionResult, setTransactionResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSendMoney = async () => {
    setLoading(true)
    setError(null)
    setTransactionResult(null)

    // Simulação de uma chamada de API para Unitel Money
    await new Promise(resolve => setTimeout(resolve, 2000))

    if (phoneNumber.startsWith("93") && parseFloat(amount) > 0) {
      setTransactionResult({
        status: "success",
        message: `Transferência de Kz ${parseFloat(amount).toFixed(2)} para ${phoneNumber} realizada com sucesso!`,
        transactionId: "UM" + Date.now(),
      })
    } else {
      setError("Número de telefone ou valor inválido. Certifique-se de que o número começa com '93' e o valor é positivo.")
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
                <Image src="/images/unitel-money-header.jpg" alt="Unitel Money Logo" width={120} height={40} className="object-contain" />
                <CardTitle>Pagamentos via Unitel Money</CardTitle>
              </div>
              <CardDescription>
                Realize pagamentos e transferências de forma rápida e segura usando Unitel Money.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phoneNumber" className="text-right">
                    Número Unitel Money
                  </Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="col-span-3"
                    placeholder="Ex: 93xxxxxxx"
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
                <Button onClick={handleSendMoney} disabled={loading || !phoneNumber || !amount}>
                  {loading ? "Processando..." : "Enviar Dinheiro"}
                  {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Send className="ml-2 h-4 w-4" />}
                </Button>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              {transactionResult && (
                <Card className="mt-6 border-2 border-blue-200 dark:border-blue-800">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-lg font-medium">Resultado da Transação</CardTitle>
                    {transactionResult.status === "success" ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-500" />
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className={`text-lg font-semibold ${transactionResult.status === "success" ? "text-green-600" : "text-red-600"}`}>
                      {transactionResult.message}
                    </p>
                    {transactionResult.transactionId && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        ID da Transação: {transactionResult.transactionId}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Informações Importantes</CardTitle>
                  <CardDescription>
                    Orientações sobre o uso do Unitel Money.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Certifique-se de que o número de telefone do destinatário está correto para evitar perdas.</span>
                  </p>
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>As transações são geralmente instantâneas, mas podem levar alguns minutos para serem processadas.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Mantenha seu saldo Unitel Money suficiente para a transação e taxas aplicáveis.</span>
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
