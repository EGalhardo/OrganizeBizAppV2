"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  PhoneIcon as Whatsapp,
  Send,
  Search,
  Plus,
  Building2,
  User,
  Edit,
  Trash2,
  Filter,
} from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { supabase } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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

interface Contact {
  id: string
  nome: string
  email?: string
  telefone?: string
  whatsapp?: string
  endereco?: string
  nif?: string
  empresa?: string
  foto?: string
  ativo: boolean
  tipo: "cliente" | "fornecedor"
  created_at: string
  updated_at: string
}

export default function ContactosPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)

  const [contactForm, setContactForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    whatsapp: "",
    endereco: "",
    nif: "",
    empresa: "",
    tipo: "cliente" as "cliente" | "fornecedor",
  })

  useEffect(() => {
    window.scrollTo(0, 0)
    loadContacts()
  }, [])

  const loadContacts = async () => {
    try {
      setIsLoading(true)

      // Load clients
      const { data: clientes, error: clientesError } = await supabase
        .from("clientes")
        .select("*")
        .eq("ativo", true)
        .order("nome")

      // Load suppliers
      const { data: fornecedores, error: fornecedoresError } = await supabase
        .from("fornecedores")
        .select("*")
        .eq("ativo", true)
        .order("nome")

      if (clientesError || fornecedoresError) {
        console.error("Erro ao carregar contactos:", clientesError || fornecedoresError)
        // Use fallback data
        setContacts([
          {
            id: "1",
            nome: "João Silva",
            email: "joao@empresa.com",
            telefone: "+244 923 456 789",
            whatsapp: "+244 923 456 789",
            endereco: "Rua das Flores, 123, Luanda",
            nif: "123456789",
            empresa: "Empresa ABC",
            ativo: true,
            tipo: "cliente",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: "2",
            nome: "Maria Santos",
            email: "maria@fornecedor.com",
            telefone: "+244 987 654 321",
            whatsapp: "+244 987 654 321",
            endereco: "Av. Principal, 456, Luanda",
            nif: "987654321",
            empresa: "Fornecedor XYZ",
            ativo: true,
            tipo: "fornecedor",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
      } else {
        // Transform and combine data
        const clientesTransformed = (clientes || []).map((cliente) => ({
          ...cliente,
          tipo: "cliente" as const,
        }))

        const fornecedoresTransformed = (fornecedores || []).map((fornecedor) => ({
          ...fornecedor,
          tipo: "fornecedor" as const,
        }))

        setContacts([...clientesTransformed, ...fornecedoresTransformed])
      }
    } catch (error) {
      console.error("Erro ao carregar contactos:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar os contactos. Usando dados de exemplo.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddContact = async () => {
    if (!contactForm.nome) {
      toast({
        title: "Erro",
        description: "Por favor, preencha pelo menos o nome.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      const tableName = contactForm.tipo === "cliente" ? "clientes" : "fornecedores"

      const { error } = await supabase.from(tableName).insert([contactForm])

      if (error) {
        console.error("Erro ao adicionar contacto:", error)
        toast({
          title: "Erro",
          description: "Não foi possível adicionar o contacto.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso",
          description: "Contacto adicionado com sucesso!",
        })
        setContactForm({
          nome: "",
          email: "",
          telefone: "",
          whatsapp: "",
          endereco: "",
          nif: "",
          empresa: "",
          tipo: "cliente",
        })
        setIsAddDialogOpen(false)
        loadContacts()
      }
    } catch (error) {
      console.error("Erro ao adicionar contacto:", error)
      toast({
        title: "Erro",
        description: "Erro interno. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditContact = async () => {
    if (!selectedContact || !contactForm.nome) {
      toast({
        title: "Erro",
        description: "Por favor, preencha pelo menos o nome.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      const tableName = selectedContact.tipo === "cliente" ? "clientes" : "fornecedores"

      const { error } = await supabase.from(tableName).update(contactForm).eq("id", selectedContact.id)

      if (error) {
        console.error("Erro ao editar contacto:", error)
        toast({
          title: "Erro",
          description: "Não foi possível editar o contacto.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso",
          description: "Contacto editado com sucesso!",
        })
        setIsEditDialogOpen(false)
        setSelectedContact(null)
        loadContacts()
      }
    } catch (error) {
      console.error("Erro ao editar contacto:", error)
      toast({
        title: "Erro",
        description: "Erro interno. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteContact = async (contact: Contact) => {
    try {
      setIsLoading(true)
      const tableName = contact.tipo === "cliente" ? "clientes" : "fornecedores"

      const { error } = await supabase.from(tableName).update({ ativo: false }).eq("id", contact.id)

      if (error) {
        console.error("Erro ao eliminar contacto:", error)
        toast({
          title: "Erro",
          description: "Não foi possível eliminar o contacto.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso",
          description: "Contacto eliminado com sucesso!",
        })
        loadContacts()
      }
    } catch (error) {
      console.error("Erro ao eliminar contacto:", error)
      toast({
        title: "Erro",
        description: "Erro interno. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const openEditDialog = (contact: Contact) => {
    setSelectedContact(contact)
    setContactForm({
      nome: contact.nome,
      email: contact.email || "",
      telefone: contact.telefone || "",
      whatsapp: contact.whatsapp || "",
      endereco: contact.endereco || "",
      nif: contact.nif || "",
      empresa: contact.empresa || "",
      tipo: contact.tipo,
    })
    setIsEditDialogOpen(true)
  }

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (contact.email && contact.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (contact.empresa && contact.empresa.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesFilter = filterType === "all" || contact.tipo === filterType

    return matchesSearch && matchesFilter
  })

  const clientesCount = contacts.filter((c) => c.tipo === "cliente").length
  const fornecedoresCount = contacts.filter((c) => c.tipo === "fornecedor").length

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Contactos" />
      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar activeTab="" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Agenda de Contactos</h1>
              <p className="text-gray-600">Gerencie seus clientes e fornecedores em um só lugar</p>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Contacto
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Adicionar Novo Contacto</DialogTitle>
                  <DialogDescription>Adicione um novo cliente ou fornecedor à sua agenda.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="tipo">Tipo</Label>
                    <Select
                      value={contactForm.tipo}
                      onValueChange={(value: "cliente" | "fornecedor") =>
                        setContactForm((prev) => ({ ...prev, tipo: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cliente">Cliente</SelectItem>
                        <SelectItem value="fornecedor">Fornecedor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="nome">Nome *</Label>
                      <Input
                        id="nome"
                        placeholder="Nome completo"
                        value={contactForm.nome}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, nome: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="empresa">Empresa</Label>
                      <Input
                        id="empresa"
                        placeholder="Nome da empresa"
                        value={contactForm.empresa}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, empresa: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="email@exemplo.com"
                        value={contactForm.email}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="nif">NIF</Label>
                      <Input
                        id="nif"
                        placeholder="Número de identificação fiscal"
                        value={contactForm.nif}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, nif: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="telefone">Telefone</Label>
                      <Input
                        id="telefone"
                        placeholder="+244 923 456 789"
                        value={contactForm.telefone}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, telefone: e.target.value }))}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="whatsapp">WhatsApp</Label>
                      <Input
                        id="whatsapp"
                        placeholder="+244 923 456 789"
                        value={contactForm.whatsapp}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, whatsapp: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="endereco">Endereço</Label>
                    <Textarea
                      id="endereco"
                      placeholder="Endereço completo"
                      value={contactForm.endereco}
                      onChange={(e) => setContactForm((prev) => ({ ...prev, endereco: e.target.value }))}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddContact} disabled={isLoading}>
                    {isLoading ? "Adicionando..." : "Adicionar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Pesquisar contactos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos ({contacts.length})</SelectItem>
                <SelectItem value="cliente">Clientes ({clientesCount})</SelectItem>
                <SelectItem value="fornecedor">Fornecedores ({fornecedoresCount})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Contacts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {isLoading ? (
              <div className="col-span-full text-center text-gray-500 py-8">Carregando contactos...</div>
            ) : filteredContacts.length > 0 ? (
              filteredContacts.map((contact) => (
                <Card key={contact.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            contact.tipo === "cliente" ? "bg-blue-100" : "bg-green-100"
                          }`}
                        >
                          {contact.tipo === "cliente" ? (
                            <User
                              className={`h-5 w-5 ${contact.tipo === "cliente" ? "text-blue-600" : "text-green-600"}`}
                            />
                          ) : (
                            <Building2
                              className={`h-5 w-5 ${contact.tipo === "cliente" ? "text-blue-600" : "text-green-600"}`}
                            />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{contact.nome}</CardTitle>
                          {contact.empresa && <p className="text-sm text-gray-600">{contact.empresa}</p>}
                        </div>
                      </div>
                      <Badge variant={contact.tipo === "cliente" ? "default" : "secondary"}>
                        {contact.tipo === "cliente" ? "Cliente" : "Fornecedor"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {contact.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="truncate">{contact.email}</span>
                      </div>
                    )}
                    {contact.telefone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{contact.telefone}</span>
                      </div>
                    )}
                    {contact.whatsapp && (
                      <div className="flex items-center gap-2 text-sm">
                        <Whatsapp className="h-4 w-4 text-gray-400" />
                        <span>{contact.whatsapp}</span>
                      </div>
                    )}
                    {contact.endereco && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="truncate">{contact.endereco}</span>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(contact)} className="flex-1">
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 bg-transparent"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Eliminar Contacto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza de que deseja eliminar {contact.nome}? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteContact(contact)}>Eliminar</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500 py-8">
                {searchTerm || filterType !== "all"
                  ? "Nenhum contacto encontrado com os filtros aplicados."
                  : "Nenhum contacto adicionado ainda. Clique em 'Novo Contacto' para começar."}
              </div>
            )}
          </div>

          {/* Company Contact Info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Escritório Principal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Endereço</p>
                    <p className="text-gray-600">R. Cmte. Stona 84, Luanda, Angola</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Telefone</p>
                    <p className="text-gray-600">+244 923 456 789</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Whatsapp className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">WhatsApp</p>
                    <p className="text-gray-600">+244 923 456 789</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-gray-600">support@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Horário de Funcionamento</p>
                    <p className="text-gray-600">Segunda - Sexta: 8:00 - 17:00</p>
                    <p className="text-gray-600">Sábado: 9:00 - 13:00</p>
                  </div>
                </div>
                <Button className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Enviar Email
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-blue-600 text-white">
              <CardHeader>
                <CardTitle>Mais Informações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Simplifique a gestão do seu negócio com o OrganizeBiz. Controle vendas, despesas, transferências,
                  tarefas e relatórios em um só lugar — tudo com praticidade e eficiência.
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Suporte técnico dedicado com ajuda especializada sempre que precisar.</li>
                  <li>Atendimento personalizado adaptado à realidade e ritmo da sua empresa.</li>
                  <li>Respostas rápidas e eficazes com foco na solução para que você não perca tempo.</li>
                </ul>
                <Button variant="secondary" className="w-full text-blue-600">
                  Saiba Mais
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Map Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Localização</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full h-96 rounded-lg overflow-hidden">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.6040000000004!2d13.2345678!3d-8.8392222!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f2b2b2b2b2b2%3A0x1a51f2b2b2b2b2b2!2sR.%20Cmte.%20Stona%2084%2C%20Luanda%2C%20Angola!5e0!3m2!1sen!2sao!4v1700000000000!5m2!1sen!2sao"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Google Maps Location"
                ></iframe>
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <div className="bg-purple-600 text-white p-8 rounded-lg text-center">
            <h2 className="text-2xl font-bold mb-4">Precisa de Ajuda Imediata?</h2>
            <p className="mb-6">
              Nossa equipe está pronta para ajudar você. Entre em contato conosco através do email ou telefone para
              suporte imediato.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button variant="secondary" className="text-purple-600">
                <Mail className="h-4 w-4 mr-2" />
                support@gmail.com
              </Button>
              <Button variant="secondary" className="text-purple-600">
                <Phone className="h-4 w-4 mr-2" />
                +244 923 456 789
              </Button>
            </div>
          </div>
        </main>
      </div>

      {/* Edit Contact Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Editar Contacto</DialogTitle>
            <DialogDescription>Edite as informações do contacto selecionado.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-tipo">Tipo</Label>
              <Select
                value={contactForm.tipo}
                onValueChange={(value: "cliente" | "fornecedor") =>
                  setContactForm((prev) => ({ ...prev, tipo: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cliente">Cliente</SelectItem>
                  <SelectItem value="fornecedor">Fornecedor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-nome">Nome *</Label>
                <Input
                  id="edit-nome"
                  placeholder="Nome completo"
                  value={contactForm.nome}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, nome: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-empresa">Empresa</Label>
                <Input
                  id="edit-empresa"
                  placeholder="Nome da empresa"
                  value={contactForm.empresa}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, empresa: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={contactForm.email}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-nif">NIF</Label>
                <Input
                  id="edit-nif"
                  placeholder="Número de identificação fiscal"
                  value={contactForm.nif}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, nif: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-telefone">Telefone</Label>
                <Input
                  id="edit-telefone"
                  placeholder="+244 923 456 789"
                  value={contactForm.telefone}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, telefone: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-whatsapp">WhatsApp</Label>
                <Input
                  id="edit-whatsapp"
                  placeholder="+244 923 456 789"
                  value={contactForm.whatsapp}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, whatsapp: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-endereco">Endereço</Label>
              <Textarea
                id="edit-endereco"
                placeholder="Endereço completo"
                value={contactForm.endereco}
                onChange={(e) => setContactForm((prev) => ({ ...prev, endereco: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditContact} disabled={isLoading}>
              {isLoading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
