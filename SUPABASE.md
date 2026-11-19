# DOMUS Compras + Supabase

O dashboard agora tenta usar o PostgreSQL do Supabase para leitura e gravação das obras, fornecedores, compras e materiais. Se o Supabase estiver indisponível ou ainda sem o esquema, o servidor continua usando o SQLite local como fallback.

## Ativar o banco

1. Abra o projeto Supabase configurado em `SUPABASE_URL`.
2. Acesse **SQL Editor**.
3. Execute o arquivo `supabase/schema-and-seed.sql` inteiro.
4. Reinicie o servidor do DOMUS.
5. Confira o indicador no topo: ele deve mostrar **Supabase · PostgreSQL**.

O script cria as tabelas `obras`, `fornecedores`, `compras` e `materiais`, chaves estrangeiras, timestamps, gatilhos de `updated_at`, RLS e os dados atuais do dashboard.

## Segurança

O dashboard atual ainda não possui tela de login. Por isso, o script aplica RLS e permite `anon` e `authenticated` nas quatro tabelas para manter o sistema utilizável sem login. Antes de colocar dados sensíveis em produção, habilite autenticação e substitua essas políticas por regras baseadas em `auth.uid()` ou por uma tabela de membros da empresa.

A chave pública pode ficar no ambiente do servidor. Nunca publique uma chave `service_role` no frontend ou no Git.

## Sincronização

As ações de criar, editar e excluir continuam usando as mesmas telas. O backend converte o estado da interface para as tabelas normalizadas do Supabase, preserva as relações por chave estrangeira e remove registros excluídos. O cache local do navegador e o SQLite permanecem como fallback operacional.
