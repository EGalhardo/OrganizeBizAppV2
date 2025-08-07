import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { CheckCircle, XCircle, Info, QrCode } from 'lucide-react'
import { useState } from "react"

export default function MulticaixaExpressPage() {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [amount, setAmount] = useState("")
  const [transactionResult, setTransactionResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerateQrCode = async () => {
    setLoading(true)
    setError(null)
    setTransactionResult(null)

    // Simulação de geração de QR Code
    await new Promise(resolve => setTimeout(resolve, 1500))

    if (parseFloat(amount) > 0) {
      setTransactionResult({
        status: "qr_generated",
        message: `QR Code gerado para pagamento de Kz ${parseFloat(amount).toFixed(2)}.`,
        qrCodeUrl: "/images/QR_code.png", // Placeholder QR code image
      })
    } else {
      setError("Valor inválido. Por favor, insira um valor positivo.")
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
                <Image src="/images/multicaixa-express-header.png" alt="Multicaixa Express Logo" width={120} height={40} className="object-contain" />
                <CardTitle>Pagamentos via Multicaixa Express</CardTitle>
              </div>
              <CardDescription>
                Gere QR Codes para pagamentos rápidos ou pague usando o número de telefone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 py-4">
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
                <Button onClick={handleGenerateQrCode} disabled={loading || !amount}>
                  {loading ? "Gerando QR Code..." : "Gerar QR Code para Pagamento"}
                  {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <QrCode className="ml-2 h-4 w-4" />}
                </Button>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              {transactionResult && transactionResult.status === "qr_generated" && (
                <Card className="mt-6 border-2 border-blue-200 dark:border-blue-800">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-lg font-medium">QR Code Gerado</CardTitle>
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  </CardHeader>
                  <CardContent className="flex flex-col items-center">
                    <p className="text-lg font-semibold text-green-600 mb-4">
                      {transactionResult.message}
                    </p>
                    <div className="relative w-48 h-48">
                      <Image
                        src={transactionResult.qrCodeUrl || "/placeholder.svg"}
                        alt="QR Code para Pagamento"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <p className="mt-4 text-sm text-muted-foreground text-center">
                      Use o aplicativo Multicaixa Express para escanear este QR Code e concluir o pagamento.
                    </p>
                  </CardContent>
                </Card>
              )}

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Informações Importantes</CardTitle>
                  <CardDescription>
                    Orientações sobre o uso do Multicaixa Express.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Para pagamentos via QR Code, o destinatário deve ter uma conta Multicaixa Express.</span>
                  </p>
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>As transações são seguras e processadas em tempo real.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Verifique sempre os detalhes da transação antes de confirmar o pagamento.</span>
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
