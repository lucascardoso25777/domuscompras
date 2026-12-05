# DOMUS Compras

Dashboard local para acompanhar compras, materiais, fornecedores e obras da DOMUS, uma empresa de construção de chalés, residências e condomínios.

> Projeto acadêmico e protótipo operacional. O sistema foi desenhado para funcionar em uma rede interna, sem depender de internet, nuvem ou inteligência artificial para as funções principais.

## Visão geral

O DOMUS Compras centraliza o ciclo de aquisição de materiais:

- Obras e responsáveis;
- Materiais necessários por obra;
- Solicitações de compra;
- Fornecedores e desempenho;
- Prioridades, prazos e status;
- Gastos por obra e fornecedor;
- Controle físico e digital do recebimento.

## Principais recursos

- Dashboard com indicadores e alertas;
- Cadastro, edição e exclusão de obras, fornecedores, compras e materiais;
- Busca e filtros por obra, fornecedor, prioridade e situação;
- Gráficos de gastos e acompanhamento de fornecedores;
- Status de materiais: faltando, solicitado, comprado, em transporte e recebido;
- Impressão e apoio às folhas físicas por obra;
- Persistência em SQLite local;
- Operação compartilhada pela rede local;
- Fallback no navegador quando o servidor local estiver temporariamente indisponível.

## Arquitetura

```text
Navegador dos usuários
        │ HTTP na rede interna
        ▼
Servidor Node.js + Express
        │
        ▼
SQLite local (data/domus.sqlite)
```

O frontend usa React, TypeScript/TSX, Vite, Tailwind CSS e Recharts. O backend usa Node.js, Express e better-sqlite3. O banco local fica no computador central da DOMUS e pode ser acessado pelos demais computadores da mesma rede.

## Requisitos

- Node.js 20 ou superior;
- pnpm 10 ou npm;
- Windows, Linux ou macOS;
- Para uso compartilhado, uma rede local privada.

## Instalação

```bash
pnpm install
cp .env.example .env
```

No Windows, copie manualmente `.env.example` para `.env` caso o comando `cp` não esteja disponível.

O arquivo `.env` é ignorado pelo Git e não deve ser enviado ao GitHub. Use `.env.example` como referência, sem colocar senhas ou chaves reais no repositório.

## Execução

Desenvolvimento:

```bash
pnpm dev
```

Build e execução de produção:

```bash
pnpm build
pnpm start
```

Verificação de tipos e testes:

```bash
pnpm check
pnpm test
```

Backup do banco local:

```bash
pnpm backup:local
```

## Uso em rede local

1. Inicie o servidor no computador central.
2. Descubra o endereço IP desse computador.
3. Nos demais computadores, abra `http://IP-DO-SERVIDOR:3000`.
4. Mantenha o computador central ligado durante o uso compartilhado.

O sistema não precisa de internet para o fluxo principal. Se o servidor local estiver temporariamente indisponível, o navegador mantém uma cópia de contingência, mas o SQLite do computador central continua sendo a fonte principal dos dados.

## Organização do código

- `client/`: frontend React, páginas, componentes e estilos;
- `server/`: servidor Express, persistência local e rotas;
- `shared/`: tipos e contratos compartilhados;
- `drizzle/`: estrutura legada de banco e migrações do template;
- `scripts/`: scripts de operação e backup;
- `.env.example`: modelo seguro de configuração local.

## Segurança

- Nunca versione `.env`, bancos SQLite, backups ou chaves privadas;
- Use `.env.example` somente com nomes de variáveis e valores demonstrativos;
- Restrinja o acesso do servidor à rede privada da empresa;
- Faça backups regulares do arquivo SQLite;
- Consulte [SECURITY.md](SECURITY.md) para reportar problemas;
- Consulte [CONTRIBUTING.md](CONTRIBUTING.md) antes de propor mudanças.

## Licença

Este projeto é distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).
