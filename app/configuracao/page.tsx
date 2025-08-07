import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useState } from "react"

export default function ConfiguracaoPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [language, setLanguage] = useState("pt")
  const [currency, setCurrency] = useState("kwanza")
  const [timezone, setTimezone] = useState("africa/luanda")

  const handleSaveChanges = () => {
    console.log({
      notificationsEnabled,
      emailNotifications,
      smsNotifications,
      language,
      currency,
      timezone,
    })
    // Lógica para salvar as configurações
    alert("Configurações salvas com sucesso!")
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Configurações da Conta</CardTitle>
              <CardDescription>
                Gerencie suas preferências e configurações da plataforma.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              {/* Seção de Notificações */}
              <div className="grid gap-4">
                <h3 className="text-lg font-semibold">Notificações</h3>
                <div className="flex items-center justify-between">
                  <Label htmlFor="notifications-enabled">Receber Notificações</Label>
                  <Switch
                    id="notifications-enabled"
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                  />
                </div>
                {notificationsEnabled && (
                  <>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-notifications" className="ml-4">Notificações por Email</Label>
                      <Switch
                        id="email-notifications"
                        checked={emailNotifications}
                        onCheckedChange={setEmailNotifications}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sms-notifications" className="ml-4">Notificações por SMS</Label>
                      <Switch
                        id="sms-notifications"
                        checked={smsNotifications}
                        onCheckedChange={setSmsNotifications}
                      />
                    </div>
                  </>
                )}
              </div>

              <Separator />

              {/* Seção de Preferências Gerais */}
              <div className="grid gap-4">
                <h3 className="text-lg font-semibold">Preferências Gerais</h3>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="language" className="text-right">
                    Idioma
                  </Label>
                  <Select onValueChange={setLanguage} value={language}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione o idioma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt">Português</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="currency" className="text-right">
                    Moeda Padrão
                  </Label>
                  <Select onValueChange={setCurrency} value={currency}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione a moeda" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kwanza">Kwanza (AOA)</SelectItem>
                      <SelectItem value="usd">Dólar Americano (USD)</SelectItem>
                      <SelectItem value="eur">Euro (EUR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="timezone" className="text-right">
                    Fuso Horário
                  </Label>
                  <Select onValueChange={setTimezone} value={timezone}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione o fuso horário" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="africa/luanda">África/Luanda (GMT+1)</SelectItem>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="america/new_york">América/Nova Iorque (GMT-4)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              {/* Botão de Salvar */}
              <div className="flex justify-end">
                <Button onClick={handleSaveChanges}>Salvar Alterações</Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
