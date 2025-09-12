"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image" // Import Image component

export default function PagamentoPorReferenciaPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [reference, setReference] = useState("991234567") // Exemplo de referência
  const [entity, setEntity] = useState("12345") // Exemplo de entidade
  const [amount, setAmount] = useState("10000.00") // Changed amount to 10000.00

  const handleConfirmPayment = () => {
    // Lógica para confirmar o pagamento por referência
    console.log("Confirmar Pagamento por Referência:", { reference, entity, amount })
    toast({
      title: "Pagamento por Referência Confirmado",
      description: `Referência: ${reference}, Entidade: ${entity}, Valor: ${amount} Kz`,
    })
    // Redirecionar para uma página de sucesso ou voltar
    // router.push('/pagamento-confirmado');
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Pagamento por Referência" showBackButton={true} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6 bg-white rounded-tl-lg">
          <div className="mx-auto grid w-full max-w-md items-start gap-6">
            <Card className="border border-[#D1D5DB] bg-white">
              <CardHeader className="bg-white">
                <CardTitle className="flex items-center">
                  {" "}
                  {/* Added flex and items-center */}
                  <Image
                    src="/images/multicaixa-header.png"
                    alt="Multicaixa Icon"
                    width={32} // Set appropriate width
                    height={32} // Set appropriate height
                    className="w-8 h-8 mr-2 object-contain" // Tailwind classes for size and margin
                  />
                  Detalhes do Pagamento por Referência
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 bg-white">
                <div className="grid gap-2">
                  <Label htmlFor="entity">Entidade</Label>
                  <Input id="entity" value={entity} readOnly className="font-mono" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="reference">Referência</Label>
                  <Input id="reference" value={reference} readOnly className="font-mono" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="amount">Valor a Pagar (Kz)</Label>
                  <Input
                    id="amount"
                    value={`Kz ${Number.parseFloat(amount).toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    readOnly
                    className="font-mono"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="instructions">Instruções</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Utilize a Entidade e Referência acima para efetuar o pagamento em qualquer terminal Multicaixa ou
                    através do seu banco online.
                  </p>
                </div>
                <Button onClick={handleConfirmPayment} className="w-full">
                  Confirmar Pagamento
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
