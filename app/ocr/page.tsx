"use client"

import { useState, useEffect } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Camera,
  FileText,
  Package,
  Users,
  Building2,
  CreditCard,
  ArrowRightLeft,
  Settings,
  BarChart3,
  Clock,
  CheckCircle,
  Download,
  Upload,
  Zap,
  Eye,
  MapPin,
  AlertCircle,
  Wifi,
  WifiOff,
  History,
  Target,
  ArrowRight,
} from "lucide-react"

export default function OCRPage() {
  const [ocrSettings, setOcrSettings] = useState({
    caixa: { enabled: true, template: "recibo", accuracy: 94, timesSaved: 120 },
    estoque: { enabled: false, template: "nota-fiscal", accuracy: 0, timesSaved: 0 },
    cliente: { enabled: true, template: "fatura", accuracy: 89, timesSaved: 85 },
    fornecedor: { enabled: false, template: "recibo", accuracy: 0, timesSaved: 0 },
    pagamentos: { enabled: true, template: "comprovante", accuracy: 96, timesSaved: 200 },
    transferencias: { enabled: false, template: "comprovante", accuracy: 0, timesSaved: 0 },
  })

  const [selectedModule, setSelectedModule] = useState<string | null>(null)
  const [offlineMode, setOfflineMode] = useState(false)
  const [fieldMappingOpen, setFieldMappingOpen] = useState(false)
  const [currentMappingModule, setCurrentMappingModule] = useState<string>("")
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({})

  const handleToggle = (moduleId: string) => {
    setOcrSettings((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId as keyof typeof prev],
        enabled: !prev[moduleId as keyof typeof prev].enabled,
      },
    }))
  }

  const handleTemplateChange = (moduleId: string, template: string) => {
    setOcrSettings((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId as keyof typeof prev],
        template,
      },
    }))
  }

  const openFieldMapping = (moduleId: string) => {
    setCurrentMappingModule(moduleId)
    setFieldMappingOpen(true)
    const defaultMappings = getDefaultMappings(moduleId)
    setFieldMappings(defaultMappings)
  }

  const getDefaultMappings = (moduleId: string) => {
    const mappings: Record<string, Record<string, string>> = {
      caixa: {
        valor: "total",
        data: "dataHora",
        descricao: "nome",
        tipo_pagamento: "formaPagamento",
      },
      estoque: {
        produto: "nome",
        quantidade: "quantidade",
        preco_unitario: "precoUnitario",
        data: "dataHora",
      },
      cliente: {
        cliente_nome: "entidadeDevedora",
        valor_total: "total",
        data_vencimento: "dataHora",
        descricao: "nome",
      },
      fornecedor: {
        fornecedor_nome: "nome",
        valor_total: "total",
        data_emissao: "dataHora",
        numero_fatura: "categoria",
      },
      pagamentos: {
        beneficiario: "entidadeDevedora",
        valor: "total",
        data_pagamento: "dataHora",
        meio_pagamento: "formaPagamento",
      },
      transferencias: {
        conta_origem: "responsavel",
        conta_destino: "entidadeDevedora",
        valor: "total",
        data_transferencia: "dataHora",
      },
    }
    return mappings[moduleId] || {}
  }

  const handleFieldMappingChange = (ocrField: string, appField: string) => {
    setFieldMappings((prev) => ({
      ...prev,
      [ocrField]: appField,
    }))
  }

  const saveFieldMappings = () => {
    console.log(`Saving field mappings for ${currentMappingModule}:`, fieldMappings)
    setFieldMappingOpen(false)
  }

  const isMobile = useIsMobile()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const modules = [
    {
      id: "caixa",
      title: "Caixa",
      description: "Digitalização de recibos e comprovantes de caixa",
      icon: FileText,
      color: "bg-blue-500",
      activeCount: 24,
      totalProcessed: 156,
      recentDocs: ["Recibo Caixa Angola - Kz1.250,00", "Comprovante Multicaixa - Kz850,00", "Recibo BFA - Kz2.100,00"],
    },
    {
      id: "estoque",
      title: "Estoque",
      description: "Notas de entrada e saída de produtos",
      icon: Package,
      color: "bg-green-500",
      activeCount: 12,
      totalProcessed: 89,
      recentDocs: ["Nota Fiscal #001234", "Guia de Remessa #567", "Fatura Fornecedor ABC"],
    },
    {
      id: "cliente",
      title: "Cliente",
      description: "Faturas e documentos de clientes",
      icon: Users,
      color: "bg-purple-500",
      activeCount: 18,
      totalProcessed: 203,
      recentDocs: ["Fatura João Pedro - Kz3.500,00", "Recibo Patrícia Alves - Kz1.200,00", "Nota Débito Afonso Nuno"],
    },
    {
      id: "fornecedor",
      title: "Fornecedor",
      description: "Faturas e recibos de fornecedores",
      icon: Building2,
      color: "bg-orange-500",
      activeCount: 8,
      totalProcessed: 67,
      recentDocs: ["Fatura UN Fornecedor", "Recibo FTR Ltda", "Nota Fiscal NCR"],
    },
    {
      id: "pagamentos",
      title: "Pagamentos",
      description: "Comprovantes de pagamento e transferências",
      icon: CreditCard,
      color: "bg-red-500",
      activeCount: 15,
      totalProcessed: 134,
      recentDocs: ["Comprovante Multicaixa", "Transferência Bancária", "Pagamento Cartão"],
    },
    {
      id: "transferencias",
      title: "Transferências",
      description: "Comprovantes de transferências bancárias",
      icon: ArrowRightLeft,
      color: "bg-teal-500",
      activeCount: 6,
      totalProcessed: 45,
      recentDocs: ["Transferência Caixa Angola", "Comprovante BFA", "Transferência Internacional"],
    },
  ]

  const templateOptions = {
    recibo: "Recibo Padrão",
    fatura: "Fatura Comercial",
    "nota-fiscal": "Nota Fiscal",
    comprovante: "Comprovante de Pagamento",
    "caixa-angola": "Recibo Caixa Angola",
    bfa: "Recibo BFA",
    multicaixa: "Comprovante Multicaixa",
  }

  const appFieldOptions = [
    { value: "nome", label: "Nome/Descrição" },
    { value: "total", label: "Valor Total" },
    { value: "dataHora", label: "Data/Hora" },
    { value: "quantidade", label: "Quantidade" },
    { value: "precoUnitario", label: "Preço Unitário" },
    { value: "formaPagamento", label: "Forma de Pagamento" },
    { value: "entidadeDevedora", label: "Entidade Devedora" },
    { value: "categoria", label: "Categoria" },
    { value: "responsavel", label: "Responsável" },
    { value: "status", label: "Status" },
  ]

  const totalProcessedToday = modules.reduce((sum, module) => sum + module.activeCount, 0)
  const totalProcessedMonth = modules.reduce((sum, module) => sum + module.totalProcessed, 0)
  const averageAccuracy = Math.round(
    Object.values(ocrSettings).reduce((sum, setting) => sum + setting.accuracy, 0) /
      Object.values(ocrSettings).filter((setting) => setting.enabled).length || 0,
  )

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-100">
      <TopHeader title="Configurações de OCR" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-8 bg-white rounded-lg shadow-sm">
          <div className="max-w-6xl mx-auto w-full">
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">Configurações de OCR</h1>
                  <p className="text-gray-600">
                    Gerencie a digitalização automática de documentos para todos os módulos
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium text-gray-600">Hoje</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">{totalProcessedToday}</div>
                    <div className="text-xs text-gray-500">documentos processados</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center gap-2 mb-1">
                      <BarChart3 className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium text-gray-600">Este Mês</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600">{totalProcessedMonth}</div>
                    <div className="text-xs text-gray-500">documentos processados</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="h-4 w-4 text-purple-500" />
                      <span className="text-sm font-medium text-gray-600">Precisão</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">{averageAccuracy}%</div>
                    <div className="text-xs text-gray-500">média geral</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm border mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {offlineMode ? (
                        <WifiOff className="h-5 w-5 text-orange-500" />
                      ) : (
                        <Wifi className="h-5 w-5 text-green-500" />
                      )}
                      <Label htmlFor="offline-mode" className="text-sm font-medium">
                        Modo Offline
                      </Label>
                      <Switch id="offline-mode" checked={offlineMode} onCheckedChange={setOfflineMode} />
                    </div>
                    {offlineMode && (
                      <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        OCR Básico Ativo
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Exportar Configurações
                    </Button>
                    <Button variant="outline" size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Importar Configurações
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {modules.map((module) => {
                const IconComponent = module.icon
                const settings = ocrSettings[module.id as keyof typeof ocrSettings]
                const isActive = settings.enabled

                return (
                  <Card key={module.id} className="hover:shadow-lg transition-shadow duration-200">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${module.color} text-white`}>
                            <IconComponent className="h-5 w-5" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{module.title}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {isActive ? (
                                <Badge variant="default" className="bg-green-100 text-green-700">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Ativo
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                                  Inativo
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Switch checked={isActive} onCheckedChange={() => handleToggle(module.id)} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="mb-4">{module.description}</CardDescription>

                      {isActive && (
                        <div className="space-y-4 mb-4">
                          <div>
                            <Label className="text-xs font-medium text-gray-600 mb-2 block">Template</Label>
                            <Select
                              value={settings.template}
                              onValueChange={(value) => handleTemplateChange(module.id, value)}
                            >
                              <SelectTrigger className="h-8 text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(templateOptions).map(([key, label]) => (
                                  <SelectItem key={key} value={key} className="text-sm">
                                    {label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <Label className="text-xs font-medium text-gray-600">Precisão</Label>
                              <span className="text-xs font-semibold text-green-600">{settings.accuracy}%</span>
                            </div>
                            <Progress value={settings.accuracy} className="h-2" />
                          </div>

                          <Separator />

                          <div className="space-y-2">
                            <Label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                              <History className="h-3 w-3" />
                              Últimos Documentos
                            </Label>
                            <div className="space-y-1">
                              {module.recentDocs.slice(0, 3).map((doc, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded"
                                >
                                  <span className="truncate flex-1">{doc}</span>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">Hoje:</span>
                          <span className="font-semibold text-blue-600">{module.activeCount} docs</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">Total do mês:</span>
                          <span className="font-semibold text-green-600">{module.totalProcessed} docs</span>
                        </div>
                        {isActive && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Tempo economizado:</span>
                            <span className="font-semibold text-purple-600">{settings.timesSaved}min</span>
                          </div>
                        )}

                        {isActive && (
                          <div className="flex gap-2 mt-3">
                            <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                              <Settings className="h-4 w-4 mr-2" />
                              Configurar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 bg-transparent"
                              onClick={() => openFieldMapping(module.id)}
                            >
                              <MapPin className="h-4 w-4 mr-2" />
                              Mapear Campos
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            <div className="mt-8 bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-500" />
                Funcionalidades Avançadas
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button variant="outline" className="justify-start bg-transparent text-sm h-10">
                  <Camera className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Testar OCR</span>
                </Button>
                <Button variant="outline" className="justify-start bg-transparent text-sm h-10">
                  <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Templates Pré-configurados</span>
                </Button>
                <Button variant="outline" className="justify-start bg-transparent text-sm h-10">
                  <Settings className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Cache Inteligente</span>
                </Button>
                <Button variant="outline" className="justify-start bg-transparent text-sm h-10">
                  <BarChart3 className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Relatório Detalhado</span>
                </Button>
              </div>
            </div>
          </div>
        </main>
        {isMobile && <BottomNav />}
      </div>

      <Dialog open={fieldMappingOpen} onOpenChange={setFieldMappingOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-500" />
              Mapear Campos - {modules.find((m) => m.id === currentMappingModule)?.title}
            </DialogTitle>
            <DialogDescription>
              Configure como os campos detectados pelo OCR devem ser mapeados para os campos do sistema.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-sm font-medium text-gray-600 border-b pb-2">
              <div>Campo OCR</div>
              <div className="text-center">Mapeamento</div>
              <div>Campo do Sistema</div>
            </div>

            {Object.entries(fieldMappings).map(([ocrField, appField]) => (
              <div key={ocrField} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <Label className="text-sm font-medium text-gray-700 capitalize">{ocrField.replace(/_/g, " ")}</Label>
                  <div className="text-xs text-gray-500 mt-1">Detectado automaticamente</div>
                </div>

                <div className="flex justify-center">
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </div>

                <div>
                  <Select value={appField} onValueChange={(value) => handleFieldMappingChange(ocrField, value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar campo" />
                    </SelectTrigger>
                    <SelectContent>
                      {appFieldOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}

            <Separator />

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <div className="font-medium text-blue-900 mb-1">Dica de Mapeamento</div>
                  <div className="text-blue-700">
                    Os campos OCR são detectados automaticamente nos documentos. Mapeie-os para os campos
                    correspondentes no sistema para garantir que os dados sejam preenchidos corretamente nos
                    formulários.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setFieldMappingOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={saveFieldMappings}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
