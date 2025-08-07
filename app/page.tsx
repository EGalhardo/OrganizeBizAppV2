import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight } from 'lucide-react'
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-2 xl:grid-cols-2">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <Card className="sm:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle>Bem-vindo ao OrganizeBiz!</CardTitle>
                <CardDescription className="max-w-lg text-balance leading-relaxed">
                  Sua plataforma completa para gerenciar seu negócio de forma eficiente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/onboarding">
                  <Button>
                    Começar <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Gestão Financeira</CardDescription>
                  <CardTitle className="text-2xl">Controle seu Caixa</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Acompanhe entradas, saídas e o saldo do seu caixa em tempo real.
                  </p>
                </CardContent>
                <CardFooter>
                  <Link href="/caixa">
                    <Button variant="link" className="px-0">
                      Ir para Caixa <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Gestão de Produtos</CardDescription>
                  <CardTitle className="text-2xl">Gerencie seu Estoque</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Mantenha seu estoque organizado, controle entradas e saídas de produtos.
                  </p>
                </CardContent>
                <CardFooter>
                  <Link href="/estoque">
                    <Button variant="link" className="px-0">
                      Ir para Estoque <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Relacionamento</CardDescription>
                  <CardTitle className="text-2xl">Administre Clientes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Cadastre clientes, registre interações e acompanhe o histórico.
                  </p>
                </CardContent>
                <CardFooter>
                  <Link href="/clientes">
                    <Button variant="link" className="px-0">
                      Ir para Clientes <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Parcerias</CardDescription>
                  <CardTitle className="text-2xl">Controle Fornecedores</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Gerencie seus fornecedores, pagamentos e contratos.
                  </p>
                </CardContent>
                <CardFooter>
                  <Link href="/fornecedores">
                    <Button variant="link" className="px-0">
                      Ir para Fornecedores <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
