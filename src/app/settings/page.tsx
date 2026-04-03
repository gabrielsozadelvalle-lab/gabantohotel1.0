
"use client"

import React, { useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { 
  Hotel, 
  CreditCard, 
  Save, 
  Plus, 
  Trash2, 
  Banknote, 
  Receipt,
  Settings as SettingsIcon,
  ShieldCheck
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

const INITIAL_ACCOUNTS = [
  { id: 1, name: "Caja Principal (Efectivo)", type: "Efectivo", balance: 1250.00 },
  { id: 2, name: "Terminal Visa/Master (BAC)", type: "Tarjeta", balance: 4500.50 },
  { id: 3, name: "Cuenta Corriente Lafise", type: "Transferencia", balance: 8900.00 },
]

export default function SettingsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS)
  
  const [hotelInfo, setHotelInfo] = useState({
    name: "GuestFlow Hotel",
    address: "Del Club Terraza 2c al sur, Managua",
    phone: "+505 2222-3333",
    email: "administracion@guestflow.com",
    taxRate: "15"
  })

  const formatCurrency = (val: number) => {
    return val.toLocaleString('es-NI', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const handleSave = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast({
        title: "Configuración Guardada",
        description: "Los cambios se han aplicado correctamente en todo el sistema."
      })
    }, 1000)
  }

  const deleteAccount = (id: number) => {
    setAccounts(accounts.filter(a => a.id !== id))
    toast({
      title: "Cuenta eliminada",
      variant: "destructive"
    })
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Configuración del Sistema</h1>
          </div>
          <Button onClick={handleSave} disabled={loading} className="bg-accent hover:bg-accent/90">
            {loading ? "Guardando..." : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Guardar Cambios
              </>
            )}
          </Button>
        </header>

        <main className="p-6 md:p-8 space-y-8 w-full">
          <div className="grid gap-8 lg:grid-cols-2 w-full">
            
            <Card className="border-none shadow-sm bg-white">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Hotel className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Información del Hotel</CardTitle>
                </div>
                <CardDescription>Datos básicos que aparecerán en facturas y comunicaciones.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="hotelName">Nombre Comercial</Label>
                  <Input 
                    id="hotelName" 
                    value={hotelInfo.name} 
                    onChange={e => setHotelInfo({...hotelInfo, name: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hotelAddress">Dirección Física</Label>
                  <Input 
                    id="hotelAddress" 
                    value={hotelInfo.address} 
                    onChange={e => setHotelInfo({...hotelInfo, address: e.target.value})} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hotelPhone">Teléfono</Label>
                    <Input 
                      id="hotelPhone" 
                      value={hotelInfo.phone} 
                      onChange={e => setHotelInfo({...hotelInfo, phone: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hotelTax">Impuesto (%)</Label>
                    <Input 
                      id="hotelTax" 
                      type="number"
                      value={hotelInfo.taxRate} 
                      onChange={e => setHotelInfo({...hotelInfo, taxRate: e.target.value})} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">Cuentas de Ingresos / Egresos</CardTitle>
                  </div>
                  <CardDescription>Configura las cajas y cuentas bancarias de la empresa.</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir Cuenta
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border">
                  <div className="divide-y">
                    {accounts.map((acc) => (
                      <div key={acc.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            {acc.type === "Efectivo" && <Banknote className="h-5 w-5" />}
                            {acc.type === "Tarjeta" && <CreditCard className="h-5 w-5" />}
                            {acc.type === "Transferencia" && <Receipt className="h-5 w-5" />}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{acc.name}</p>
                            <Badge variant="secondary" className="text-[10px] uppercase font-normal">{acc.type}</Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-[10px] text-muted-foreground uppercase">Saldo Actual</p>
                            <p className="font-bold text-sm">C$ {formatCurrency(acc.balance)}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteAccount(acc.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg flex gap-3 items-start">
                  <ShieldCheck className="h-5 w-5 text-amber-600 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Estas cuentas se utilizan para registrar los movimientos de dinero al momento de facturar o realizar egresos. Asegúrate de que los nombres correspondan a tus libros contables.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white lg:col-span-2">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <SettingsIcon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Preferencias Globales</CardTitle>
                </div>
                <CardDescription>Configuración técnica del entorno.</CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>Moneda Principal</Label>
                  <Input value="Córdoba Nicaragüense (C$)" readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Zona Horaria</Label>
                  <Input value="America/Managua (UTC-6)" readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Idioma del Sistema</Label>
                  <Input value="Español" readOnly className="bg-muted" />
                </div>
              </CardContent>
            </Card>

          </div>
        </main>
      </SidebarInset>
    </div>
  )
}
