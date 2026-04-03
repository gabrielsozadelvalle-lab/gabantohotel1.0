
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
  RefreshCw,
  ArrowRightLeft,
  Pencil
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
  setDocumentNonBlocking,
  updateDocumentNonBlocking
} from '@/firebase';

export default function SettingsPage() {
  const { toast } = useToast()
  const firestore = useFirestore();
  const [loading, setLoading] = useState(false)
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false)
  const [isEditAccountOpen, setIsEditAccountOpen] = useState(false)
  const [isTransferOpen, setIsTransferOpen] = useState(false)
  
  // Suscribirse a la configuración del hotel
  const hotelRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'hotel');
  }, [firestore]);

  const { data: remoteHotelInfo, isLoading: isLoadingHotel } = useDoc(hotelRef);

  const [hotelInfo, setHotelInfo] = useState({
    name: "GuestFlow Hotel",
    address: "Matagalpa",
    phone: "+505 2772 1312",
    email: "administracion@guestflow.com",
    taxRate: "0"
  })

  useEffect(() => {
    if (remoteHotelInfo) {
      setHotelInfo({
        name: remoteHotelInfo.name || "GuestFlow Hotel",
        address: remoteHotelInfo.address || "",
        phone: remoteHotelInfo.phone || "",
        email: remoteHotelInfo.email || "",
        taxRate: remoteHotelInfo.taxRate || "0"
      });
    }
  }, [remoteHotelInfo]);

  // Suscribirse a las cuentas
  const accountsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'accounts');
  }, [firestore]);
  
  const { data: accountsFromDb, isLoading: isLoadingAccounts } = useCollection(accountsQuery);

  const [newAccount, setNewAccount] = useState({
    name: "",
    type: "Efectivo",
    currency: "NIO",
    balance: ""
  })

  const [editingAccount, setEditingAccount] = useState<any>(null)

  const [transferData, setTransferData] = useState({
    fromId: "",
    toId: "",
    amount: ""
  })

  const formatCurrency = (val: number, currency: string = "NIO") => {
    const symbol = currency === "USD" ? "$" : "C$";
    const formattedValue = (val || 0).toLocaleString('es-NI', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
    return `${symbol} ${formattedValue}`;
  }

  const handleSaveHotelInfo = () => {
    if (!firestore || !hotelRef) return;
    setLoading(true)
    setDocumentNonBlocking(hotelRef, {
      ...hotelInfo,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    setTimeout(() => {
      setLoading(false)
      toast({
        title: "Configuración Guardada",
        description: "Los cambios se han guardado exitosamente."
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
      currency: newAccount.currency,
      balance: parseFloat(newAccount.balance),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsAddAccountOpen(false)
    setNewAccount({ name: "", type: "Efectivo", currency: "NIO", balance: "" })
    toast({ title: "Cuenta creada" })
  }

  const handleOpenEdit = (account: any) => {
    setEditingAccount({
      ...account,
      balance: account.balance?.toString() || "0"
    });
    setIsEditAccountOpen(true);
  }

  const handleSaveEditAccount = () => {
    if (!editingAccount || !firestore) return;

    const accountRef = doc(firestore, 'accounts', editingAccount.id);
    updateDocumentNonBlocking(accountRef, {
      name: editingAccount.name,
      type: editingAccount.type,
      currency: editingAccount.currency,
      balance: parseFloat(editingAccount.balance),
      updatedAt: new Date().toISOString()
    });

    setIsEditAccountOpen(false);
    setEditingAccount(null);
    toast({ title: "Cuenta actualizada" });
  }

  const handleTransfer = () => {
    if (!transferData.fromId || !transferData.toId || !transferData.amount || !firestore) {
      toast({ title: "Error", description: "Completa todos los campos.", variant: "destructive" })
      return
    }

    if (transferData.fromId === transferData.toId) {
      toast({ title: "Error", description: "Las cuentas deben ser diferentes.", variant: "destructive" })
      return
    }

    const fromAccount = accountsFromDb?.find(a => a.id === transferData.fromId)
    const toAccount = accountsFromDb?.find(a => a.id === transferData.toId)
    const amount = parseFloat(transferData.amount)

    if (!fromAccount || !toAccount) return

    const fromCurrency = fromAccount.currency || "NIO";
    const toCurrency = toAccount.currency || "NIO";

    if (fromCurrency !== toCurrency) {
      toast({ title: "Error", description: "Solo se permiten transferencias entre cuentas de la misma moneda.", variant: "destructive" })
      return
    }

    if (fromAccount.balance < amount) {
      toast({ title: "Saldo insuficiente", description: "La cuenta origen no tiene fondos suficientes.", variant: "destructive" })
      return
    }

    // Actualizar cuenta origen
    updateDocumentNonBlocking(doc(firestore, 'accounts', fromAccount.id), {
      balance: fromAccount.balance - amount,
      updatedAt: new Date().toISOString()
    })

    // Actualizar cuenta destino
    updateDocumentNonBlocking(doc(firestore, 'accounts', toAccount.id), {
      balance: toAccount.balance + amount,
      updatedAt: new Date().toISOString()
    })

    setIsTransferOpen(false)
    setTransferData({ fromId: "", toId: "", amount: "" })
    toast({ title: "Transferencia Exitosa", description: "El dinero ha sido movido correctamente." })
  }

  const deleteAccount = (id: string) => {
    if (!firestore) return;
    deleteDocumentNonBlocking(doc(firestore, 'accounts', id));
    toast({ title: "Cuenta eliminada", variant: "destructive" })
  }

  const accounts = accountsFromDb || [];
  // Mejorada la lógica de suma para ser más robusta con datos legados
  const totalNIO = accounts.filter(a => (a.currency || "NIO") === "NIO").reduce((acc, a) => acc + (a.balance || 0), 0);
  const totalUSD = accounts.filter(a => a.currency === "USD").reduce((acc, a) => acc + (a.balance || 0), 0);

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Configuración</h1>
          </div>
          <Button onClick={handleSaveHotelInfo} disabled={loading || isLoadingHotel} className="bg-accent">
            {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Guardar Cambios
          </Button>
        </header>

        <main className="p-6 md:p-8 space-y-8">
          <div className="grid gap-8 lg:grid-cols-2">
            
            <Card className="border-none shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Hotel className="h-5 w-5 text-primary" /> Información del Hotel
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Nombre Comercial</Label>
                  <Input value={hotelInfo.name} onChange={e => setHotelInfo({...hotelInfo, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Dirección Física</Label>
                  <Input value={hotelInfo.address} onChange={e => setHotelInfo({...hotelInfo, address: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Teléfono</Label>
                    <Input value={hotelInfo.phone} onChange={e => setHotelInfo({...hotelInfo, phone: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Impuesto (%)</Label>
                    <Input type="number" value={hotelInfo.taxRate} onChange={e => setHotelInfo({...hotelInfo, taxRate: e.target.value})} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" /> Cuentas Financieras
                </CardTitle>
                <div className="flex gap-2">
                  <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <ArrowRightLeft className="h-4 w-4 mr-2" /> Transferir
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Transferencia entre Cuentas</DialogTitle>
                        <DialogDescription>Mueve fondos entre tus cajas o bancos.</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <Label>Cuenta Origen</Label>
                          <Select value={transferData.fromId} onValueChange={val => setTransferData({...transferData, fromId: val})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona origen" />
                            </SelectTrigger>
                            <SelectContent>
                              {accounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.name} ({acc.currency || "NIO"})</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Cuenta Destino</Label>
                          <Select value={transferData.toId} onValueChange={val => setTransferData({...transferData, toId: val})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona destino" />
                            </SelectTrigger>
                            <SelectContent>
                              {accounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.name} ({acc.currency || "NIO"})</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Monto a Transferir</Label>
                          <Input type="number" placeholder="0.00" value={transferData.amount} onChange={e => setTransferData({...transferData, amount: e.target.value})} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTransferOpen(false)}>Cancelar</Button>
                        <Button onClick={handleTransfer} className="bg-accent">Ejecutar Transferencia</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={isAddAccountOpen} onOpenChange={setIsAddAccountOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Plus className="h-4 w-4 mr-2" /> Añadir
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Nueva Cuenta</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <Label>Nombre</Label>
                          <Input value={newAccount.name} onChange={e => setNewAccount({...newAccount, name: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select value={newAccount.type} onValueChange={val => setNewAccount({...newAccount, type: val})}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Efectivo">Efectivo</SelectItem>
                                <SelectItem value="Bancos">Bancos</SelectItem>
                                <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Moneda</Label>
                            <Select value={newAccount.currency} onValueChange={val => setNewAccount({...newAccount, currency: val})}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NIO">Córdobas (C$)</SelectItem>
                                <SelectItem value="USD">Dólares ($)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Saldo Inicial</Label>
                          <Input type="number" value={newAccount.balance} onChange={e => setNewAccount({...newAccount, balance: e.target.value})} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleAddAccount} className="bg-accent">Crear Cuenta</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border divide-y overflow-hidden">
                  {accounts.map((acc) => (
                    <div key={acc.id} className="p-4 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          {acc.type === "Bancos" ? <Landmark className="h-4 w-4" /> : <Banknote className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{acc.name}</p>
                          <Badge variant="secondary" className="text-[10px]">{acc.type}</Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm mr-2">{formatCurrency(acc.balance, acc.currency || "NIO")}</p>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleOpenEdit(acc)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteAccount(acc.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="p-4 bg-primary/5 space-y-1">
                    <div className="flex justify-between text-xs text-primary font-bold">
                      <span>TOTAL CÓRDOBAS:</span>
                      <span>{formatCurrency(totalNIO, "NIO")}</span>
                    </div>
                    <div className="flex justify-between text-xs text-emerald-600 font-bold">
                      <span>TOTAL DÓLARES:</span>
                      <span>{formatCurrency(totalUSD, "USD")}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </main>

        <Dialog open={isEditAccountOpen} onOpenChange={setIsEditAccountOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Cuenta</DialogTitle>
              <DialogDescription>Modifica los detalles de la cuenta seleccionada.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Nombre de la Cuenta</Label>
                <Input 
                  value={editingAccount?.name || ""} 
                  onChange={e => setEditingAccount({...editingAccount, name: e.target.value})} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Cuenta</Label>
                  <Select 
                    value={editingAccount?.type} 
                    onValueChange={val => setEditingAccount({...editingAccount, type: val})}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Efectivo">Efectivo</SelectItem>
                      <SelectItem value="Bancos">Bancos</SelectItem>
                      <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Moneda</Label>
                  <Select 
                    value={editingAccount?.currency} 
                    onValueChange={val => setEditingAccount({...editingAccount, currency: val})}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NIO">Córdobas (C$)</SelectItem>
                      <SelectItem value="USD">Dólares ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Saldo Actual</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    {editingAccount?.currency === "USD" ? "$" : "C$"}
                  </span>
                  <Input 
                    type="number" 
                    className="pl-9"
                    value={editingAccount?.balance || ""} 
                    onChange={e => setEditingAccount({...editingAccount, balance: e.target.value})} 
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditAccountOpen(false)}>Cancelar</Button>
              <Button onClick={handleSaveEditAccount} className="bg-accent">Guardar Cambios</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </SidebarInset>
    </div>
  )
}
