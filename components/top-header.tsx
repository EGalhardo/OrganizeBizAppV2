"use client"

import { useState } from "react"
import {
  Menu,
  User,
  LogOut,
  UserCircle,
  CreditCard,
  Crown,
  Users,
  FileText,
  Calendar,
  CheckSquare,
  Bell,
  Bot,
  HelpCircle,
  FileCheck,
  Building,
  Mail,
  MessageCircle,
  Globe,
  Settings,
  Mic,
  ArrowLeft,
} from "lucide-react"
import type React from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { cn } from "@/lib/utils" // Import cn for conditional class names
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar } from "./sidebar"
import { useIsMobile } from "@/hooks/use-mobile"
import { useRouter } from "next/navigation" // Import useRouter

interface TopHeaderProps {
  title?: string
  leftContent?: React.ReactNode
  onLeftContentClick?: () => void
  showBackButton?: boolean // New prop to control back button visibility
}

export function TopHeader({ title, leftContent, onLeftContentClick, showBackButton = false }: TopHeaderProps) {
  const [isVoiceCommandActive, setIsVoiceCommandActive] = useState(false) // Novo estado para o comando de voz
  const { toast } = useToast()
  const isMobile = useIsMobile()
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const router = useRouter()

  const handleMenuItemClick = (itemName: string) => {
    toast({
      title: "Navegando...",
      description: `Abrindo ${itemName}`,
    })
  }

  const handleVoiceCommandClick = () => {
    setIsVoiceCommandActive((prev) => !prev) // Alterna o estado
    if (!isVoiceCommandActive) {
      toast({
        title: "Comando de Voz IA",
        description: "Ativando o assistente de voz...",
      })
      // Lógica para ativar o comando de voz IA
    } else {
      toast({
        title: "Comando de Voz IA",
        description: "Desativando o assistente de voz...",
      })
      // Lógica para desativar o comando de voz IA
    }
  }

  return (
    <TooltipProvider>
      <>
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200/60 dark:border-gray-700 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-50 shadow-sm backdrop-blur-md">
          {/* Left side */}
          <div className="flex items-center">
            {isMobile ? (
              showBackButton ? (
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                  <ArrowLeft className="h-6 w-6" />
                  <span className="sr-only">Voltar</span>
                </Button>
              ) : (
                <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="lg:hidden">
                      <Menu className="h-6 w-6" />
                      <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0">
                    <Sidebar />
                  </SheetContent>
                </Sheet>
              )
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 hover:scale-110 transition-all duration-200 rounded-xl shadow-sm"
                        >
                          <Menu className="h-5 w-5" />
                          <span className="sr-only">Abrir menu</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Menu principal - Acesse todas as funcionalidades</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="w-80 max-h-[80vh] overflow-y-auto shadow-xl border-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-xl"
                >
                  <div className="px-4 py-3 border-b bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900">
                    <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400">Menu Lateral</h3>
                  </div>

                  {/* Conta & Perfil Section */}
                  <DropdownMenuLabel className="text-gray-700 dark:text-gray-300 font-semibold px-4 py-3 text-base">
                    Conta & Perfil
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700" />
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/informacoes-pessoais"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Informações Pessoais")}
                    >
                      <UserCircle className="h-4 w-4" />
                      <span>Informações Pessoais</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/plano-atual"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Plano Atual")}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Plano Atual</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/assinatura"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Assinatura")}
                    >
                      <Crown className="h-4 w-4" />
                      <span>Assinatura</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/afiliados"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Afiliados")}
                    >
                      <Users className="h-4 w-4" />
                      <span>Afiliado</span>
                    </Link>
                  </DropdownMenuItem>

                  {/* Meu Negócio Section */}
                  <DropdownMenuLabel className="text-gray-700 dark:text-gray-300 font-semibold px-4 py-3 mt-4 text-base">
                    Meu Negócio
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700" />
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/orcamento"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Orçamentos")}
                    >
                      <FileText className="h-4 w-4" />
                      <span>Orçamentos</span>
                    </Link>
                  </DropdownMenuItem>

                  {/* Gestão de Equipe Section */}
                  <DropdownMenuLabel className="text-gray-700 dark:text-gray-300 font-semibold px-4 py-3 mt-4 text-base">
                    Gestão de Equipe
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700" />
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/trabalhadores"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Trabalhadores")}
                    >
                      <Users className="h-4 w-4" />
                      <span>Trabalhadores</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/agendar-tarefas"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Agendar Tarefas")}
                    >
                      <Calendar className="h-4 w-4" />
                      <span>Agendar Tarefas</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/tarefas-agendadas"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Tarefas Agendadas")}
                    >
                      <CheckSquare className="h-4 w-4" />
                      <span>Tarefas Agendadas</span>
                    </Link>
                  </DropdownMenuItem>
                  {/* "Permissões de Usuários" item removed */}

                  {/* Configurações Section */}
                  <DropdownMenuLabel className="text-gray-700 dark:text-gray-300 font-semibold px-4 py-3 mt-4 text-base">
                    Configurações
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700" />
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/notificacoes"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Notificações")}
                    >
                      <Bell className="h-4 w-4" />
                      <span>Notificações</span>
                    </Link>
                  </DropdownMenuItem>
                  {/* "Alertas e Lembretes" item removed */}

                  {/* Ajuda & Suporte Section */}
                  <DropdownMenuLabel className="text-gray-700 dark:text-gray-300 font-semibold px-4 py-3 mt-4 text-base">
                    Ajuda & Suporte
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700" />
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/assistencia-ia"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Assistência com IA")}
                    >
                      <Bot className="h-4 w-4" />
                      <span>Assistência com IA</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/perguntas-frequentes"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Perguntas Frequentes")}
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Perguntas Frequentes</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/termos-e-politicas"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Termos e Políticas")}
                    >
                      <FileCheck className="h-4 w-4" />
                      <span>Termos e Políticas</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/agt"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Dados Fiscais (AGT)")}
                    >
                      <Building className="h-4 w-4" />
                      <span>Dados Fiscais (AGT)</span>
                    </Link>
                  </DropdownMenuItem>

                  {/* Contactos Section */}
                  <DropdownMenuLabel className="text-gray-700 dark:text-gray-300 font-semibold px-4 py-3 mt-4 text-base">
                    Contactos
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700" />
                  <DropdownMenuItem
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    asChild
                  >
                    <Link
                      href="/email"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Contactos")}
                    >
                      <Mail className="h-4 w-4" />
                      <span>Contactos</span>
                    </Link>
                  </DropdownMenuItem>
                  <div className="px-4 py-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg mx-2 mt-2">
                    <div className="space-y-3">
                      {/* Outros contactos */}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-3">
                          <MessageCircle className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-700 dark:text-gray-300">WhatsApp:</span>
                            <span className="text-blue-600 dark:text-blue-400 hover:text-blue-700 cursor-pointer">
                              +244 951 006 421
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Globe className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-700 dark:text-gray-300">Website:</span>
                            <span className="text-gray-600 dark:text-gray-400">Acessível via Web e Mobile</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Seção de Logout */}
                  <DropdownMenuSeparator className="bg-gray-100 dark:bg-gray-700 mt-4" />
                  <DropdownMenuItem className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-700 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2 mt-2">
                    <LogOut className="mr-3 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Center - Dynamic Title or OrganizeBiz Logo */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center">
            <div className="flex items-center justify-center hover:scale-105 transition-transform duration-300 cursor-pointer px-4 py-2 rounded-xl hover:bg-white/50 dark:hover:bg-gray-800/50 backdrop-blur-sm">
              {title ? (
                <h1 className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">{title}</h1>
              ) : (
                <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">OrganizeBiz</h1>
              )}
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center gap-2">
            {/* Ícone de Comando de Voz IA com animação condicional */}
            <div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleVoiceCommandClick}
                    className={cn(isVoiceCommandActive && "animate-pulse text-blue-600 dark:text-blue-400")}
                  >
                    <Mic className="h-6 w-6" /> {/* Changed from BarChart2 to Mic */}
                    <span className="sr-only">Comando de Voz IA</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isVoiceCommandActive ? "Desativar Comando de Voz IA" : "Ativar Comando de Voz IA"}</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/configuracao">
                    <Settings className="h-5 w-5" />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Configurações</p>
              </TooltipContent>
            </Tooltip>

            {/* User Info */}
            <div className="flex items-center gap-3 max-w-[200px] hover:bg-gray-50/80 dark:hover:bg-gray-800/80 hover:scale-105 rounded-xl p-2 transition-all duration-200 cursor-pointer shadow-sm">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </header>
      </>
    </TooltipProvider>
  )
}
