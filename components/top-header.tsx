"use client"

import Link from "next/link"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Home, DollarSign, Package, Users, FileText, Menu, Bell, LineChart, Settings, LogOut } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { EnhancedSearch } from "@/components/enhanced-search"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LogoutDialog } from "@/components/dialogs/logout-dialog"
import { useState } from "react"
import { useIsMobile } from "@/hooks/use-mobile"

interface TopHeaderProps {
  title: string
}

export function TopHeader({ title }: TopHeaderProps) {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const isMobile = useIsMobile()

  const handleOpenLogoutDialog = () => setIsLogoutDialogOpen(true)
  const handleCloseLogoutDialog = () => setIsLogoutDialogOpen(false)

  const navItems = [
    { href: "/inicio", icon: Home, label: "Início" },
    { href: "/caixa", icon: DollarSign, label: "Caixa" },
    { href: "/estoque", icon: Package, label: "Estoque" },
    { href: "/clientes", icon: Users, label: "Clientes" },
    { href: "/orcamento", icon: FileText, label: "Orçamento" },
    { href: "/analise", icon: LineChart, label: "Análise" },
    { href: "/configuracao", icon: Settings, label: "Configurações" },
  ]

  // Dummy search function for EnhancedSearch
  const dummySearch = async (query: string) => {
    console.log("Searching for:", query)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    const allResults = [
      { id: "1", title: "Gestão de Caixa", description: "Página de controle de caixa", url: "/caixa", category: "Financeiro" },
      { id: "2", title: "Adicionar Produto", description: "Adicionar novo item ao estoque", url: "/estoque", category: "Estoque" },
      { id: "3", title: "Lista de Clientes", description: "Ver todos os clientes cadastrados", url: "/clientes", category: "Clientes" },
      { id: "4", title: "Criar Orçamento", description: "Gerar um novo orçamento para cliente", url: "/orcamento", category: "Vendas" },
      { id: "5", title: "Configurações de Notificação", description: "Ajustar preferências de notificação", url: "/configuracao", category: "Configurações" },
    ]
    return allResults.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
    )
  }

  return (
    <TooltipProvider>
      <div className="flex flex-col w-full"> {/* Wrapper div */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b bg-white px-4 dark:bg-gray-900 md:px-6">
          {isMobile ? (
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 md:hidden"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col">
                <nav className="grid gap-2 text-lg font-medium">
                  <Link
                    href="#"
                    className="flex items-center gap-2 text-lg font-semibold"
                  >
                    <Package className="h-6 w-6" />
                    <span className="sr-only">{title}</span>
                  </Link>
                  {navItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
                      >
                        <Icon className="h-5 w-5" />
                        {item.label}
                      </Link>
                    )
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          ) : (
            <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
              <Link
                href="#"
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <Package className="h-6 w-6" />
                <span className="sr-only">{title}</span>
              </Link>
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Icon className="h-5 w-5" />
                        {item.label}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{item.label}</p>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </nav>
          )}
          <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <div className="ml-auto flex-1 sm:flex-initial">
              <EnhancedSearch onSearch={dummySearch} />
            </div>
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src="/placeholder-user.jpg" alt="User Avatar" />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Configurações</DropdownMenuItem>
                <DropdownMenuItem>Suporte</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleOpenLogoutDialog
