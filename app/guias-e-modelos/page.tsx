import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText, FolderOpen, BookOpen } from 'lucide-react'

export default function GuiasEModelosPage() {
  const resources = [
    {
      type: "Guia",
      title: "Guia Completo de Fluxo de Caixa",
      description: "Aprenda a gerenciar o dinheiro que entra e sai da sua empresa.",
      icon: BookOpen,
      downloadUrl: "/downloads/guia-fluxo-de-caixa.pdf",
    },
    {
      type: "Modelo",
      title: "Planilha de Orçamento Empresarial",
      description: "Modelo editável para criar e controlar o orçamento da sua empresa.",
      icon: FileText,
      downloadUrl: "/downloads/planilha-orcamento.xlsx",
    },
    {
      type: "Guia",
      title: "Guia de Marketing Digital para Pequenas Empresas",
      description: "Estratégias essenciais para promover seu negócio online.",
      icon: BookOpen,
      downloadUrl: "/downloads/guia-marketing-digital.pdf",
    },
    {
      type: "Modelo",
      title: "Contrato de Prestação de Serviços (Modelo)",
      description: "Modelo jurídico básico para contratos de serviços.",
      icon: FileText,
      downloadUrl: "/downloads/contrato-servicos.docx",
    },
    {
      type: "Guia",
      title: "Guia de Formalização de Negócios em Angola",
      description: "Passo a passo para registrar sua empresa legalmente.",
      icon: BookOpen,
      downloadUrl: "/downloads/guia-formalizacao-angola.pdf",
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Guias e Modelos</CardTitle>
              <CardDescription>
                Acesse uma biblioteca de recursos úteis para o seu negócio, incluindo guias práticos e modelos editáveis.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {resources.map((resource, index) => {
                const Icon = resource.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="grid gap-0.5">
                        <CardTitle className="text-lg">{resource.title}</CardTitle>
                        <CardDescription>{resource.type}</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm text-muted-foreground">
                      {resource.description}
                    </CardContent>
                    <div className="p-4 border-t">
                      <Button asChild className="w-full">
                        <a href={resource.downloadUrl} download>
                          <Download className="h-4 w-4 mr-2" />
                          Baixar
                        </a>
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
