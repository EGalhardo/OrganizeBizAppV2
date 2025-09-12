"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Eye,
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  DollarSign,
  MapPin,
  Briefcase,
  UserCheck,
  UserX,
  AlertTriangle,
  UserMinus,
  Clock,
} from "lucide-react"
import type { Trabalhador } from "@/lib/types"

interface TrabalhadorViewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trabalhador: Trabalhador
}

export function TrabalhadorViewDialog({ open, onOpenChange, trabalhador }: TrabalhadorViewDialogProps) {
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ativo: {
        label: "Ativo",
        className: "bg-green-100 text-green-800",
        icon: UserCheck,
      },
      inativo: {
        label: "Inativo",
        className: "bg-gray-100 text-gray-800",
        icon: UserX,
      },
      suspenso: {
        label: "Suspenso",
        className: "bg-yellow-100 text-yellow-800",
        icon: AlertTriangle,
      },
      demitido: {
        label: "Demitido",
        className: "bg-red-100 text-red-800",
        icon: UserMinus,
      },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inativo
    const Icon = config.icon

    return (
      <Badge className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    )
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl max-h-[90vh]">
        <div className="flex flex-col max-h-[90vh]">
          <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Eye className="w-7 h-7 text-purple-700" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">Detalhes do Trabalhador</h2>
                  <p className="text-white/90 text-sm">Informações completas do membro da equipe</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto bg-white p-6">
            <div className="space-y-6">
              {/* Nome e Status */}
              <div className="text-center pb-4 border-b border-gray-100">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{trabalhador.nome}</h3>
                <div className="flex items-center justify-center gap-3">
                  {getStatusBadge(trabalhador.status)}
                  {trabalhador.funcao && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      <Briefcase className="w-3 h-3 mr-1" />
                      {trabalhador.funcao.nome}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Informações Pessoais */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Informações Pessoais
                </h4>

                <div className="grid grid-cols-1 gap-4 pl-6">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{trabalhador.email}</p>
                    </div>
                  </div>

                  {trabalhador.telefone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Telefone</p>
                        <p className="font-medium">{trabalhador.telefone}</p>
                      </div>
                    </div>
                  )}

                  {trabalhador.documento && (
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Documento</p>
                        <p className="font-medium">{trabalhador.documento}</p>
                      </div>
                    </div>
                  )}

                  {trabalhador.endereco && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Endereço</p>
                        <p className="font-medium">{trabalhador.endereco}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Informações Profissionais */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Informações Profissionais
                </h4>

                <div className="grid grid-cols-1 gap-4 pl-6">
                  {trabalhador.data_admissao && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Data de Admissão</p>
                        <p className="font-medium">{formatDate(trabalhador.data_admissao)}</p>
                      </div>
                    </div>
                  )}

                  {trabalhador.data_demissao && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-red-500" />
                      <div>
                        <p className="text-sm text-gray-500">Data de Demissão</p>
                        <p className="font-medium text-red-600">{formatDate(trabalhador.data_demissao)}</p>
                      </div>
                    </div>
                  )}

                  {trabalhador.salario && (
                    <div className="flex items-center gap-3">
                      <DollarSign className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Salário</p>
                        <p className="font-medium text-green-600">{formatCurrency(trabalhador.salario)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Observações */}
              {trabalhador.observacoes && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Observações</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{trabalhador.observacoes}</p>
                  </div>
                </div>
              )}

              {/* Informações do Sistema */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Informações do Sistema
                </h4>

                <div className="grid grid-cols-1 gap-4 pl-6">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Criado em</p>
                      <p className="font-medium">{formatDate(trabalhador.created_at)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Última atualização</p>
                      <p className="font-medium">{formatDate(trabalhador.updated_at)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50/50 border-t border-gray-100">
            <Button
              onClick={() => onOpenChange(false)}
              className="w-full h-12 bg-gradient-to-r from-purple-600 to-purple-800 hover:opacity-90 text-white rounded-xl font-semibold shadow-lg transition-all duration-200"
            >
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
