# Travel Deals Tracker - TODO

## Banco de Dados e Schema
- [x] Criar tabela de ofertas (deals) com campos: id, tipo (voo/cruzeiro), origem, destino, preço original, preço atual, desconto %, link oficial, companhia, data partida, data retorno, validado, ativo, criado em, atualizado em
- [x] Criar tabela de histórico de preços para validação
- [x] Criar tabela de logs de scraping/API para monitoramento
- [x] Criar tabela de estatísticas de ofertas

## Integração Amadeus API
- [x] Solicitar credenciais da API Amadeus ao usuário
- [x] Implementar autenticação OAuth2 com Amadeus
- [x] Criar função de busca de ofertas de voos
- [x] Implementar sistema de cache para reduzir chamadas à API
- [x] Criar helper para processar e normalizar dados da API

## Sistema de Scraping de Cruzeiros
- [x] Implementar scraper para Carnival Cruise Line
- [x] Implementar scraper para Royal Caribbean
- [x] Implementar scraper para MSC Cruises
- [x] Implementar scraper para Disney Cruise Line
- [x] Criar sistema de rotação de user agents
- [x] Implementar tratamento de erros e retry logic

## Validador de Ofertas
- [x] Criar função de validação comparando com histórico de preços
- [x] Implementar verificação de disponibilidade real
- [x] Criar sistema de pontuação de confiabilidade
- [x] Filtrar apenas ofertas com desconto entre 50-90%
- [x] Implementar verificação de links oficiais

## Sistema de Atualização Automática
- [x] Criar job agendado que executa a cada 30 minutos
- [x] Implementar lógica de atualização de ofertas existentes
- [x] Criar sistema de desativação de ofertas expiradas
- [x] Implementar logs de execução dos jobs

## Sistema de Notificações
- [x] Implementar notificação ao owner para ofertas com desconto > 70%
- [x] Criar template de notificação com detalhes da oferta
- [x] Implementar debounce para evitar spam de notificações

## Interface Pública de Ofertas
- [x] Criar página inicial (landing page) com hero section
- [x] Implementar listagem de ofertas com cards visuais
- [x] Criar filtros por origem, destino, data, tipo e faixa de desconto
- [x] Implementar ordenação por desconto, preço e data
- [x] Criar página de detalhes de oferta individual
- [x] Implementar responsividade mobile
- [x] Adicionar loading states e empty states

## Painel Administrativo
- [x] Criar layout de dashboard com sidebar
- [x] Implementar página de visão geral com estatísticas
- [x] Criar página de monitoramento de integrações (status API/scrapers)
- [x] Implementar visualização de logs de validação
- [x] Criar gráficos de ofertas por tipo, desconto e período
- [x] Implementar controle manual de ativação/desativação de ofertas
- [ ] Adicionar página de configurações

## Testes
- [x] Criar testes para integração Amadeus API
- [x] Criar testes para validador de ofertas
- [x] Criar testes para sistema de cache
- [x] Criar testes para job de atualização automática
- [x] Criar testes para sistema de notificações

## Design e Estilo
- [ ] Definir paleta de cores (tema claro/escuro)
- [ ] Escolher tipografia e adicionar Google Fonts
- [ ] Criar design system consistente
- [ ] Implementar animações e micro-interações

## Deploy e Documentação
- [ ] Criar README.md com instruções de configuração
- [ ] Documentar variáveis de ambiente necessárias
- [ ] Documentar estrutura do banco de dados
- [ ] Criar guia de uso da plataforma
- [ ] Salvar checkpoint final
- [ ] Criar repositório no GitHub
- [ ] Fazer deploy na Vercel
