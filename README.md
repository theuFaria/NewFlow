# New Flow Moda Fitness

Projeto voluntário de um site para a [New Flow Moda Fitness](https://www.instagram.com/newflowmodafitness/), desenvolvido para apresentar a loja e seus produtos, com integração ao GestãoClick, ERP utilizado pelo cliente.

**Site publicado:** [new-flow-omega.vercel.app](https://new-flow-omega.vercel.app)

O projeto ainda está em construção. A apresentação visual, os textos e as imagens são provisórios e não representam uma versão final aprovada pelo cliente. **Nenhuma imagem presente no projeto é considerada material oficial para o site.**

## Funcionalidades atuais

- Home responsiva com apresentação da marca, destaques, galeria de looks e mapa de localização.
- Navegação e rodapé compartilhados entre as páginas.
- **Catálogo** com os produtos escolhidos pelo cliente em um arquivo CSV, segmentados em moda fitness e moda íntima a partir dos grupos do GestãoClick.
- **Página de produto** com fotos, seleção de cor, tamanho e quantidade, e informações vindas do ERP.
- **Carrinho de compras** em painel lateral, com contador na barra de navegação, alteração de quantidade e remoção de itens. O carrinho fica salvo no navegador (`localStorage`).
- Cliente HTTP para comunicação com a API do GestãoClick, com retentativa em caso de falha e cache das consultas.
- Tipos e mapeadores para adaptar os dados do ERP (produtos, grades de variações e grupos) ao site.

- **Estoque unificado** das duas lojas (NewFlow e Intimidade) por variação: só aparece o que tem saldo, e combinações esgotadas ficam marcadas como indisponíveis.
- **Página de finalização** (`/pagamento`) com dados do comprador (nome, telefone, CPF e e-mail validados, inclusive o domínio do e-mail), escolha entre **envio** (CEP com preenchimento automático do endereço e **frete cotado no Melhor Envio**) e **retirada na loja**. O servidor confere preço e estoque no GestãoClick antes de seguir.

**Ainda não há pagamento nem criação do pedido.** O botão "Continuar para o pagamento" apenas valida os dados e confere o carrinho; a escolha do método de pagamento e o pedido ainda serão implementados.

## Páginas

| Rota                | Conteúdo                                              |
| :------------------ | :---------------------------------------------------- |
| `/inicio`           | Apresentação da marca                                 |
| `/` e `/catalogo`   | Catálogo de produtos                                  |
| `/produto/[codigo]` | Página do produto, pelo código interno do GestãoClick |
| `/pagamento`        | Finalização: dados do comprador, entrega e resumo     |

## Escolha dos produtos do catálogo

Por enquanto, os produtos exibidos são definidos manualmente em `data/produtos.csv`, abordagem aceita pelo cliente como etapa inicial. O arquivo usa `;` como separador e a primeira coluna é o `codigo_interno` do produto no GestãoClick:

```csv
codigo_interno;nome
5208;produto de exemplo
```

Os dados de cada produto (preço, estoque, fotos, cores e tamanhos) são buscados no GestãoClick. Produtos que não forem encontrados são ignorados e registrados no log do servidor. O catálogo fica em cache por 15 minutos e a página de produto por 3 minutos (a conferência na compra não usa cache), então alterações no ERP ou no CSV podem levar esse tempo para aparecer.

## Tecnologias

- Next.js com App Router, React e TypeScript.
- CSS, CSS Modules e Tailwind CSS.
- Fonte Poppins carregada com `next/font/google`.
- Otimização de imagens com `next/image`.
- Ícones com `lucide-react`.
- Leitura do CSV com `csv-parse`.
- API do GestãoClick.

## Credenciais e conteúdo

As credenciais são carregadas por variáveis de ambiente. O arquivo `.env.local` e os scripts locais chamados `teste.ts` não são incluídos no GitHub.

### Frete (Melhor Envio)

O frete do envio é cotado no Melhor Envio (`lib/frete/melhorEnvio.ts`); a retirada na loja não tem frete. Variáveis de ambiente em `.env.local`:

| Variável | O que é |
| --- | --- |
| `MELHORENVIO_URL` | `https://sandbox.melhorenvio.com.br` (testes) ou `https://melhorenvio.com.br` |
| `MELHORENVIO_TOKEN` | token OAuth com a permissão `shipping-calculate` (vale 30 dias) |
| `MELHORENVIO_CONTATO` | e-mail de contato técnico, exigido no cabeçalho `User-Agent` |
| `FRETE_CEP_ORIGEM` | CEP da loja |
| `FRETE_PESO_ITEM_KG`, `FRETE_LARGURA_CM`, `FRETE_ALTURA_CM`, `FRETE_COMPRIMENTO_CM` | pacote padrão de uma unidade (os produtos do GestãoClick não têm peso e medidas) |

Para gerar o `MELHORENVIO_TOKEN` pela primeira vez (e a cada 30 dias, até o token ser renovado automaticamente), defina também `MELHORENVIO_CLIENT_ID`, `MELHORENVIO_CLIENT_SECRET` e `MELHORENVIO_REDIRECT_URI` (idêntica à cadastrada no aplicativo, terminando em `/api/melhorenvio/callback`), ligue `MELHORENVIO_AUTORIZACAO=ligada`, abra `/api/melhorenvio/autorizar`, autorize e copie os tokens exibidos. Depois desligue a variável: sem ela as duas rotas respondem 404.

O servidor cota de novo ao enviar o formulário e recusa uma opção de frete que não esteja na cotação.

Este código é de uso exclusivo da New Flow Moda Fitness. Não é autorizado o uso, a cópia ou a redistribuição do código ou dos materiais visuais por terceiros.
