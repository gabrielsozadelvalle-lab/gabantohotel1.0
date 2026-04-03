
"use client"

import React from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Package, 
  AlertTriangle, 
  ArrowUp, 
  Search, 
  Filter,
  MoreHorizontal,
  Plus
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"

const inventoryItems = [
  { id: 1, name: "Sábanas Queen", category: "Ropa de Cama", stock: 45, min: 20, unit: "und", lastRefill: "2024-03-10" },
  { id: 2, name: "Toallas de Baño", category: "Ropa de Cama", stock: 82, min: 50, unit: "und", lastRefill: "2024-03-12" },
  { id: 3, name: "Champú Mini", category: "Tocador", stock: 12, min: 100, unit: "und", lastRefill: "2024-03-05" },
  { id: 4, name: "Jabón de Manos", category: "Tocador", stock: 150, min: 100, unit: "und", lastRefill: "2024-03-14" },
  { id: 5, name: "Refresco Cola 330ml", category: "Minibar", stock: 8, min: 24, unit: "can", lastRefill: "2024-03-14" },
  { id: 6, name: "Agua Mineral 500ml", category: "Minibar", stock: 36, min: 24, unit: "und", lastRefill: "2024-03-14" },
  { id: 7, name: "Almohadas", category: "Ropa de Cama", stock: 15, min: 10, unit: "und", lastRefill: "2024-02-28" },
]

export default function InventoryPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Control de Inventario</h1>
          </div>
          <Button size="sm" className="bg-accent hover:bg-accent/90">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Artículo
          </Button>
        </header>

        <main className="p-6 md:p-8 space-y-6 w-full">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-full">
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Artículos</CardTitle>
                <Package className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,248</div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white border-l-4 border-l-destructive">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-destructive">Bajo Stock</CardTitle>
                <AlertTriangle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2</div>
                <p className="text-xs text-muted-foreground mt-1">Requieren atención inmediata</p>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Repuestos del Mes</CardTitle>
                <ArrowUp className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">14</div>
                <p className="text-xs text-muted-foreground mt-1">Órdenes completadas</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-none shadow-sm bg-white overflow-hidden w-full">
            <div className="p-4 border-b bg-muted/30 flex flex-col sm:flex-row gap-4 items-center justify-between w-full">
              <div className="relative w-full sm:w-1/3 xl:w-1/4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar artículo..." className="pl-9 bg-white" />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </Button>
              </div>
            </div>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Artículo</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Stock Actual</TableHead>
                    <TableHead>Nivel Crítico</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right pr-6">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventoryItems.map((item) => {
                    const isLow = item.stock <= item.min;
                    const stockPercentage = Math.min((item.stock / (item.min * 2)) * 100, 100);
                    
                    return (
                      <TableRow key={item.id} className="group">
                        <TableCell className="pl-6 font-medium">{item.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-normal">{item.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 w-full max-w-[200px]">
                            <span className="text-sm tabular-nums whitespace-nowrap">{item.stock} {item.unit}</span>
                            <Progress value={stockPercentage} className={`h-1.5 ${isLow ? '[&>div]:bg-destructive' : '[&>div]:bg-primary'}`} />
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{item.min} {item.unit}</TableCell>
                        <TableCell>
                          {isLow ? (
                            <Badge variant="destructive" className="animate-pulse">BAJO STOCK</Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none">SALUDABLE</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </div>
  )
}
