"use client"

import React from "react"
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
  DollarSign,
  Calendar,
  CreditCard,
  Plus
} from "lucide-react"

const invoices = [
  { id: "INV-001", guest: "Elena Rodríguez", date: "2024-03-14", amount: 450.00, status: "Paid", method: "Visa" },
  { id: "INV-002", guest: "Juan Pérez", date: "2024-03-14", amount: 285.50, status: "Pending", method: "Cash" },
  { id: "INV-003", guest: "Sofía Martínez", date: "2024-03-13", amount: 1200.00, status: "Paid", method: "Bank Transfer" },
  { id: "INV-004", guest: "Carlos Ruiz", date: "2024-03-12", amount: 85.00, status: "Paid", method: "Visa" },
  { id: "INV-005", guest: "Ana Frank", date: "2024-03-12", amount: 360.00, status: "Overdue", method: "Pending" },
]

export default function BillingPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Facturación</h1>
          </div>
          <Button size="sm" className="bg-accent hover:bg-accent/90">
            <Plus className="h-4 w-4 mr-2" />
            Nueva Factura
          </Button>
        </header>

        <main className="p-6 md:p-8 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Ingresos Hoy</CardTitle>
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$1,850.50</div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pendiente de Cobro</CardTitle>
                <CreditCard className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$645.50</div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Facturas Emitidas</CardTitle>
                <Receipt className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">124</div>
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

          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle>Historial de Facturas</CardTitle>
              <CardDescription>Registro reciente de todas las transacciones generadas.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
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
                      <TableCell className="font-semibold">${inv.amount.toFixed(2)}</TableCell>
                      <TableCell className="text-sm">{inv.method}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={inv.status === "Paid" ? "secondary" : inv.status === "Overdue" ? "destructive" : "outline"}
                          className={inv.status === "Paid" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none" : ""}
                        >
                          {inv.status === "Paid" ? "Pagado" : inv.status === "Overdue" ? "Vencido" : "Pendiente"}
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
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </div>
  )
}
