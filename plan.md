# DOMUS Compras — plano de implementação

## Escopo

A primeira versão resolve o problema central da DOMUS: saber o que foi solicitado, para qual obra, com qual fornecedor, por qual valor e em que etapa está. O produto será um painel web responsivo em português do Brasil, local-first, sem autenticação individual, sem emissão de NF e sem integração bancária nesta etapa.

## Arquitetura

- **Frontend:** React + TypeScript + Vite, usando a estrutura do template Webdev.
- **Persistência compartilhada:** SQLite local no computador central, acessado por uma API Express na rede interna; `localStorage` permanece somente como contingência temporária quando o servidor não estiver disponível.
- **Modelo de dados:** compras, obras e fornecedores são armazenados em um estado JSON versionado dentro da tabela SQLite `app_state`; compras possuem item, quantidade, unidade, prioridade, datas, obra, fornecedor, status e observações.
- **Relatórios:** cálculo no cliente e exportação CSV compatível com Excel.
- **Servidor local:** o processo Node escuta em `0.0.0.0`, sem depender de nuvem, login individual, banco corporativo ou internet contínua. O arquivo de dados fica fora do Git e possui comando de backup.

## Estrutura do projeto

- `client/src/pages/Home.tsx`: dashboard, tabelas, filtros, modais e regras de interação do MVP.
- `client/src/index.css`: identidade visual, layout responsivo, estados, cartões e tabela.
- `public/manus-routes.json`: manifesto da rota principal.
- `plan.md` e `TODO.md`: decisões e critérios de produto.

## Design aprovado

### Estilos considerados

- **Painel operacional editorial** (0,07): navegação lateral, tipografia forte, cartões claros e acentos azul-cobalto.
- **Industrial utilitário** (0,05): tons grafite, tabelas densas e linguagem de chão de obra.
- **Minimalismo financeiro** (0,03): branco, cinza e verde com foco em números.

### Escolha: Painel operacional editorial

**Design Movement:** dashboards internos contemporâneos inspirados em sistemas de operações e procurement, com organização editorial e contraste de sinalização.

**Core Principles:** clareza antes de decoração; status legíveis em um segundo; ações curtas e previsíveis; densidade confortável para uso diário.

**Color Philosophy:** azul-cobalto é a assinatura de confiança e coordenação; fundo marfim reduz a sensação fria de software administrativo; âmbar e coral aparecem apenas como sinais de atenção; verde fica reservado para conclusões.

**Layout Paradigm:** trilho lateral persistente e área de trabalho assimétrica: resumo e alertas na primeira dobra, fluxo de compras abaixo, com filtros ancorados no contexto.

**Signature Elements:** marca DOMUS em bloco azul; cartões com borda lateral de status; faixas de progresso e etiquetas de prioridade com cores semânticas.

**Interaction Philosophy:** cada ação relevante fica a no máximo dois cliques; criar compra abre um formulário focado; filtros não escondem o contexto e o estado salvo permanece após recarregar.

**Animation:** transições discretas de 160–220 ms para cartões, modais e estados; nenhuma animação contínua que distraia quem trabalha com dados.

**Typography System:** Inter para interface e números, com títulos em peso 750 e labels em caixa alta com espaçamento amplo. O desenho privilegia leitura rápida em monitores de escritório.

**Brand Essence:** o centro de controle das compras da DOMUS — prático, rastreável e feito para a obra.

**Brand Voice:** direto, calmo e operacional. Exemplos: “Veja o que precisa de atenção hoje.” e “Registre a compra antes que ela vire atraso.”

**Wordmark & Logo:** bloco azul com monograma “D” em negativo e palavra DOMUS ao lado; a marca também funciona reduzida como um quadrado com o monograma.

**Signature Brand Color:** azul-cobalto `#2457D6`.

## Entrega incremental

1. Implementar dashboard, navegação, compras e persistência local.
2. Implementar cadastros simples de obras e fornecedores.
3. Implementar filtros, modal de edição, alertas de atraso e CSV.
4. Validar build, diagnósticos e fluxo visual no Preview.
