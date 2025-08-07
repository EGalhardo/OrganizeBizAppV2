import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Share2, Users, DollarSign, CheckCircle } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

export default function IndicadosPage() {
  const { toast } = useToast()

  const referralLink = "https://organizebiz.com/referral?code=SEUCODIGOUNICO"
  const referredUsers = [
    { id: "1", name: "João Silva", date: "2023-09-01", status: "Ativo", earnings: 500.00 },
    { id: "2", name: "Maria Souza", date: "2023-09-10", status: "Pendente", earnings: 0.00 },
    { id: "3", name: "Carlos Lima", date: "2023-09-15", status: "Ativo", earnings: 750.00 },
  ]

  const totalEarnings = referredUsers.reduce((sum, user) => sum + user.earnings, 0)
  const activeReferrals = referredUsers.filter(user => user.status === "Ativo").length

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink)
    toast({
      title: "Link Copiado!",
      description: "Seu link de indicação foi copiado para a área de transferência.",
    })
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
              <Card className="sm:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Programa de Indicações</CardTitle>
                  <CardDescription className="max-w-lg text-balance leading-relaxed">
                    Indique amigos e ganhe recompensas! Compartilhe seu link único.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    <Label htmlFor="referral-link">Seu Link de Indicação</Label>
                    <div className="flex space-x-2">
                      <Input id="referral-link" readOnly value={referralLink} className="flex-1" />
                      <Button onClick={handleCopyLink}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Indicações Ativas</CardDescription>
                  <CardTitle className="text-4xl">{activeReferrals}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Usuários que se registraram e estão ativos
                  </div>
                </CardContent>
                <CardFooter>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Ganhos Totais</CardDescription>
                  <CardTitle className="text-4xl">Kz {totalEarnings.toFixed(2)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground">
                    Total acumulado com suas indicações
                  </div>
                </CardContent>
                <CardFooter>
                  <DollarSign className="h-4 w-4 text-green-500" />
                </CardFooter>
              </Card>
            </div>
            <Card>
              <CardHeader className="px-7">
                <CardTitle>Usuários Indicados</CardTitle>
                <CardDescription>
                  Acompanhe o status e os ganhos de cada usuário que você indicou.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead className="hidden sm:table-cell">Data de Indicação</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Ganhos</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {referredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell className="hidden sm:table-cell">{user.date}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={user.status === "Ativo" ? "secondary" : "outline"}>
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">Kz {user.earnings.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:gap-8">
            <Card className="flex flex-col items-center justify-center p-6">
              <CardTitle className="text-lg font-semibold mb-4">Como Funciona</CardTitle>
              <div className="space-y-3 text-sm text-muted-foreground text-center">
                <p className="flex items-center gap-2">
                  <Share2 className="h-4 w-4 shrink-0" />
                  <span>1. Compartilhe seu link único com amigos.</span>
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 shrink-0" />
                  <span>2. Eles se registram e ativam um plano.</span>
                </p>
                <p className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 shrink-0" />
                  <span>3. Você ganha uma comissão por cada indicação ativa!</span>
                </p>
              </div>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Regras do Programa</CardTitle>
                <CardDescription>
                  Informações importantes sobre o programa de indicações.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <ul className="list-disc pl-5 space-y-2">
                  <li>Os ganhos são creditados após a primeira cobrança bem-sucedida do indicado.</li>
                  <li>O valor da comissão pode variar de acordo com o plano do indicado.</li>
                  <li>Ganhos podem ser sacados após atingir um valor mínimo.</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
