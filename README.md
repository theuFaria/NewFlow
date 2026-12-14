# New Flow Moda Fitness

Criação da Loja Online da [New Flow Moda Fitness](https://www.instagram.com/newflowmodafitness/). 

**Site publicado:** [New flow](https://new-flow-omega.vercel.app)

O projeto ainda está em construção. A apresentação visual, os textos e as imagens são provisórios e não representam uma versão final aprovada pelo cliente. **Nenhuma imagem presente no projeto é considerada material oficial para o site.**

## Funcionalidades atuais

- Barra de navegação e rodapé. A página de finalização usa uma barra própria, com o retorno ao catálogo.
- **Catálogo** com os produtos escolhidos pelo cliente em um arquivo CSV.
- **Página de produto** com fotos, seleção de cor, tamanho e quantidade, e informações vindas do ERP, incluindo a classificação em moda fitness ou moda íntima. O catálogo ainda não é separado nem filtrado por essa classificação.
- **Carrinho de compras** em painel lateral, com contador na barra de navegação, alteração de quantidade e remoção de itens. O carrinho fica salvo no navegador (`localStorage`).
- Cliente HTTP para comunicação com a API do ERP, com retentativa em caso de falha e cache das consultas.
- Tipos e mapeadores para adaptar os dados do ERP (produtos, grades de variações e grupos) ao site.
- **Produtos esgotados** continuam no catálogo, depois dos disponíveis e com a etiqueta "Esgotado", e a página deles abre somente para consulta. Produtos desativados no banco de dados do ERP não aparecem.
- **Página de finalização** (`/pagamento`) com dados do comprador (nome, telefone, CPF e e-mail validados, inclusive o domínio do e-mail), escolha entre **envio** (CEP com preenchimento automático do endereço e **frete cotado no Melhor Envio**) e **retirada na loja**. O servidor confere preço e estoque no GestãoClick antes de seguir.
- **Criação do pedido**: ao confirmar, o pedido é registrado no banco de dados, o cliente é cadastrado no GestãoClick (ou reaproveitado pelo CPF) e uma venda é criada na loja NewFlow com a situação "aguardando pagamento".

**Ainda não há pagamento.** O pedido para em "aguardando pagamento": a escolha do método, o gateway e a confirmação automática do pagamento ainda serão implementados.

## Páginas

| Rota                | Conteúdo                                              |
| :------------------ | :---------------------------------------------------- |
| `/catalogo`         | Catálogo de produtos                                  |
| `/produto/[codigo]` | Página do produto, pelo código interno do GestãoClick |
| `/pagamento`        | Finalização: dados do comprador, entrega e resumo     |

## Tecnologias

- Next.js com App Router, React e TypeScript.
- CSS, CSS Modules e Tailwind CSS.
- Otimização de imagens com `next/image`.
- Ícones com `lucide-react`.
- Leitura do CSV com `csv-parse`.
- Validação de formulários com `zod` e `@brazilian-utils/brazilian-utils` (CPF, telefone e CEP).
- Banco de dados PostgreSQL no Neon, acessado com Drizzle ORM.
- API do GestãoClick e API do Melhor Envio.

## Credenciais e conteúdo

As credenciais são carregadas por variáveis de ambiente. O arquivo `.env.local` e os scripts locais chamados `teste.ts` não são incluídos no GitHub.

## Pedidos e banco de dados

Os pedidos ficam num banco PostgreSQL (Neon), definido em `lib/db/schema.ts`. O banco guarda só o que o GestãoClick não resolve: o número do pedido e a ligação entre o pedido, o cliente e a venda. Produtos, estoque e o cadastro do cliente (CPF incluído) continuam no GestãoClick.

- **`pedidos`**: número (a partir de 100000, usado como código da venda no GestãoClick), situação (`criando`, `aguardando_pagamento` ou `falhou`; `pago` e `cancelado` estão previstas para quando houver pagamento), e-mail, tipo de entrega, valores, itens conferidos e os ids do cliente e da venda. Há um campo reservado para o id do pagamento.
- **`eventos_pagamento`**: tabela reservada para os avisos do gateway de pagamento. Ainda não é usada.

Se o cadastro do cliente ou a criação da venda falhar, o pedido fica como `falhou`, com a mensagem de erro, na qual o CPF não é registrado por este código. O e-mail do comprador fica guardado no pedido. Antes de desistir, o servidor confere se a venda chegou a ser criada, para não duplicá-la.

As alterações no banco são versionadas em `drizzle/`. Depois de mudar `lib/db/schema.ts`, gere a migração com `npm run db:generate` e aplique com `npm run db:migrate`, no banco local e no usado pela Vercel.

## Licença

Este código é de uso exclusivo da New Flow Moda Fitness. Não é autorizado o uso, a cópia ou a redistribuição do código ou dos materiais visuais por terceiros.
