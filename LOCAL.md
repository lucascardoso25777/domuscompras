# DOMUS Compras em rede local

A versão atual possui um modo compartilhado para atender às restrições do desafio. Um computador da DOMUS funciona como servidor central; os demais computadores acessam o sistema pelo navegador usando o endereço IP desse computador. Os dados ficam em um banco SQLite dentro da pasta local configurada, sem nuvem, sem banco corporativo e sem login individual.

## Arquitetura

```text
Computador central da DOMUS
  ├─ servidor Node/Express na porta 3000
  └─ data/domus.sqlite
          │ rede local (Wi-Fi ou cabo)
          ├─ Computador do compras: http://IP-DO-SERVIDOR:3000
          ├─ Computador da obra:      http://IP-DO-SERVIDOR:3000
          └─ Computador da gestão:    http://IP-DO-SERVIDOR:3000
```

A aplicação continua funcionando sem internet. Ela precisa apenas que os computadores estejam conectados à mesma rede interna. Caso o servidor local fique temporariamente indisponível, o navegador mantém uma cópia de contingência no próprio computador e indica isso no topo da tela.

## Como iniciar no computador central

1. Instale Node.js 20 ou superior no computador que ficará ligado durante o expediente.
2. Copie o projeto para uma pasta, por exemplo `C:\DOMUS\domuscompras`.
3. Abra o terminal nessa pasta e execute `pnpm install` ou `npm install`.
4. Defina `PORT=3000` e, se desejar, `DOMUS_DATA_DIR=C:/DOMUS/dados` no arquivo `.env`.
5. Inicie o sistema com `pnpm dev` para uso durante o desenvolvimento ou `pnpm build` e depois `pnpm start` para operação normal.
6. Descubra o IPv4 do computador central com `ipconfig` no Windows ou `ip addr` no Linux.
7. Nos demais computadores, abra `http://IP-DO-SERVIDOR:3000`.

O servidor já escuta em `0.0.0.0`, portanto aceita conexões da rede local. Se o Windows Firewall perguntar, permita o Node.js somente em redes privadas. Não é necessário abrir a porta para a internet.

## Backup

O banco fica em `data/domus.sqlite` ou no caminho definido por `DOMUS_DATA_DIR`. Para criar uma cópia, execute:

```bash
pnpm backup:local
```

O backup será salvo na subpasta `backups`. Recomenda-se copiar essa pasta para um pendrive ou outro computador ao final do expediente. O arquivo SQLite não deve ser enviado para o repositório Git.

## Observações do desafio

Esta implementação não usa login individual, não emite notas fiscais, não se conecta ao banco da empresa e não depende de armazenamento em nuvem. A sincronização compartilhada ocorre apenas pela rede local, com os dados mantidos no computador central.
