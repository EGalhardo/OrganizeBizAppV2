"use client"
import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { DollarSign, PhoneIcon as WhatsappIcon } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import { CreateOrcamentoDialog } from "@/components/dialogs/create-orcamento-dialog"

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
    id: "caixa",
    name: "Caixa",
    products: [
      { id: "prato-do-dia", name: "Prato do Dia", price: 2500 },
      { id: "funge-galinha-rija", name: "Funge com Galinha Rija", price: 3500 },
      { id: "moamba-galinha", name: "Moamba de Galinha", price: 3800 },
      { id: "calulu-peixe", name: "Calulu de Peixe", price: 4000 },
      { id: "sumo-natural", name: "Sumo Natural", price: 800 },
      { id: "agua-mineral", name: "Água Mineral", price: 500 },
    ],
  },
  {
    id: "estoque",
    name: "Estoque",
    products: [
      { id: "iphone-15-pro", name: "iPhone 15 Pro", price: 1200000 },
      { id: "samsung-galaxy-s24", name: "Samsung Galaxy S24", price: 950000 },
      { id: "macbook-air-m3", name: "MacBook Air M3", price: 1800000 },
      { id: "dell-xps-15", name: "Dell XPS 15", price: 1500000 },
      { id: "smart-tv-lg-55", name: "Smart TV LG 55''", price: 700000 },
      { id: "geladeira-brastemp", name: "Geladeira Brastemp", price: 450000 },
    ],
  },
]

interface OrcamentoDetails {
  productName: string
  quantity: number
  normalPrice: number
  valorEntrada: number
  saldoPagar: number
  parcela12x: number
  parcela24x: number
  parcela36x: number
  precoAVista: number
}

export default function NovoOrcamentoPage() {
  const isMobile = useIsMobile()
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined)
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined)
  const [quantity, setQuantity] = useState<number>(1) // New state for quantity
  const [isCreateOrcamentoDialogOpen, setIsCreateOrcamentoDialogOpen] = useState(false) // New state
  const [currentOrcamentoDetails, setCurrentOrcamentoDetails] = useState<OrcamentoDetails | null>(null) // New state
  const [customValorEntrada, setCustomValorEntrada] = useState<string>("") // Novo estado para valor de entrada personalizado
  const [isCustomValorEntrada, setIsCustomValorEntrada] = useState(false) // Novo estado para controlar se é personalizado

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
    setCustomValorEntrada("") // Reset custom valor entrada
    setIsCustomValorEntrada(false) // Reset custom valor entrada flag
  }, [selectedProductId, selectedCategoryId])

  const selectedCategory = useMemo(() => categories.find((cat) => cat.id === selectedCategoryId), [selectedCategoryId])
  const selectedProduct = useMemo(
    () => selectedCategory?.products.find((prod) => prod.id === selectedProductId),
    [selectedCategory, selectedProductId],
  )

  // Calculate product price based on selected product and quantity
  const productPrice = (selectedProduct?.price || 0) * quantity

  // Determine valorEntrada based on custom input or 10% default
  const calculatedValorEntrada =
    isCustomValorEntrada && customValorEntrada !== ""
      ? Number.parseFloat(customValorEntrada.replace(",", ".")) || 0
      : productPrice > 0
        ? productPrice / 10
        : 0

  const valorEntrada = calculatedValorEntrada
  const saldoPagar = productPrice - valorEntrada
  const parcela12x = saldoPagar > 0 ? saldoPagar / 12 : 0
  const parcela24x = saldoPagar > 0 ? saldoPagar / 24 : 0
  const parcela36x = saldoPagar > 0 ? saldoPagar / 36 : 0
  const precoAVista = valorEntrada // Preço à Vista é o Valor de Entrada

  const formatCurrency = (value: number) => {
    return `Kz${value.toLocaleString("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const handleWhatsAppShare = () => {
    if (!selectedProduct) return

    const details = {
      productName: selectedProduct.name,
      quantity: quantity,
      normalPrice: selectedProduct.price * quantity,
      valorEntrada: valorEntrada,
      saldoPagar: saldoPagar,
      parcela12x: parcela12x,
      parcela24x: parcela24x,
      parcela36x: parcela36x,
      precoAVista: precoAVista,
    }
    setCurrentOrcamentoDetails(details)
    setIsCreateOrcamentoDialogOpen(true)
  }

  const handleSaveOrcamento = (clientName: string, phoneNumber: string, details: OrcamentoDetails) => {
    console.log("Orçamento salvo:", { clientName, phoneNumber, details })
    // Aqui você implementaria a lógica para salvar os dados na sua lista de orçamentos
    // Por exemplo, fazer uma chamada de API para o seu backend
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-100">
      <TopHeader title="Novo Orçamento" showBackButton={true} />
      <div className="flex flex-1">
        {!isMobile && <Sidebar activeTab="novo-orcamento" />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-white rounded-lg shadow-sm overflow-y-auto pb-20">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Criar Orçamento</h1>
              <Button onClick={() => window.history.back()} variant="outline">
                Voltar
              </Button>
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
                      setQuantity(1) // Reset quantity when category changes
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
                  <Select
                    value={selectedProductId}
                    onValueChange={(value) => {
                      setSelectedProductId(value)
                      setQuantity(1) // Reset quantity when product changes
                    }}
                    disabled={!selectedCategoryId}
                  >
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
                <div className="space-y-2">
                  <Label htmlFor="quantity-input">Quantidade</Label>
                  <Input
                    id="quantity-input"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))} // Ensure quantity is at least 1
                    disabled={!selectedProductId}
                  />
                </div>
                {/* Updated field for Preço Unitário */}
                <div className="space-y-2">
                  <Label htmlFor="unit-price">Preço Unitário (Kz)</Label>
                  <Input
                    id="unit-price"
                    type="text"
                    value={formatCurrency(productPrice / quantity)} // Calculate unit price from total price and quantity
                    readOnly
                    className="font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="product-price">Preço Total (Kz)</Label>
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
                      <Label htmlFor="valor-entrada">Valor da Entrada</Label> {/* Texto atualizado */}
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-gray-500" />
                        <Input
                          id="valor-entrada"
                          type="text"
                          value={
                            isCustomValorEntrada ? customValorEntrada : formatCurrency(valorEntrada).replace("Kz", "")
                          } // Exibe o valor personalizado ou o calculado
                          onChange={(e) => {
                            const value = e.target.value.replace("Kz", "").trim()
                            setCustomValorEntrada(value)
                            setIsCustomValorEntrada(value !== "") // Define como personalizado se houver valor
                          }}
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
                      <span className="font-semibold">{formatCurrency(selectedProduct.price * quantity)}</span>{" "}
                      {/* Display original price * quantity */}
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
                  Criar Orçamento
                </Button>
              </>
            )}

            {!selectedProduct && (
              <div
                className="mt-8 p-4 rounded-lg shadow-inner space-y-2 text-white" // Reduced p-6 to p-4 and space-y-4 to space-y-2
                style={{ backgroundColor: "#2563eb" }}
              >
                <h2 className="text-xl font-bold">Envio de Orçamento por WhatsApp</h2>{" "}
                {/* Reduced text-2xl to text-xl */}
                <p className="text-sm">O funcionário cria o orçamento com o cliente, em tempo real.</p>{" "}
                {/* Added text-sm */}
                <p className="text-sm">Quando aprovado, diz:</p> {/* Added text-sm */}
                <p className="italic ml-4 text-sm">“Dá-me o teu nome e número, que envio já pelo WhatsApp.”</p>{" "}
                {/* Added text-sm */}
                <p className="text-sm">O app então:</p> {/* Added text-sm */}
                <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
                  {" "}
                  {/* Reduced space-y-2 to space-y-1 and added text-sm */}
                  <li>Pede nome e contacto;</li>
                  <li>Gera um PDF com o logotipo;</li>
                  <li>Envia o orçamento por WhatsApp com mensagem personalizada;</li>
                  <li>Guarda os dados para futuras ações.</li>
                </ul>
              </div>
            )}
          </div>
        </main>
      </div>
      {isMobile && <BottomNav />}
      <CreateOrcamentoDialog
        open={isCreateOrcamentoDialogOpen}
        onOpenChange={setIsCreateOrcamentoDialogOpen}
        orcamentoDetails={currentOrcamentoDetails}
        onSaveOrcamento={handleSaveOrcamento}
      />
    </div>
  )
}
