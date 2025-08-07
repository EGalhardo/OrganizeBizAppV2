'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TopHeader } from '@/components/top-header'
import { Sidebar } from '@/components/sidebar'
import { BottomNav } from '@/components/bottom-nav'
import { useIsMobile } from '@/hooks/use-mobile' // Corrected import
import { toast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function AfiliadosPage() {
  const [referralCode, setReferralCode] = useState('ORGANIZEBIZ2024') // Example referral code
  const [earnings, setEarnings] = useState(15000) // Example earnings
  const [referrals, setReferrals] = useState(25) // Example number of referrals
  const [loading, setLoading] = useState(false)
  const isMobile = useIsMobile()

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode)
    toast({
      title: 'Código Copiado!',
      description: 'Seu código de indicação foi copiado para a área de transferência.',
      variant: 'default',
    })
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Afiliados" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
          <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB]">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Programa de Afiliados</CardTitle>
              <CardDescription className="text-gray-600">
                Ganhe comissões indicando OrganizeBiz para seus amigos e contatos!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="referralCode" className="text-base font-semibold text-gray-700">
                    Seu Código de Indicação
                  </Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="referralCode"
                      value={referralCode}
                      readOnly
                      className="flex-1 bg-gray-100 dark:bg-gray-800"
                    />
                    <Button onClick={handleCopyCode} className="bg-blue-600 hover:bg-blue-700 text-white">
                      Copiar
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4 shadow-sm border border-[#D1D5DB]">
                    <CardTitle className="text-lg font-bold text-gray-800">Ganhos Totais</CardTitle>
                    <CardDescription className="text-3xl font-bold text-green-600">
                      KZ {earnings.toLocaleString('pt-AO')}
                    </CardDescription>
                  </Card>
                  <Card className="p-4 shadow-sm border border-[#D1D5DB]">
                    <CardTitle className="text-lg font-bold text-gray-800">Indicações Ativas</CardTitle>
                    <CardDescription className="text-3xl font-bold text-blue-600">
                      {referrals}
                    </CardDescription>
                  </Card>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-gray-800">Como Funciona</h2>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>Compartilhe seu código de indicação único.</li>
                    <li>Quando alguém se inscreve usando seu código, você ganha uma comissão.</li>
                    <li>Acompanhe seus ganhos e indicações nesta página.</li>
                  </ul>
                </div>

                <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                  Ver Detalhes de Ganhos
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
      {isMobile && <BottomNav />}
    </div>
  )
}
