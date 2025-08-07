import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, FileText, DollarSign, Receipt, Info } from 'lucide-react'

export default function ContribuinteColectivoPage() {
  const collectiveServices = [
    {
      title: "Registo e Constituição de Empresas",
      description: "Suporte completo no processo de formalização e registo da sua empresa.",
      icon: Building2,
    },
    {
      title: "Declarações Fiscais Empresariais",
      description: "Auxílio no preenchimento e envio de declarações de Imposto Industrial, IVA, etc.",
      icon: FileText,
    },
    {
      title: "Planeamento e Otimização Fiscal",
      description: "Estratégias para otimizar a carga tributária da sua empresa dentro da legalidade.",
      icon: DollarSign,
    },
    {
      title: "Certidões para Empresas",
      description: "Emissão de certidões de regularidade fiscal e outras para pessoas coletivas.",
      icon: Receipt,
    },
    {
      title: "Consultoria Fiscal Empresarial",
      description: "Aconselhamento especializado para questões tributárias complexas de empresas.",
      icon: Info,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Contribuinte Colectivo</CardTitle>
              <CardDescription>
                Serviços e informações fiscais para pessoas coletivas (empresas e outras organizações).
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {collectiveServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-purple-100 text-purple-600">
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
