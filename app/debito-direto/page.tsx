import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { CheckCircle, XCircle, Info, Banknote } from 'lucide-react'
import { useState } from "react"

export default function DebitoDiretoPage() {
  const [bankAccount, setBankAccount] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [debitResult, setDebitResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSimulateDebit = async () => {
    setLoading(true)
    setError(null)
    setDebitResult(null)

    // Simulação de débito direto
    await new Promise(resolve => setTimeout(resolve, 2000))

    if (bankAccount.length >= 10 && parseFloat(amount) > 0) {
      setDebitResult({
        status: "success",
        message: `Débito de Kz ${parseFloat(amount).toFixed(2)} da conta ${bankAccount} processado com sucesso!`,
        transactionId: "DD" + Date.now(),
      })
    } else {
      setError("Número de conta bancária ou valor inválido. Verifique os dados.")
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
                <Image src="/images/multicaixa-debito-direto.png" alt="Multicaixa Débito Direto Logo" width={120} height={40} className="object-contain" />
                <CardTitle>Débito Direto Multicaixa</CardTitle>
              </div>
              <CardDescription>
                Autorize débitos diretos da sua conta bancária para pagamentos recorrentes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="bankAccount" className="text-right">
                    Nº da Conta Bancária
                  </Label>
                  <Input
                    id="bankAccount"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="col-span-3"
                    placeholder="Ex: 0000000000"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Valor do Débito (Kz)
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
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Descrição
                  </Label>
                  <Input
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="col-span-3"
                    placeholder="Ex: Pagamento de aluguel"
                  />
                </div>
                <Button onClick={handleSimulateDebit} disabled={loading || !bankAccount || !amount}>
                  {loading ? "Processando Débito..." : "Autorizar Débito Direto"}
                  {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Banknote className="ml-2 h-4 w-4" />}
                </Button>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              {debitResult && (
                <Card className="mt-6 border-2 border-blue-200 dark:border-blue-800">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-lg font-medium">Resultado do Débito</CardTitle>
                    {debitResult.status === "success" ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-500" />
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className={`text-lg font-semibold ${debitResult.status === "success" ? "text-green-600" : "text-red-600"}`}>
                      {debitResult.message}
                    </p>
                    {debitResult.transactionId && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        ID da Transação: {debitResult.transactionId}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Informações Importantes</CardTitle>
                  <CardDescription>
                    Orientações sobre o débito direto.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>O débito direto requer uma autorização prévia do titular da conta.</span>
                  </p>
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>É ideal para pagamentos recorrentes como aluguel, serviços públicos, etc.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Mantenha saldo suficiente na conta para evitar falhas no débito.</span>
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
