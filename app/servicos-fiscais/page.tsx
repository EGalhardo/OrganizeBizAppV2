import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, DollarSign, Receipt, Landmark, Info } from 'lucide-react'

export default function ServicosFiscaisPage() {
  const fiscalServices = [
    {
      title: "Declaração de Impostos",
      description: "Auxílio no preenchimento e envio de declarações de IVA, Imposto Industrial, etc.",
      icon: FileText,
    },
    {
      title: "Cálculo e Pagamento de Impostos",
      description: "Suporte no cálculo de impostos e orientação sobre métodos de pagamento.",
      icon: DollarSign,
    },
    {
      title: "Certidões Fiscais",
      description: "Emissão e acompanhamento de certidões de não dívida e outras certidões.",
      icon: Receipt,
    },
    {
      title: "Regimes de Tributação",
      description: "Orientação sobre o regime de tributação mais adequado para o seu negócio.",
      icon: Landmark,
    },
    {
      title: "Consultoria Fiscal",
      description: "Esclarecimento de dúvidas e aconselhamento sobre questões fiscais complexas.",
      icon: Info,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Serviços Fiscais</CardTitle>
              <CardDescription>
                Oferecemos suporte completo para suas obrigações fiscais e tributárias.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {fiscalServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-green-100 text-green-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="grid gap-0.5">
                        <CardTitle className="text-lg">{service.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm text-muted-foreground">
                      {service.description}
                    </CardContent>
                    <div className="p-4 border-t">
                      <Button className="w-full">
                        Saiba Mais
                      </Button>
                    </div>
                  </Card>
                )
              })}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
