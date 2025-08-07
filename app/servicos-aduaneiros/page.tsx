import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Package, Truck, Ship, Plane, FileText, Info } from 'lucide-react'

export default function ServicosAduaneirosPage() {
  const customsServices = [
    {
      title: "Desembaraço Aduaneiro",
      description: "Processamento rápido e eficiente de importações e exportações.",
      icon: Package,
    },
    {
      title: "Classificação Pautal",
      description: "Determinação correta do código pautal para seus produtos.",
      icon: FileText,
    },
    {
      title: "Regimes Aduaneiros Especiais",
      description: "Orientação sobre regimes como entreposto aduaneiro, admissão temporária, etc.",
      icon: Info,
    },
    {
      title: "Logística Internacional",
      description: "Coordenação de transporte marítimo, aéreo e terrestre.",
      icon: Truck,
    },
    {
      title: "Consultoria Aduaneira",
      description: "Esclarecimento de dúvidas e otimização de processos aduaneiros.",
      icon: Ship,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Serviços Aduaneiros</CardTitle>
              <CardDescription>
                Oferecemos soluções completas para suas operações de comércio internacional.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {customsServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-orange-100 text-orange-600">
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
