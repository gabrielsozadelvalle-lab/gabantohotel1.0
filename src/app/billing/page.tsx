
"use client"

import React, { useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Receipt, 
  Download, 
  ExternalLink,
  Calendar,
  CreditCard,
  Plus,
  Search,
  Layers,
  Banknote,
  AlertCircle
} from "lucide-react"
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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"

const INITIAL_INVOICES = [
  { id: "FAC-001", guest: "Elena Rodríguez", date: "2024-03-14", amount: 450.00, status: "Pagado", method: "Tarjeta" },
  { id: "FAC-002", guest: "Juan Pérez", date: "2024-03-14", amount: 285.50, status: "Pendiente", method: "Efectivo" },
  { id: "FAC-003", guest: "Sofía Martínez", date: "2024-03-13", amount: 1200.00, status: "Pagado", method: "Transferencia" },
  { id: "FAC-004", guest: "Carlos Ruiz", date: "2024-03-12", amount: 85.00, status: "Pagado", method: "Tarjeta" },
  { id: "FAC-005", guest: "Ana Frank", date: "2024-03-12", amount: 360.00, status: "Vencido", method: "Pendiente" },
]

export default function BillingPage() {
  const { toast } = useToast()
  const [invoices, setInvoices] = useState(INITIAL_INVOICES)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newInvoice, setNewInvoice] = useState({
    guest: "",
    amount: "",
    method: "Tarjeta",
    status: "Pagado"
  })

  const [mixedBreakdown, setMixedBreakdown] = useState({
    efectivo: "",
    tarjeta: "",
    transferencia: ""
  })

  const formatCurrency = (val: number) => {
    return val.toLocaleString('es-NI', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const handleCreateInvoice = () => {
    if (!newInvoice.guest || !newInvoice.amount) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa el nombre del huésped y el monto.",
        variant: "destructive"
      })
      return
    }

    const total = parseFloat(newInvoice.amount)

    if (newInvoice.method === "Pago Mixto") {
      const sum = (parseFloat(mixedBreakdown.efectivo) || 0) + 
                  (parseFloat(mixedBreakdown.tarjeta) || 0) + 
                  (parseFloat(mixedBreakdown.transferencia) || 0)
      if (Math.abs(sum - total) > 0.01) {
        toast({
          title: "Monto Incorrecto",
          description: `La suma de las cuentas (C$ ${formatCurrency(sum)}) debe ser igual al total (C$ ${formatCurrency(total)}).`,
          variant: "destructive"
        })
        return
      }
    }

    const invoiceToAdd = {
      id: `FAC-${(invoices.length + 1).toString().padStart(3, '0')}`,
      guest: newInvoice.guest,
      date: new Date().toISOString().split('T')[0],
      amount: total,
      status: newInvoice.status,
      method: newInvoice.method
    }

    setInvoices([invoiceToAdd, ...invoices])
    setIsAddDialogOpen(false)
    setNewInvoice({ guest: "", amount: "", method: "Tarjeta", status: "Pagado" })
    setMixedBreakdown({ efectivo: "", tarjeta: "", transferencia: "" })
    
    toast({
      title: "Factura Generada",
      description: `Se ha registrado la factura ${invoiceToAdd.id} exitosamente.`,
    })
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Facturación</h1>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-accent hover:bg-accent/90">
                <Plus className="h-4 w-4 mr-2" />
                Nueva Factura
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>Generar Nueva Factura</DialogTitle>
                <DialogDescription>
                  Ingresa los detalles del cobro manual para el huésped.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="guest">Huésped</Label>
                  <Input 
                    id="guest" 
                    placeholder="Nombre completo" 
                    value={newInvoice.guest}
                    onChange={(e) => setNewInvoice({...newInvoice, guest: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Monto Total (C$)</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="0.00" 
                    value={newInvoice.amount}
                    onChange={(e) => setNewInvoice({...newInvoice, amount: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Método de Cobro</Label>
                    <Select 
                      value={newInvoice.method} 
                      onValueChange={(val) => setNewInvoice({...newInvoice, method: val})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Tarjeta">Tarjeta (Visa/Master)</SelectItem>
                        <SelectItem value="Efectivo">Efectivo</SelectItem>
                        <SelectItem value="Transferencia">Transferencia</SelectItem>
                        <SelectItem value="Pago Mixto">Pago Mixto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Estado Inicial</Label>
                    <Select 
                      value={newInvoice.status} 
                      onValueChange={(val) => setNewInvoice({...newInvoice, status: val})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pagado">Pagado</SelectItem>
                        <SelectItem value="Pendiente">Pendiente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {newInvoice.method === "Pago Mixto" && (
                  <div className="p-4 rounded-lg bg-muted/30 border border-dashed space-y-4 mt-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-primary">
                      <Layers className="h-4 w-4" />
                      Asignación a Cuentas
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Efectivo</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-8 text-xs" 
                          value={mixedBreakdown.efectivo}
                          onChange={(e) => setMixedBreakdown({...mixedBreakdown, efectivo: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Tarjeta</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-8 text-xs" 
                          value={mixedBreakdown.tarjeta}
                          onChange={(e) => setMixedBreakdown({...mixedBreakdown, tarjeta: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Transferencia</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-8 text-xs" 
                          value={mixedBreakdown.transferencia}
                          onChange={(e) => setMixedBreakdown({...mixedBreakdown, transferencia: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    {newInvoice.amount && Math.abs(((parseFloat(mixedBreakdown.efectivo) || 0) + (parseFloat(mixedBreakdown.tarjeta) || 0) + (parseFloat(mixedBreakdown.transferencia) || 0)) - parseFloat(newInvoice.amount)) > 0.01 && (
                      <div className="flex items-center gap-2 text-destructive text-[11px] font-medium bg-destructive/10 p-2 rounded">
                        <AlertCircle className="h-3 w-3" />
                        Faltan C$ {formatCurrency(parseFloat(newInvoice.amount) - ((parseFloat(mixedBreakdown.efectivo) || 0) + (parseFloat(mixedBreakdown.tarjeta) || 0) + (parseFloat(mixedBreakdown.transferencia) || 0)))} por asignar
                      </div>
                    )}
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
                <Button onClick={handleCreateInvoice} className="bg-accent">Registrar Factura</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <main className="p-6 md:p-8 space-y-6 w-full max-w-full">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 w-full">
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Ingresos Hoy</CardTitle>
                <div className="text-emerald-500 font-bold text-sm">C$</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">C$ {formatCurrency(1850.50)}</div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pendiente de Cobro</CardTitle>
                <CreditCard className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">C$ {formatCurrency(645.50)}</div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Facturas Emitidas</CardTitle>
                <Receipt className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{invoices.length}</div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Tasa de Pago</CardTitle>
                <Calendar className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">94%</div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-none shadow-sm bg-white w-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Historial de Facturas</CardTitle>
                <CardDescription>Registro reciente de todas las transacciones generadas.</CardDescription>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar factura o huésped..." className="pl-8 h-9" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">ID Factura</TableHead>
                      <TableHead>Huésped</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Método</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right pr-6">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell className="pl-6 font-medium text-primary">{inv.id}</TableCell>
                        <TableCell>{inv.guest}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{inv.date}</TableCell>
                        <TableCell className="font-semibold">C$ {formatCurrency(inv.amount)}</TableCell>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-1.5">
                            {inv.method === "Efectivo" && <Banknote className="h-3 w-3" />}
                            {inv.method === "Tarjeta" && <CreditCard className="h-3 w-3" />}
                            {inv.method === "Pago Mixto" && <Layers className="h-3 w-3" />}
                            {inv.method}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={inv.status === "Pagado" ? "secondary" : inv.status === "Vencido" ? "destructive" : "outline"}
                            className={inv.status === "Pagado" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none" : ""}
                          >
                            {inv.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </div>
  )
}
