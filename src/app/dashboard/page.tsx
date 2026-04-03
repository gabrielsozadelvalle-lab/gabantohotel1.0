
"use client"

import React from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Users, 
  BedDouble, 
  ArrowUpRight, 
  TrendingUp, 
  AlertCircle,
  Clock,
  Wallet
} from "lucide-react"
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts"
import { Badge } from "@/components/ui/badge"

// Firebase Imports
import { collection } from 'firebase/firestore';
import { 
  useFirestore, 
  useCollection, 
  useMemoFirebase
} from '@/firebase';

const occupancyData = [
  { name: "Lun", occupancy: 45 },
  { name: "Mar", occupancy: 52 },
  { name: "Mié", occupancy: 48 },
  { name: "Jue", occupancy: 61 },
  { name: "Vie", occupancy: 85 },
  { name: "Sáb", occupancy: 92 },
  { name: "Dom", occupancy: 78 },
]

export default function DashboardPage() {
  const firestore = useFirestore();

  // Suscribirse a las cuentas
  const accountsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'accounts');
  }, [firestore]);
  
  const { data: accountsFromDb } = useCollection(accountsQuery);

  // Mejorada la lógica de suma para ser más robusta con datos legados
  const totalNIO = (accountsFromDb || []).filter(a => (a.currency || "NIO") === "NIO").reduce((acc, a) => acc + (a.balance || 0), 0);
  const totalUSD = (accountsFromDb || []).filter(a => a.currency === "USD").reduce((acc, a) => acc + (a.balance || 0), 0);

  const formatCurrency = (val: number) => {
    return (val || 0).toLocaleString('es-NI', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold font-headline text-primary">Panel de Control</h1>
          </div>
        </header>
        
        <main className="flex-1 space-y-6 p-6 md:p-8 w-full">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 w-full">
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Ocupación Actual</CardTitle>
                <BedDouble className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78%</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-emerald-500" />
                  +4% desde ayer
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Check-ins Hoy</CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground mt-1">4 pendientes</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-primary text-primary-foreground">
              <CardHeader className="flex flex-row items-center justify-between pb-2 text-white/80">
                <CardTitle className="text-sm font-medium">Total en Cuentas</CardTitle>
                <Wallet className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <div className="flex flex-col">
                  <span className="text-xl font-bold">C$ {formatCurrency(totalNIO)}</span>
                  <span className="text-sm font-medium opacity-80">$ {formatCurrency(totalUSD)}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Alertas Inventario</CardTitle>
                <AlertCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-destructive mt-1">Artículos bajo stock crítico</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 w-full">
            <Card className="lg:col-span-8 border-none shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Tendencia de Ocupación Semanal</CardTitle>
                <CardDescription>Porcentaje de habitaciones ocupadas por día</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={occupancyData}>
                    <defs>
                      <linearGradient id="colorOcc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                      cursor={{stroke: 'hsl(var(--primary))', strokeWidth: 1}}
                    />
                    <Area type="monotone" dataKey="occupancy" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorOcc)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-4 border-none shadow-sm bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Próximos Check-ins</CardTitle>
                  <Badge variant="outline" className="font-normal cursor-pointer">Ver todos</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {[
                    { name: "Elena Rodríguez", room: "204", type: "Suite", status: "Confirmado", time: "14:00" },
                    { name: "Juan Pérez", room: "105", type: "Estándar", status: "Confirmado", time: "15:30" },
                    { name: "Sofía Martínez", room: "302", type: "Deluxe", status: "Pendiente", time: "16:00" },
                    { name: "Carlos Ruiz", room: "108", type: "Estándar", status: "Confirmado", time: "16:45" },
                    { name: "Robert Smith", room: "201", type: "Suite", status: "Confirmado", time: "17:30" },
                  ].map((guest, i) => (
                    <div key={i} className="flex items-center justify-between group cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-xs">
                          {guest.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-none">{guest.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">Hab. {guest.room} • {guest.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1.5 justify-end">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs font-medium">{guest.time}</span>
                        </div>
                        <Badge variant={guest.status === "Confirmado" ? "secondary" : "outline"} className="mt-1 h-5 text-[10px] uppercase tracking-wider px-1.5">
                          {guest.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </div>
  )
}
