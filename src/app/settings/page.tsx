
"use client"

import React, { useState, useEffect } from "react"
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
  ShieldCheck,
  Landmark,
  RefreshCw
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Firebase Imports
import { collection, doc } from 'firebase/firestore';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
  useMemoFirebase, 
  addDocumentNonBlocking, 
  deleteDocumentNonBlocking,
  setDocumentNonBlocking
} from '@/firebase';

export default function SettingsPage() {
  const { toast } = useToast()
  const firestore = useFirestore();
  const [loading, setLoading] = useState(false)
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false)
  
  // Suscribirse a la configuración del hotel en Firestore
  const hotelRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'hotel');
  }, [firestore]);

  const { data: remoteHotelInfo, isLoading: isLoadingHotel } = useDoc(hotelRef);

  // Estado local para el formulario de hotel
  const [hotelInfo, setHotelInfo] = useState({
    name: "GuestFlow Hotel",
    address: "Del Club Terraza 2c al sur, Managua",
    phone: "+505 2222-3333",
    email: "administracion@guestflow.com",
    taxRate: "15"
  })

  // Sincronizar datos de la DB al estado local del formulario al cargar
  useEffect(() => {
    if (remoteHotelInfo) {
      setHotelInfo({
        name: remoteHotelInfo.name || "GuestFlow Hotel",
        address: remoteHotelInfo.address || "",
        phone: remoteHotelInfo.phone || "",
        email: remoteHotelInfo.email || "",
        taxRate: remoteHotelInfo.taxRate || "15"
      });
    }
  }, [remoteHotelInfo]);

  // Suscribirse a la colección de cuentas
  const accountsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'accounts');
  }, [firestore]);
  
  const { data: accountsFromDb, isLoading: isLoadingAccounts } = useCollection(accountsQuery);

  const [newAccount, setNewAccount] = useState({
    name: "",
    type: "Efectivo",
    balance: ""
  })

  const formatCurrency = (val: number) => {
    return val.toLocaleString('es-NI', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const handleSaveHotelInfo = () => {
    if (!firestore || !hotelRef) return;
    
    setLoading(true)
    
    // Guardar en Firestore
    setDocumentNonBlocking(hotelRef, {
      ...hotelInfo,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    // Pequeño delay artificial para feedback visual
    setTimeout(() => {
      setLoading(false)
      toast({
        title: "Configuración Guardada",
        description: "Los cambios se han guardado en la nube y se verán en todos los dispositivos."
      })
    }, 800)
  }

  const handleAddAccount = () => {
    if (!newAccount.name || !newAccount.balance || !firestore) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa el nombre y el saldo inicial.",
        variant: "destructive"
      })
      return
    }

    const accountId = crypto.randomUUID();
    
    addDocumentNonBlocking(collection(firestore, 'accounts'), {
      id: accountId,
      name: newAccount.name,
      type: newAccount.type,
      balance: parseFloat(newAccount.balance),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsAddAccountOpen(false)
    setNewAccount({ name: "", type: "Efectivo", balance: "" })
    
    toast({
      title: "Cuenta creada",
      description: `La cuenta ${newAccount.name} ha sido registrada exitosamente.`,
    })
  }

  const deleteAccount = (id: string) => {
    if (!firestore) return;
    const accountRef = doc(firestore, 'accounts', id);
    deleteDocumentNonBlocking(accountRef);
    toast({
      title: "Cuenta eliminada",
      variant: "destructive"
    })
  }

  const accounts = accountsFromDb || [];
  const totalBalance = accounts.reduce((acc, accnt) => acc + (accnt.balance || 0), 0);

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Configuración del Sistema</h1>
          </div>
          <Button onClick={handleSaveHotelInfo} disabled={loading || isLoadingHotel} className="bg-accent hover:bg-accent/90">
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Guardar Cambios
              </>
            )}
          </Button>
        </header>

        <main className="p-6 md:p-8 space-y-8 w-full max-w-full">
          <div className="grid gap-8 lg:grid-cols-2 w-full">
            
            <Card className="border-none shadow-sm bg-white">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Hotel className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Información del Hotel</CardTitle>
                </div>
                <CardDescription>Datos básicos sincronizados en la nube que aparecerán en todas partes.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoadingHotel ? (
                  <div className="flex items-center justify-center py-8 text-muted-foreground italic">
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Cargando configuración...
                  </div>
                ) : (
                  <>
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
                  </>
                )}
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
                
                <Dialog open={isAddAccountOpen} onOpenChange={setIsAddAccountOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Añadir Cuenta
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Nueva Cuenta Financiera</DialogTitle>
                      <DialogDescription>
                        Registra una nueva caja o cuenta bancaria para el sistema.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label>Nombre de la Cuenta</Label>
                        <Input 
                          placeholder="Ej. Caja Principal, Banco BAC..." 
                          value={newAccount.name}
                          onChange={e => setNewAccount({...newAccount, name: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Tipo</Label>
                          <Select 
                            value={newAccount.type} 
                            onValueChange={val => setNewAccount({...newAccount, type: val})}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Efectivo">Efectivo</SelectItem>
                              <SelectItem value="Bancos">Bancos</SelectItem>
                              <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                              <SelectItem value="Transferencia">Transferencia</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Saldo Inicial (C$)</Label>
                          <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={newAccount.balance}
                            onChange={e => setNewAccount({...newAccount, balance: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddAccountOpen(false)}>Cancelar</Button>
                      <Button onClick={handleAddAccount} className="bg-accent">Crear Cuenta</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border overflow-hidden">
                  {isLoadingAccounts ? (
                    <div className="p-8 text-center text-muted-foreground text-sm italic">
                      <RefreshCw className="h-4 w-4 mx-auto mb-2 animate-spin" />
                      Cargando cuentas...
                    </div>
                  ) : accounts.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground text-sm italic">
                      No hay cuentas configuradas.
                    </div>
                  ) : (
                    <>
                      <div className="divide-y">
                        {accounts.map((acc) => (
                          <div key={acc.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                {acc.type === "Efectivo" && <Banknote className="h-5 w-5" />}
                                {acc.type === "Bancos" && <Landmark className="h-5 w-5" />}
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
                      <div className="p-4 bg-primary/5 border-t border-primary/10 flex justify-between items-center">
                        <span className="font-bold text-sm text-primary">TOTAL GENERAL</span>
                        <span className="font-bold text-lg text-primary">C$ {formatCurrency(totalBalance)}</span>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white lg:col-span-2">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <SettingsIcon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Preferencias Globales</CardTitle>
                </div>
                <CardDescription>Configuración técnica del entorno (solo lectura).</CardDescription>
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
