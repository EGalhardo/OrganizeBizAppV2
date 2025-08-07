import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, Copy } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"

export default function LinkDiretosPage() {
  const { toast } = useToast()

  const links = [
    {
      name: "Portal do Contribuinte (AGT)",
      description: "Acesse serviços e informações fiscais diretamente.",
      url: "https://portaldocontribuinte.minfin.gov.ao/",
    },
    {
      name: "INAPEM - Serviços Online",
      description: "Serviços para micro, pequenas e médias empresas.",
      url: "https://www.inapem.gov.ao/servicos-online/",
    },
    {
      name: "Guia de Impostos (MINFIN)",
      description: "Documentação oficial sobre impostos em Angola.",
      url: "https://www.minfin.gov.ao/portal/5/18/guia-de-impostos",
    },
    {
      name: "Regulamento do IVA",
      description: "Consulte o regulamento completo do Imposto sobre o Valor Acrescentado.",
      url: "https://www.agt.minfin.gov.ao/PortalAGT/#!/legislacao/impostos-indiretos/iva",
    },
    {
      name: "Legislação Tributária (AGT)",
      description: "Acesso à legislação fiscal atualizada.",
      url: "https://www.agt.minfin.gov.ao/PortalAGT/#!/legislacao",
    },
  ]

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url)
    toast({
      title: "Link Copiado!",
      description: "O link foi copiado para a sua área de transferência.",
    })
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Links Diretos para Instituições e Legislação</CardTitle>
              <CardDescription>
                Acesse rapidamente portais governamentais e documentos importantes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {links.map((link, index) => (
                <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 last:border-b-0 last:pb-0">
                  <div className="grid gap-1">
                    <h3 className="font-semibold text-lg">{link.name}</h3>
                    <p className="text-sm text-muted-foreground">{link.description}</p>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm flex items-center gap-1">
                      {link.url} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="flex gap-2 mt-3 sm:mt-0">
                    <Button variant="outline" size="sm" onClick={() => handleCopyLink(link.url)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar
                    </Button>
                    <Button asChild>
                      <a href={link.url} target="_blank" rel="noopener noreferrer">
                        Abrir <ExternalLink className="h-4 w-4 ml-2" />
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
