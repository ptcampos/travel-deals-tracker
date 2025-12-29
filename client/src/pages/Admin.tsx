import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Plane, Ship, TrendingDown, RefreshCw, AlertCircle, CheckCircle, XCircle, Loader2, Home } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { toast } from "sonner";

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.admin.stats.useQuery();
  const { data: logs, isLoading: logsLoading } = trpc.admin.logs.useQuery({ limit: 20 });
  const triggerUpdate = trpc.deals.triggerUpdate.useMutation();

  useEffect(() => {
    if (!loading && (!isAuthenticated || user?.role !== "admin")) {
      setLocation("/");
    }
  }, [loading, isAuthenticated, user, setLocation]);

  if (loading || !isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleTriggerUpdate = async () => {
    try {
      toast.info("Iniciando atualização de ofertas...");
      const result = await triggerUpdate.mutateAsync();
      
      if (result.success) {
        toast.success(`Atualização concluída! ${result.newDealsAdded} novas ofertas adicionadas.`);
        refetchStats();
      } else {
        toast.error("Falha na atualização de ofertas.");
      }
    } catch (error) {
      toast.error("Erro ao atualizar ofertas.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">Painel Administrativo</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={handleTriggerUpdate}
              disabled={triggerUpdate.isPending}
              variant="outline"
            >
              {triggerUpdate.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              Atualizar Ofertas
            </Button>
            <span className="text-sm text-muted-foreground">Olá, {user?.name}</span>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Ofertas</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "..." : stats?.totalDeals || 0}</div>
              <p className="text-xs text-muted-foreground">{stats?.activeDeals || 0} ativas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Voos</CardTitle>
              <Plane className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "..." : stats?.flightDeals || 0}</div>
              <p className="text-xs text-muted-foreground">Ofertas de voos ativas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cruzeiros</CardTitle>
              <Ship className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "..." : stats?.cruiseDeals || 0}</div>
              <p className="text-xs text-muted-foreground">Ofertas de cruzeiros ativas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Desconto Médio</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statsLoading ? "..." : `${stats?.avgDiscount || 0}%`}</div>
              <p className="text-xs text-muted-foreground">{stats?.dealsOver70Percent || 0} com +70%</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="logs" className="space-y-4">
          <TabsList>
            <TabsTrigger value="logs">Logs de Integração</TabsTrigger>
            <TabsTrigger value="stats">Estatísticas</TabsTrigger>
          </TabsList>

          <TabsContent value="logs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Logs Recentes</CardTitle>
                <CardDescription>Últimas 20 execuções de scraping e API</CardDescription>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : logs && logs.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fonte</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Ofertas</TableHead>
                        <TableHead>Tempo (ms)</TableHead>
                        <TableHead>Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="font-medium">{log.source}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{log.type}</Badge>
                          </TableCell>
                          <TableCell>
                            {log.status === "success" ? (
                              <Badge variant="default" className="bg-accent">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Sucesso
                              </Badge>
                            ) : log.status === "error" ? (
                              <Badge variant="destructive">
                                <XCircle className="mr-1 h-3 w-3" />
                                Erro
                              </Badge>
                            ) : (
                              <Badge variant="secondary">
                                <AlertCircle className="mr-1 h-3 w-3" />
                                Aviso
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>{log.dealsFound}</TableCell>
                          <TableCell>{log.executionTime || "-"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(log.createdAt).toLocaleString("pt-BR")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum log disponível</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Estatísticas Detalhadas</CardTitle>
                <CardDescription>Visão geral do desempenho da plataforma</CardDescription>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total de Ofertas</p>
                        <p className="text-3xl font-bold">{stats?.totalDeals || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Ofertas Ativas</p>
                        <p className="text-3xl font-bold text-accent">{stats?.activeDeals || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Voos Ativos</p>
                        <p className="text-3xl font-bold text-primary">{stats?.flightDeals || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Cruzeiros Ativos</p>
                        <p className="text-3xl font-bold text-accent">{stats?.cruiseDeals || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Desconto Médio</p>
                        <p className="text-3xl font-bold">{stats?.avgDiscount || 0}%</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Ofertas +70%</p>
                        <p className="text-3xl font-bold text-destructive">{stats?.dealsOver70Percent || 0}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
