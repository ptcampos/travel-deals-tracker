# Travel Deals Tracker

Plataforma web completa que rastreia e valida ofertas reais de passagens aéreas e cruzeiros com descontos de 50% a 90%.

## 🌟 Funcionalidades

### Rastreamento Automático
- **Integração com Amadeus API**: Acesso a ofertas de mais de 400 companhias aéreas em tempo real
- **Scraping de Cruzeiros**: Rastreamento automático de ofertas das principais empresas de cruzeiros:
  - Carnival Cruise Line
  - Royal Caribbean
  - MSC Cruises
  - Disney Cruise Line

### Validação de Ofertas
- Sistema inteligente de validação que verifica:
  - Cálculo correto de descontos
  - Comparação com histórico de preços
  - Detecção de preços inflacionados artificialmente
  - Pontuação de confiabilidade (0-100)
- Apenas ofertas com score ≥ 60 são exibidas ao público

### Atualização Automática
- Job automatizado que executa a cada 30 minutos
- Desativação automática de ofertas expiradas
- Sistema de cache para otimizar chamadas à API
- Logs detalhados de todas as execuções

### Notificações
- Notificação automática ao proprietário quando ofertas com desconto acima de 70% são encontradas
- Sistema de debounce para evitar spam

### Interface Pública
- Landing page moderna e responsiva
- Filtros avançados por:
  - Origem e destino
  - Tipo (voo ou cruzeiro)
  - Faixa de desconto (50-90%)
- Cards visuais com todas as informações da oferta
- Links diretos para sites oficiais das companhias

### Painel Administrativo
- Acesso restrito apenas para usuários com role "admin"
- Dashboard com estatísticas em tempo real:
  - Total de ofertas (ativas e inativas)
  - Ofertas por tipo (voos e cruzeiros)
  - Desconto médio
  - Ofertas com desconto acima de 70%
- Visualização de logs de integração
- Botão manual para forçar atualização de ofertas
- Monitoramento de status das integrações

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js 22** com TypeScript
- **Express 4** para servidor HTTP
- **tRPC 11** para comunicação type-safe entre frontend e backend
- **Drizzle ORM** para gerenciamento de banco de dados
- **MySQL/TiDB** como banco de dados
- **Amadeus API** para busca de voos
- **Axios** para requisições HTTP

### Frontend
- **React 19** com TypeScript
- **TailwindCSS 4** para estilização
- **shadcn/ui** para componentes UI
- **Wouter** para roteamento
- **React Query** (via tRPC) para gerenciamento de estado
- **Lucide React** para ícones

### Testes
- **Vitest** para testes unitários
- 19 testes cobrindo:
  - Autenticação
  - Integração com Amadeus API
  - Funções de banco de dados
  - Sistema de validação de ofertas

## 📊 Estrutura do Banco de Dados

### Tabela `deals`
Armazena todas as ofertas de voos e cruzeiros:
- `id`: ID único da oferta
- `type`: Tipo (flight ou cruise)
- `origin`: Origem da viagem
- `destination`: Destino da viagem
- `originalPrice`: Preço original
- `currentPrice`: Preço atual com desconto
- `discountPercent`: Percentual de desconto
- `officialLink`: Link oficial da oferta
- `company`: Companhia aérea ou de cruzeiro
- `departureDate`: Data de partida
- `returnDate`: Data de retorno (opcional)
- `description`: Descrição da oferta
- `imageUrl`: URL da imagem (opcional)
- `currency`: Moeda (USD, BRL, etc.)
- `validated`: Se a oferta foi validada
- `validationScore`: Pontuação de validação (0-100)
- `active`: Se a oferta está ativa
- `createdAt`: Data de criação
- `updatedAt`: Data de atualização

### Tabela `priceHistory`
Histórico de preços para validação:
- `id`: ID único
- `dealId`: Referência à oferta
- `price`: Preço registrado
- `source`: Fonte do preço (amadeus, carnival, etc.)
- `recordedAt`: Data do registro

### Tabela `integrationLogs`
Logs de execução das integrações:
- `id`: ID único
- `source`: Fonte (amadeus, carnival, etc.)
- `type`: Tipo (api ou scraper)
- `status`: Status (success, error, warning)
- `message`: Mensagem descritiva
- `dealsFound`: Número de ofertas encontradas
- `executionTime`: Tempo de execução em ms
- `errorDetails`: Detalhes do erro (opcional)
- `createdAt`: Data de criação

### Tabela `statistics`
Estatísticas agregadas:
- `id`: ID único
- `date`: Data da estatística
- `totalDeals`: Total de ofertas
- `activeDeals`: Ofertas ativas
- `flightDeals`: Ofertas de voos
- `cruiseDeals`: Ofertas de cruzeiros
- `avgDiscount`: Desconto médio
- `dealsOver70Percent`: Ofertas com desconto acima de 70%
- `createdAt`: Data de criação

## 🔐 Autenticação e Autorização

- Sistema de autenticação OAuth via Manus
- Controle de acesso baseado em roles:
  - **user**: Acesso à interface pública
  - **admin**: Acesso ao painel administrativo
- Sessões gerenciadas via cookies httpOnly

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js 22+
- pnpm
- Banco de dados MySQL/TiDB
- Credenciais da API Amadeus

### Instalação

1. Clone o repositório
```bash
git clone <repository-url>
cd travel-deals-tracker
```

2. Instale as dependências
```bash
pnpm install
```

3. Configure as variáveis de ambiente
As seguintes variáveis são injetadas automaticamente pelo Manus:
- `DATABASE_URL`: String de conexão do banco de dados
- `AMADEUS_API_KEY`: Chave da API Amadeus
- `AMADEUS_API_SECRET`: Secret da API Amadeus
- `JWT_SECRET`: Secret para assinatura de tokens
- Outras variáveis de sistema (OAuth, notificações, etc.)

4. Execute as migrações do banco de dados
```bash
pnpm db:push
```

5. Inicie o servidor de desenvolvimento
```bash
pnpm dev
```

6. Acesse a aplicação
- Interface pública: http://localhost:3000
- Painel admin: http://localhost:3000/admin (requer login como admin)

### Executar Testes
```bash
pnpm test
```

## 📝 APIs e Endpoints

### Endpoints Públicos

#### `trpc.deals.list`
Lista ofertas ativas com filtros opcionais
```typescript
const deals = await trpc.deals.list.useQuery({
  type: "flight" | "cruise", // opcional
  minDiscount: 50, // opcional
  maxDiscount: 90, // opcional
  origin: "GRU", // opcional
  destination: "MIA", // opcional
  limit: 50 // opcional
});
```

#### `trpc.deals.getById`
Busca uma oferta específica por ID
```typescript
const deal = await trpc.deals.getById.useQuery({ id: 1 });
```

### Endpoints Administrativos (requer role admin)

#### `trpc.admin.stats`
Retorna estatísticas do dashboard
```typescript
const stats = await trpc.admin.stats.useQuery();
```

#### `trpc.admin.logs`
Lista logs de integração
```typescript
const logs = await trpc.admin.logs.useQuery({
  source: "amadeus", // opcional
  limit: 20 // opcional
});
```

#### `trpc.deals.triggerUpdate`
Força atualização manual de ofertas
```typescript
const result = await trpc.deals.triggerUpdate.useMutation();
```

#### `trpc.deals.toggleActive`
Ativa/desativa uma oferta manualmente
```typescript
await trpc.deals.toggleActive.useMutation({
  id: 1,
  active: false
});
```

## 🔄 Fluxo de Atualização Automática

1. **Job agendado** executa a cada 30 minutos
2. **Desativa ofertas expiradas** (data de partida já passou)
3. **Busca novos voos** via Amadeus API para rotas populares
4. **Scraping de cruzeiros** de todas as empresas configuradas
5. **Filtra ofertas** com desconto entre 50-90%
6. **Valida cada oferta** usando o sistema de validação
7. **Salva no banco** apenas ofertas validadas (score ≥ 60)
8. **Envia notificação** se houver ofertas com desconto acima de 70%
9. **Atualiza estatísticas** agregadas

## 🎨 Design e Estilo

- **Tema**: Claro (light mode)
- **Cores principais**:
  - Azul (`oklch(0.55 0.22 250)`) para voos
  - Verde (`oklch(0.65 0.18 145)`) para cruzeiros
- **Tipografia**: Sistema padrão (sans-serif)
- **Componentes**: shadcn/ui com TailwindCSS
- **Responsividade**: Mobile-first design

## 📦 Deploy

### Manus (Recomendado)
O projeto está configurado para deploy automático no Manus:
1. Salve um checkpoint no painel
2. Clique em "Publish" no Management UI
3. Configure domínio customizado se desejar

### Vercel (Alternativo)
Para deploy na Vercel:
1. Conecte o repositório GitHub
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

**Nota**: O Manus oferece hospedagem integrada com suporte a domínios customizados. Deploy em plataformas externas pode apresentar problemas de compatibilidade.

## 🔧 Manutenção

### Adicionar Novas Rotas de Voos
Edite `server/dealUpdater.ts` e adicione rotas no array:
```typescript
const routes = [
  { origin: "GRU", destination: "MIA", departureDate: "...", returnDate: "..." },
  // Adicione novas rotas aqui
];
```

### Adicionar Novos Scrapers de Cruzeiros
1. Crie função em `server/cruiseScraper.ts`
2. Adicione à função `scrapeAllCruiseDeals()`

### Ajustar Critérios de Validação
Edite as regras em `server/dealValidator.ts`:
- Altere pesos das penalizações
- Ajuste threshold de validação (padrão: 60)
- Adicione novas regras de validação

## 📊 Monitoramento

### Logs de Integração
Acesse o painel admin para visualizar:
- Status de cada execução (sucesso/erro)
- Número de ofertas encontradas
- Tempo de execução
- Detalhes de erros

### Estatísticas
Dashboard mostra em tempo real:
- Total de ofertas no sistema
- Ofertas ativas vs inativas
- Distribuição por tipo (voos/cruzeiros)
- Desconto médio
- Ofertas premium (>70% desconto)

## 🐛 Troubleshooting

### Erro de Autenticação Amadeus
- Verifique se `AMADEUS_API_KEY` e `AMADEUS_API_SECRET` estão configurados
- Execute o teste: `pnpm test server/amadeus.test.ts`

### Ofertas Não Aparecem
- Verifique se há ofertas ativas no banco: acesse o painel admin
- Force atualização manual via botão no painel admin
- Verifique logs de integração para erros

### Banco de Dados Não Conecta
- Verifique `DATABASE_URL` nas variáveis de ambiente
- Execute `pnpm db:push` para aplicar migrações

## 📄 Licença

MIT

## 👥 Suporte

Para dúvidas ou problemas, acesse o painel administrativo e verifique os logs de integração para diagnóstico.
