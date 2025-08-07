import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, CheckCircle, XCircle, Info } from 'lucide-react'
import { useState } from "react"

export default function ConsultaSituacaoPage() {
  const [nif, setNif] = useState("")
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConsult = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    // Simulação de uma chamada de API
    await new Promise(resolve => setTimeout(resolve, 1500))

    if (nif === "123456789") {
      setResult({
        status: "regular",
        message: "Contribuinte com situação fiscal regular.",
        details: {
          nome: "João da Silva",
          tipo: "Singular",
          dividas: "Nenhuma",
          certidoes: "Todas em dia",
        },
      })
    } else if (nif === "987654321") {
      setResult({
        status: "irregular",
        message: "Contribuinte com pendências fiscais.",
        details: {
          nome: "Maria Souza",
          tipo: "Singular",
          dividas: "IVA (R$ 500), Imposto Industrial (R$ 1.200)",
          certidoes: "Certidão de Não Dívida pendente",
        },
      })
    } else {
      setError("NIF não encontrado ou inválido.")
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Consulta de Situação Fiscal</CardTitle>
              <CardDescription>
                Consulte a situação fiscal de um contribuinte pelo NIF (Número de Identificação Fiscal).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nif" className="text-right">
                    NIF
                  </Label>
                  <Input
                    id="nif"
                    value={nif}
                    onChange={(e) => setNif(e.target.value)}
                    className="col-span-3"
                    placeholder="Digite o NIF do contribuinte"
                  />
                </div>
                <Button onClick={handleConsult} disabled={loading || !nif}>
                  {loading ? "Consultando..." : "Consultar Situação"}
                  <Search className="ml-2 h-4 w-4" />
                </Button>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-red-500">
                  <XCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              {result && (
                <Card className="mt-6 border-2 border-blue-200 dark:border-blue-800">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-lg font-medium">Resultado da Consulta</CardTitle>
                    {result.status === "regular" ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-500" />
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className={`text-lg font-semibold ${result.status === "regular" ? "text-green-600" : "text-red-600"}`}>
                      {result.message}
                    </p>
                    <div className="mt-4 text-sm text-muted-foreground">
                      <p><strong>Nome:</strong> {result.details.nome}</p>
                      <p><strong>Tipo de Contribuinte:</strong> {result.details.tipo}</p>
                      <p><strong>Dívidas Fiscais:</strong> {result.details.dividas}</p>
                      <p><strong>Certidões:</strong> {result.details.certidoes}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Informações Importantes</CardTitle>
                  <CardDescription>
                    Orientações sobre a consulta de situação fiscal.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Esta consulta fornece um resumo da situação fiscal do contribuinte com base nas informações disponíveis.</span>
                  </p>
                  <p className="flex items-start gap-2 mb-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>Para informações detalhadas ou para regularizar pendências, o contribuinte deve procurar a Repartição Fiscal competente ou acessar o Portal do Contribuinte da AGT.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 mt-1" />
                    <span>A precisão dos dados depende da atualização das informações nos sistemas da Administração Geral Tributária (AGT).</span>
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
