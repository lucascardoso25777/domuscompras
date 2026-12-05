# Política de segurança

## Proteção de segredos

Nunca envie para o GitHub:

- Arquivos `.env` reais;
- Senhas, tokens ou chaves privadas;
- Bancos SQLite de produção;
- Backups com dados reais;
- Logs que contenham dados sensíveis.

O repositório mantém apenas `.env.example`, com nomes de variáveis e valores vazios ou demonstrativos.

## Operação recomendada

- Execute o servidor somente em rede privada;
- Restrinja a porta do sistema no firewall;
- Faça backups regulares do SQLite;
- Não reutilize chaves de teste em produção;
- Atualize as dependências com `pnpm audit` e valide com `pnpm check`, `pnpm test` e `pnpm build`.

## Reporte responsável

Se encontrar uma vulnerabilidade, não publique detalhes sensíveis em uma issue pública. Entre em contato com os mantenedores do projeto informando:

- Descrição do problema;
- Passos para reproduzir;
- Impacto estimado;
- Versão afetada;
- Sugestão de correção, se disponível.

Não inclua dados reais de obras, fornecedores ou compras no reporte.
