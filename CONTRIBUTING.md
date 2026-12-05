# Como contribuir

Obrigado por contribuir com o DOMUS Compras.

## Preparação

1. Instale Node.js 20 ou superior.
2. Instale pnpm 10 ou npm.
3. Instale as dependências com `pnpm install`.
4. Copie `.env.example` para `.env`.
5. Não adicione dados reais, bancos locais ou segredos ao Git.

## Antes de enviar uma alteração

Execute:

```bash
pnpm check
pnpm test
pnpm build
```

Também confira:

```bash
git diff --check
pnpm audit --prod
```

## Commits

Use mensagens objetivas, por exemplo:

- `feat: adiciona filtro por material`
- `fix: corrige gravação local`
- `docs: atualiza instruções de instalação`
- `chore: atualiza dependências`

## Pull requests

Descreva o problema resolvido, as alterações realizadas e como a mudança foi validada. Não inclua informações de clientes, fornecedores ou obras reais.
