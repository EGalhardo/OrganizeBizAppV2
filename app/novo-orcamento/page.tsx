"use client"
import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { DollarSign, PhoneIcon as WhatsappIcon, ArrowLeft } from "lucide-react" // Import ArrowLeft
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { useRouter } from "next/navigation" // Import useRouter for navigation

// Dummy data for categories and products
interface Product {
  id: string
  name: string
  price: number
}

interface Category {
  id: string
  name: string
  products: Product[]
}

const categories: Category[] = [
  {
    id: "eletronicos",
    name: "Eletrônicos",
    products: [
      { id: "celular", name: "Smartphone X", price: 150000 },
      { id: "laptop", name: "Laptop Pro", price: 300000 },
      { id: "tablet", name: "Tablet Lite", price: 80000 },
    ],
  },
  {
    id: "eletrodomesticos",
    name: "Eletrodomésticos",
    products: [
      { id: "geladeira", name: "Geladeira Smart", price: 250000 },
      { id: "fogao", name: "Fogão 5 Bocas", price: 120000 },
      { id: "maquina-lavar", name: "Máquina de Lavar", price: 180000 },
    ],
  },
  {
    id: "veiculos",
    name: "Veículos",
    products: [
      { id: "carro", name: "Carro Compacto", price: 1500000 },
      { id: "moto", name: "Moto Esportiva", price: 750000 },
    ],
  },
]

export default function NovoOrcamentoPage() {
  const isMobile = useIsMobile()
  const router = useRouter() // Initialize useRouter
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined)
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined)

  const selectedCategory = useMemo(() => categories.find((cat) => cat.id === selectedCategoryId), [selectedCategoryId])
  const selectedProduct = useMemo(
    () => selectedCategory?.products.find((prod) => prod.id === selectedProductId),
    [selectedCategory, selectedProductId],
  )

  const productPrice = selectedProduct?.price || 0
  const valorEntrada = productPrice > 0 ? productPrice / 10 : 0 // 10% of product price
  const saldoPagar = productPrice - valorEntrada
  const parcela12x = saldoPagar > 0 ? saldoPagar / 12 : 0
  const parcela24x = saldoPagar > 0 ? saldoPagar / 24 : 0
  const parcela36x = saldoPagar > 0 ? saldoPagar / 36 : 0
  const precoAVista = valorEntrada // As per requirement, Preço à Vista is Valor de Entrada

  const formatCurrency = (value: number) => {
    return `Kz${value.toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const handleWhatsAppShare = () => {
    if (!selectedProduct) return

    const message = `
Olá! Tenho uma simulação de orçamento para você:

*Produto:* ${selectedProduct.name}
*Preço Normal:* ${formatCurrency(productPrice)}
*Valor da Entrada (10%):* ${formatCurrency(valorEntrada)}
*Saldo a Pagar:* ${formatCurrency(saldoPagar)}

*Simulação de Financiamento:*
- 12x de: ${formatCurrency(parcela12x)}
- 24x de: ${formatCurrency(parcela24x)}
- 36x de: ${formatCurrency(parcela36x)}

*Preço à Vista:* ${formatCurrency(precoAVista)}

Entre em contato para mais detalhes!
    `.trim()

    const encodedMessage = encodeURIComponent(message)
    window.open(`https://wa.me/?text=${encodedMessage}`, "_blank")
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-100">
      <TopHeader
        title="Novo Orçamento" // Set a title for this page
        leftContent={<ArrowLeft className="h-5 w-5" />} // Pass the ArrowLeft icon
        onLeftContentClick={() => router.back()} // Handle back navigation
      />
      <div className="flex flex-1">
        {!isMobile && <Sidebar activeTab="novo-orcamento" />} {/* Assuming a new activeTab for this page */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-white rounded-lg shadow-sm">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Simulação de Orçamento</h1>
              {/* Removed the redundant "Voltar" button as it's now in the TopHeader */}
            </div>

            <Card className="shadow-sm mb-6">
              <CardHeader>
                <CardTitle>Seleção do Produto</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category-select">Categoria</Label>
                  <Select
                    value={selectedCategoryId}
                    onValueChange={(value) => {
                      setSelectedCategoryId(value)
                      setSelectedProductId(undefined) // Reset product when category changes
                    }}
                  >
                    <SelectTrigger id="category-select">
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product-select">Produto</Label>
                  <Select value={selectedProductId} onValueChange={setSelectedProductId} disabled={!selectedCategoryId}>
                    <SelectTrigger id="product-select">
                      <SelectValue placeholder="Selecione o produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedCategory?.products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="product-price">Preço do Produto (Kz)</Label>
                  <Input
                    id="product-price"
                    type="text"
                    value={formatCurrency(productPrice)}
                    readOnly
                    className="font-bold text-lg"
                  />
                </div>
              </CardContent>
            </Card>

            {selectedProduct && (
              <>
                <Card className="shadow-sm mb-6">
                  <CardHeader>
                    <CardTitle>Valor da Entrada</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label htmlFor="valor-entrada">Valor da Entrada (10% do Produto)</Label>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-gray-500" />
                        <Input
                          id="valor-entrada"
                          type="text"
                          value={formatCurrency(valorEntrada)}
                          readOnly
                          className="font-bold"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm mb-6">
                  <CardHeader>
                    <CardTitle>Resumo do Pagamento</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    <div className="flex justify-between items-center">
                      <Label>Preço Normal:</Label>
                      <span className="font-semibold">{formatCurrency(productPrice)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>Valor da Entrada:</Label>
                      <span className="font-semibold text-blue-600">{formatCurrency(valorEntrada)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center text-lg font-bold">
                      <Label>Saldo a Pagar:</Label>
                      <span>{formatCurrency(saldoPagar)}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm mb-6">
                  <CardHeader>
                    <CardTitle>Simulação de Financiamento</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    <div className="flex justify-between items-center">
                      <Label>12x de:</Label>
                      <span className="font-semibold">{formatCurrency(parcela12x)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>24x de:</Label>
                      <span className="font-semibold">{formatCurrency(parcela24x)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <Label>36x de:</Label>
                      <span className="font-semibold">{formatCurrency(parcela36x)}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm mb-6">
                  <CardHeader>
                    <CardTitle>Preço à Vista</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center text-lg font-bold">
                      <Label>Preço à Vista:</Label>
                      <span className="text-green-600">{formatCurrency(precoAVista)}</span>
                    </div>
                  </CardContent>
                </Card>

                <Button
                  onClick={handleWhatsAppShare}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 text-lg font-semibold flex items-center justify-center gap-2"
                >
                  <WhatsappIcon className="h-6 w-6" />
                  Enviar por WhatsApp
                </Button>
              </>
            )}
          </div>
        </main>
      </div>
      {isMobile && <BottomNav />}
    </div>
  )
}
