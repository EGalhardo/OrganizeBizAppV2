import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { User, FileText, DollarSign, Receipt, Info } from 'lucide-react'

export default function ContribuinteSingularPage() {
  const singularServices = [
    {
      title: "Obtenção do NIF",
      description: "Auxílio no processo de obtenção do Número de Identificação Fiscal (NIF).",
      icon: User,
    },
    {
      title: "Declaração de Rendimentos",
      description: "Suporte no preenchimento e envio da Declaração Anual de Rendimentos.",
      icon: FileText,
    },
    {
      title: "Cálculo de Impostos",
      description: "Ajuda no cálculo de impostos como IRT (Imposto sobre o Rendimento do Trabalho).",
      icon: DollarSign,
    },
    {
      title: "Certidões Fiscais",
      description: "Emissão de certidões de não dívida e outras para pessoas singulares.",
      icon: Receipt,
    },
    {
      title: "Consultoria Fiscal Pessoal",
      description: "Esclarecimento de dúvidas e planejamento fiscal para indivíduos.",
      icon: Info,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Contribuinte Singular</CardTitle>
              <CardDescription>
                Serviços e informações fiscais para pessoas singulares (particulares).
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {singularServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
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
