"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Calendar, Edit, Trash2, Truck, Mail, Phone } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface Fornecedor {
  id: string
  nome: string
  contacto: string
  email: string
  nif?: string
  foto_url?: string
  created_at: string
  user_id: string
}

interface ViewFornecedoresDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ViewFornecedoresDialog({ open, onOpenChange }: ViewFornecedoresDialogProps) {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([])
  const [filteredFornecedores, setFilteredFornecedores] = useState<Fornecedor[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [timeFilter, setTimeFilter] = useState("todos")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const { toast } = useToast()

  const fetchFornecedores = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast({
          title: "Erro de autenticação",
          description: "Usuário não encontrado",
          variant: "destructive",
        })
        return
      }

      const { data, error } = await supabase
        .from("fornecedores")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setFornecedores(data || [])
    } catch (error) {
      console.error("Erro ao buscar fornecedores:", error)
      toast({
        title: "Erro ao carregar fornecedores",
        description: "Não foi possível carregar os fornecedores",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("fornecedores").delete().eq("id", id)

      if (error) throw error

      setFornecedores(fornecedores.filter((fornecedor) => fornecedor.id !== id))
      toast({
        title: "Fornecedor excluído",
        description: "Fornecedor foi excluído com sucesso",
        variant: "success",
      })
    } catch (error) {
      console.error("Erro ao excluir fornecedor:", error)
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o fornecedor",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    if (open) {
      fetchFornecedores()
    }
  }, [open])

  useEffect(() => {
    let filtered = fornecedores

    if (searchTerm) {
      filtered = filtered.filter(
        (fornecedor) =>
          fornecedor.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fornecedor.email.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (timeFilter !== "todos") {
      const now = new Date()
      let startTime: Date

      switch (timeFilter) {
        case "7dias":
          startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case "30dias":
          startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          break
        case "mes":
          startTime = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        default:
          startTime = new Date(0)
      }

      filtered = filtered.filter((fornecedor) => new Date(fornecedor.created_at) >= startTime)
    }

    if (startDate) {
      filtered = filtered.filter((fornecedor) => new Date(fornecedor.created_at) >= new Date(startDate))
    }
    if (endDate) {
      filtered = filtered.filter((fornecedor) => new Date(fornecedor.created_at) <= new Date(endDate + "T23:59:59"))
    }

    setFilteredFornecedores(filtered)
  }, [fornecedores, searchTerm, timeFilter, startDate, endDate])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Visualizar Fornecedores ({filteredFornecedores.length} fornecedores)
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Filtros */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={timeFilter} onValueChange={setTimeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtro temporal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="7dias">Últimos 7 dias</SelectItem>
                <SelectItem value="30dias">Últimos 30 dias</SelectItem>
                <SelectItem value="mes">Este mês</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="date"
                placeholder="Data inicial"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="date"
                placeholder="Data final"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Lista de fornecedores */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
              </div>
            ) : filteredFornecedores.length === 0 ? (
              <div className="text-center py-12">
                <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum fornecedor encontrado</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFornecedores.map((fornecedor) => (
                  <Card key={fornecedor.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm mb-2">{fornecedor.nome}</h3>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                              <Mail className="w-3 h-3" />
                              <span>{fornecedor.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                              <Phone className="w-3 h-3" />
                              <span>{fornecedor.contacto}</span>
                            </div>
                            {fornecedor.nif && <p className="text-xs text-gray-500">NIF: {fornecedor.nif}</p>}
                          </div>
                        </div>
                        {fornecedor.foto_url && (
                          <img
                            src={fornecedor.foto_url || "/placeholder.svg"}
                            alt={fornecedor.nome}
                            className="w-12 h-12 object-cover rounded-full"
                          />
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">
                          {new Date(fornecedor.created_at).toLocaleDateString()}
                        </Badge>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 bg-transparent"
                            onClick={() => {
                              toast({
                                title: "Em desenvolvimento",
                                description: "Funcionalidade de edição em breve",
                              })
                            }}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 bg-transparent"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir "{fornecedor.nome}"? Esta ação não pode ser desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(fornecedor.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
