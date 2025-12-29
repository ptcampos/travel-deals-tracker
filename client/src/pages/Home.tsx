import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Plane, Ship, TrendingDown, Search, ExternalLink, Calendar, MapPin, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [typeFilter, setTypeFilter] = useState<"flight" | "cruise" | undefined>(undefined);
  const [minDiscount, setMinDiscount] = useState<number>(50);
  const [searchOrigin, setSearchOrigin] = useState("");
  const [searchDestination, setSearchDestination] = useState("");

  const { data: deals, isLoading } = trpc.deals.list.useQuery({
    type: typeFilter,
    minDiscount,
    origin: searchOrigin || undefined,
    destination: searchDestination || undefined,
    limit: 50,
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">Travel Deals Tracker</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated && user?.role === "admin" ? (
              <Link href="/admin">
                <Button variant="outline">Painel Admin</Button>
              </Link>
            ) : null}
            {isAuthenticated ? (
              <span className="text-sm text-muted-foreground">Olá, {user?.name}</span>
            ) : (
              <a href={getLoginUrl()}>
                <Button>Login</Button>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container max-w-6xl mx-auto text-center">
          <Badge className="mb-4" variant="secondary">
            Ofertas Verificadas em Tempo Real
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Encontre Ofertas Reais de{" "}
            <span className="text-primary">Passagens Aéreas</span> e{" "}
            <span className="text-accent">Cruzeiros</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Rastreamos automaticamente mais de 400 companhias aéreas e empresas de cruzeiros para encontrar ofertas
            autênticas com descontos de <strong>50% a 90%</strong>
          </p>
          <div className="flex flex-wrap gap-4 justify-center items-center">
            <div className="flex items-center gap-2 text-sm">
              <Plane className="h-5 w-5 text-primary" />
              <span>400+ Companhias Aéreas</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Ship className="h-5 w-5 text-accent" />
              <span>Principais Cruzeiros</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingDown className="h-5 w-5 text-destructive" />
              <span>Descontos de 50-90%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 px-4 bg-card border-y">
        <div className="container max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Origem (ex: GRU, Miami)"
                value={searchOrigin}
                onChange={(e) => setSearchOrigin(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Input
                placeholder="Destino (ex: LIS, Caribe)"
                value={searchDestination}
                onChange={(e) => setSearchDestination(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value === "all" ? undefined : value as any)}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="flight">Voos</SelectItem>
                <SelectItem value="cruise">Cruzeiros</SelectItem>
              </SelectContent>
            </Select>
            <Select value={minDiscount.toString()} onValueChange={(value) => setMinDiscount(Number(value))}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Desconto mínimo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="50">50% ou mais</SelectItem>
                <SelectItem value="60">60% ou mais</SelectItem>
                <SelectItem value="70">70% ou mais</SelectItem>
                <SelectItem value="80">80% ou mais</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Deals Grid */}
      <section className="py-12 px-4">
        <div className="container max-w-6xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : deals && deals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {deals.map((deal) => (
                <Card key={deal.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {deal.imageUrl && (
                    <div className="h-48 overflow-hidden bg-muted">
                      <img src={deal.imageUrl} alt={deal.destination} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {deal.type === "flight" ? (
                          <Plane className="h-5 w-5 text-primary" />
                        ) : (
                          <Ship className="h-5 w-5 text-accent" />
                        )}
                        {deal.destination}
                      </CardTitle>
                      <Badge variant="destructive" className="shrink-0">
                        -{deal.discountPercent}%
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {deal.origin}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{deal.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(deal.departureDate).toLocaleDateString("pt-BR")}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-primary">
                        {deal.currency} {Number(deal.currentPrice).toFixed(2)}
                      </span>
                      <span className="text-sm text-muted-foreground line-through">
                        {deal.currency} {Number(deal.originalPrice).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{deal.company}</p>
                  </CardContent>
                  <CardFooter>
                    <a href={deal.officialLink} target="_blank" rel="noopener noreferrer" className="w-full">
                      <Button className="w-full" variant="default">
                        Ver Oferta
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </Button>
                    </a>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhuma oferta encontrada</h3>
              <p className="text-muted-foreground">
                Tente ajustar os filtros ou aguarde novas ofertas serem adicionadas.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 mt-20">
        <div className="container max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 Travel Deals Tracker. Todas as ofertas são verificadas e validadas automaticamente.</p>
        </div>
      </footer>
    </div>
  );
}
