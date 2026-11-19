# DOMUS Compras — resultados

- [x] **Dashboard operacional em português:** exibe compras em aberto, aguardando aprovação, atrasadas, entregas previstas e valor total comprado; também mostra alertas, próximas entregas e resumo por etapa.
- [x] **Dashboard orientado à decisão:** apresenta a faixa “Visão de hoje” com obras ativas, entregas em 48h e compras abertas; destaca prioridades de aprovação/atraso e oferece atalhos para nova compra, lista de compras e relatórios.
- [x] **Análise de gastos:** mostra gráfico de barras por obra e gráfico de rosca por status, com valores calculados dos registros atuais, legenda percentual, tooltip e layout responsivo.
- [x] **Análise de fornecedores:** compara fornecedores em gráficos de ranking e pedidos versus recebimentos; calcula score com avaliação, percentual recebido e entregas no prazo; exibe valor movimentado, pedidos, recebimentos, pontualidade e o fornecedor de melhor desempenho.
- [x] **Edição e exclusão de registros:** permite editar e excluir solicitações, obras e fornecedores; solicita confirmação antes de excluir, oferece uma confirmação reforçada quando há solicitações vinculadas, preserva o nome no histórico das compras e atualiza referências quando um nome é alterado.
- [x] **Materiais por obra:** mantém uma lista planejada de materiais por obra, com quantidade, unidade, prazo e situação; permite pesquisar por material/obra, filtrar por situação, identificar faltantes e adicionar, editar ou excluir itens.
- [x] **Cadastro de obras:** permite consultar obras da DOMUS e adicionar uma nova obra com nome, endereço, responsável e status.
- [x] **Cadastro de fornecedores:** permite consultar fornecedores e adicionar fornecedor com contato, cidade, categoria e avaliação básica.
- [x] **Registro de solicitações e compras:** permite criar e editar uma compra vinculada a obra e fornecedor, com descrição, quantidade, unidade, prioridade, datas, valor e observações.
- [x] **Fluxo de status:** permite acompanhar e alterar o status entre Solicitada, Em cotação, Aguardando aprovação, Aprovada, Comprada, Em transporte, Recebida e Cancelada.
- [x] **Busca e filtros:** filtra compras por texto, obra, fornecedor, status, prioridade e período da solicitação.
- [x] **Relatório consolidado:** exibe referência do período, totais por obra, status e fornecedor, além de indicadores gerais.
- [x] **Exportação CSV:** exporta os registros de compras e o relatório para arquivo CSV compatível com Excel.
- [x] **Operação local compartilhada:** servidor central escuta na rede interna, salva os dados em `data/domus.sqlite`, atende vários navegadores pelo IP local, não exige nuvem/login/NF/banco corporativo e mantém fallback temporário no navegador.
- [x] **Integração Supabase preparada:** mapeia obras, fornecedores, compras e materiais para tabelas PostgreSQL normalizadas, com CRUD via API Supabase, chaves estrangeiras, timestamps, RLS, seed atual e fallback automático para SQLite até o SQL ser executado.
- [x] **Backup local:** o comando `pnpm backup:local` cria cópias versionadas do SQLite na subpasta `data/backups`.
- [x] **Responsividade e validação:** oferece layout utilizável em desktop e telas menores; `pnpm check`, `pnpm test` e `pnpm build` passaram.
