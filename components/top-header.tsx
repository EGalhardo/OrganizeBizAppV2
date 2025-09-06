"use client"

import { useState } from "react"
import {
  Menu,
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
  MessageCircle,
  Globe,
  Mic,
  ArrowLeft,
  MessageSquare,
  Wallet,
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
import { useIsMobile } from "@/hooks/use-mobile"
import { useRouter, usePathname } from "next/navigation" // Import useRouter and usePathname
import { LogoutDialog } from "./dialogs/logout-dialog" // Import the new LogoutDialog
import Image from "next/image" // Import the Image component
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar" // Added Avatar imports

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
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false) // Novo estado para controlar o LogoutDialog
  const router = useRouter()
  const pathname = usePathname() // Get the current pathname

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

  // Função para lidar com o clique no botão de logout no menu mobile
  const handleMobileLogoutClick = () => {
    setIsSheetOpen(false) // Fecha o menu lateral primeiro
    setIsLogoutDialogOpen(true) // Em seguida, abre o diálogo de logout
  }

  return (
    <TooltipProvider>
      <>
        <header className="bg-white border-b border-gray-200/60 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-50 shadow-sm backdrop-blur-md">
          {/* Left side */}
          <div className="flex items-center">
            {showBackButton ? ( // Se showBackButton for true, renderiza APENAS o botão de voltar
              <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="h-6 w-6" />
                <span className="sr-only">Voltar</span>
              </Button>
            ) : isMobile ? (
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="h-6 w-6" /> {/* Sempre ícone de Menu para o toggle do menu */}
                    <span className="sr-only">Toggle navigation menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0">
                  <div className="w-full max-h-screen overflow-y-auto shadow-xl border-0 bg-white/95 backdrop-blur-sm rounded-xl">
                    <div className="px-4 py-3 border-b bg-gradient-to-r from-blue-50 to-white">
                      <h3 className="text-lg font-bold text-blue-600">Menu Lateral</h3>
                    </div>
                    <div className="text-gray-700 font-semibold px-4 py-3 text-base">Conta & Perfil</div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/informacoes-pessoais"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/informacoes-pessoais" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Informações Pessoais")
                        setIsSheetOpen(false)
                      }}
                    >
                      <UserCircle className="h-4 w-4" />
                      <span>Informações Pessoais</span>
                    </Link>
                    <Link
                      href="/carteira"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/carteira" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Carteira")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Wallet className="h-4 w-4" />
                      <span>Carteira</span>
                    </Link>
                    <Link
                      href="/plano-atual"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/plano-atual" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Plano Atual")
                        setIsSheetOpen(false)
                      }}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Plano Atual</span>
                    </Link>
                    <Link
                      href="/assinatura"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/assinatura" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Assinatura")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Crown className="h-4 w-4" />
                      <span>Assinatura</span>
                    </Link>
                    <Link
                      href="/afiliados"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/afiliados" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Afiliados")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Users className="h-4 w-4" />
                      <span>Afiliado</span>
                    </Link>

                    <div className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">Meu Negócio</div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/orcamento"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/orcamento" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Orçamentos")
                        setIsSheetOpen(false)
                      }}
                    >
                      <FileText className="h-4 w-4" />
                      <span>Orçamentos</span>
                    </Link>

                    <div className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">Gestão de Equipe</div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/trabalhadores"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/trabalhadores" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Trabalhadores")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Users className="h-4 w-4" />
                      <span>Trabalhadores</span>
                    </Link>
                    <Link
                      href="/agendar-tarefas"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/agendar-tarefas" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Agendar Tarefas")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Calendar className="h-4 w-4" />
                      <span>Agendar Tarefas</span>
                    </Link>
                    <Link
                      href="/tarefas-agendadas"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/tarefas-agendadas" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Tarefas Agendadas")
                        setIsSheetOpen(false)
                      }}
                    >
                      <CheckSquare className="h-4 w-4" />
                      <span>Tarefas Agendadas</span>
                    </Link>

                    <div className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">Notificações</div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/configuracao"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/configuracao" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Configuração")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Bell className="h-4 w-4" />
                      <span>Configuração</span>
                    </Link>
                    <Link
                      href="/mensagens"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/mensagens" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Mensagens")
                        setIsSheetOpen(false)
                      }}
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Mensagens</span>
                    </Link>

                    <div className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">Ajuda & Suporte</div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/assistencia-ia"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/assistencia-ia" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Assistência com IA")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Bot className="h-4 w-4" />
                      <span>Assistência com IA</span>
                    </Link>
                    <Link
                      href="/perguntas-frequentes"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/perguntas-frequentes" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Perguntas Frequentes")
                        setIsSheetOpen(false)
                      }}
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Perguntas Frequentes</span>
                    </Link>
                    <Link
                      href="/termos-e-politicas"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/termos-e-politicas" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Termos e Políticas")
                        setIsSheetOpen(false)
                      }}
                    >
                      <FileCheck className="h-4 w-4" />
                      <span>Termos e Políticas</span>
                    </Link>

                    <div className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                      Instituições Governamentais
                    </div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/agt"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/agt" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("AGT")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Building className="h-4 w-4" />
                      <span>AGT</span>
                    </Link>
                    <Link
                      href="/inapem"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/inapem" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("INAPEM")
                        setIsSheetOpen(false)
                      }}
                    >
                      <Building className="h-4 w-4" />
                      <span>INAPEM</span>
                    </Link>

                    <div className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">Contactos</div>
                    <div className="bg-gray-100 h-[1px] w-full" />
                    <Link
                      href="/contactos"
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg mx-2 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer",
                        pathname === "/contactos" && "text-blue-600 font-bold",
                      )}
                      onClick={() => {
                        handleMenuItemClick("Contactos")
                        setIsSheetOpen(false)
                      }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Contactos</span>
                    </Link>
                    <div className="px-4 py-3 bg-gray-50/50 rounded-lg mx-2 mt-2">
                      <div className="space-y-3">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-3">
                            <MessageCircle className="h-4 w-4 text-gray-600" />
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-700">WhatsApp:</span>
                              <span className="text-blue-600 hover:text-blue-700 cursor-pointer">+244 951 006 421</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Globe className="h-4 w-4 text-gray-600" />
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-700">Website:</span>
                              <span className="text-gray-600">Acessível via Web e Mobile</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-100 h-[1px] w-full mt-4" />
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                      onClick={handleMobileLogoutClick}
                    >
                      <LogOut className="mr-3 h-4 w-4" />
                      <span>Sair</span>
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 hover:bg-blue-50 hover:text-blue-600 hover:scale-110 transition-all duration-200 rounded-xl shadow-sm"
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
                  className="w-80 max-h-[80vh] overflow-y-auto shadow-xl border-0 bg-white/95 backdrop-blur-sm rounded-xl"
                >
                  <div className="px-4 py-3 border-b bg-gradient-to-r from-blue-50 to-white">
                    <h3 className="text-lg font-bold text-blue-600">Menu Lateral</h3>
                  </div>

                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 text-base">
                    Conta & Perfil
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/informacoes-pessoais" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/carteira" && "text-blue-600 font-bold",
                    )}
                    asChild
                  >
                    <Link
                      href="/carteira"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Carteira")}
                    >
                      <Wallet className="h-4 w-4" />
                      <span>Carteira</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/plano-atual" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/assinatura" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/afiliados" && "text-blue-600 font-bold",
                    )}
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
                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                    Meu Negócio
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/orcamento" && "text-blue-600 font-bold",
                    )}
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
                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                    Gestão de Equipe
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/trabalhadores" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/agendar-tarefas" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/tarefas-agendadas" && "text-blue-600 font-bold",
                    )}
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

                  {/* Configurações Section */}
                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                    Notificações
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/configuracao" && "text-blue-600 font-bold",
                    )}
                    asChild
                  >
                    <Link
                      href="/configuracao"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Configuração")}
                    >
                      <Bell className="h-4 w-4" />
                      <span>Configuração</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/mensagens" && "text-blue-600 font-bold",
                    )}
                    asChild
                  >
                    <Link
                      href="/mensagens"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Mensagens")}
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Mensagens</span>
                    </Link>
                  </DropdownMenuItem>

                  {/* Ajuda & Suporte Section */}
                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                    Ajuda & Suporte
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/assistencia-ia" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/perguntas-frequentes" && "text-blue-600 font-bold",
                    )}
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
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/termos-e-politicas" && "text-blue-600 font-bold",
                    )}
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

                  {/* Instituições Governamentais Section - Desktop (Moved Up) */}
                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                    Instituições Governamentais
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/agt" && "text-blue-600 font-bold",
                    )}
                    asChild
                  >
                    <Link href="/agt" className="flex items-center gap-3" onClick={() => handleMenuItemClick("AGT")}>
                      <Building className="h-4 w-4" />
                      <span>AGT</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/inapem" && "text-blue-600 font-bold",
                    )}
                    asChild
                  >
                    <Link
                      href="/inapem"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("INAPEM")}
                    >
                      <Building className="h-4 w-4" />
                      <span>INAPEM</span>
                    </Link>
                  </DropdownMenuItem>

                  {/* Contactos Section - Desktop (Moved Down) */}
                  <DropdownMenuLabel className="text-gray-700 font-semibold px-4 py-3 mt-4 text-base">
                    Contactos
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-100" />
                  <DropdownMenuItem
                    className={cn(
                      "hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2",
                      pathname === "/contactos" && "text-blue-600 font-bold",
                    )}
                    asChild
                  >
                    <Link
                      href="/contactos"
                      className="flex items-center gap-3"
                      onClick={() => handleMenuItemClick("Contactos")}
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Contactos</span>
                    </Link>
                  </DropdownMenuItem>
                  <div className="px-4 py-3 bg-gray-50/50 rounded-lg mx-2 mt-2">
                    <div className="space-y-3">
                      {/* Outros contactos */}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-3">
                          <MessageCircle className="h-4 w-4 text-gray-600" />
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-700">WhatsApp:</span>
                            <span className="text-blue-600 hover:text-blue-700 cursor-pointer">+244 951 006 421</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Globe className="h-4 w-4 text-gray-600" />
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-700">Website:</span>
                            <span className="text-gray-600">Acessível via Web e Mobile</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <DropdownMenuSeparator className="bg-gray-100 mt-4" />
                  <DropdownMenuItem
                    className="text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-200 cursor-pointer px-4 py-3 rounded-lg mx-2"
                    onSelect={(e) => e.preventDefault()}
                    onClick={() => setIsLogoutDialogOpen(true)}
                  >
                    <LogOut className="mr-3 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center">
            <div className="flex items-center justify-center hover:scale-105 transition-transform duration-300 cursor-pointer px-4 py-2 rounded-xl hover:bg-white/50 backdrop-blur-sm">
              {title ? (
                <h1 className="text-xl sm:text-2xl font-bold text-blue-600">{title}</h1>
              ) : (
                <>
                  <Image
                    src="/images/logomarca.jpg"
                    alt="OrganizeBiz Logo"
                    width={48}
                    height={48}
                    className="mr-3 hidden lg:block"
                  />
                  <h1 className="text-xl lg:text-2xl font-bold text-blue-600 tracking-wide">OrganizeBiz</h1>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleVoiceCommandClick}
                    className={cn(isVoiceCommandActive && "animate-pulse text-blue-600")}
                  >
                    <Mic className="h-6 w-6" />
                    <span className="sr-only">Comando de Voz IA</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isVoiceCommandActive ? "Desativar Comando de Voz IA" : "Ativar Comando de Voz IA"}</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <Link
              href="/mensagens"
              className="flex items-center gap-3 max-w-[200px] hover:bg-gray-50/80 hover:scale-105 rounded-xl p-2 transition-all duration-200 cursor-pointer shadow-sm relative"
            >
              <Avatar className="w-9 h-9">
                <AvatarImage src="/images/edlasio-profile.jpg" alt="Edlasio Profile" />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                  ED
                </AvatarFallback>
              </Avatar>
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                5
              </div>
            </Link>
          </div>
        </header>
        <LogoutDialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen} />
      </>
    </TooltipProvider>
  )
}
