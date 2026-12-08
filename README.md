# New Flow Moda Fitness

Projeto voluntário de um site para a [New Flow Moda Fitness](https://www.instagram.com/newflowmodafitness/), desenvolvido para apresentar a loja e seus produtos, com integração ao GestãoClick, ERP utilizado pelo cliente.

O projeto ainda está em construção. A apresentação visual, os textos e as imagens são provisórios e não representam uma versão final aprovada pelo cliente. **Nenhuma imagem presente no projeto é considerada material oficial para o site.**

## Funcionalidades atuais

- Home responsiva com apresentação da marca, destaques, galeria de looks e mapa de localização.
- Navegação e rodapé compartilhados entre as páginas.
- **Catálogo** com os produtos escolhidos pelo cliente em um arquivo CSV, segmentados em moda fitness e moda íntima a partir dos grupos do GestãoClick.
- **Página de produto** com fotos, seleção de cor, tamanho e quantidade, e informações vindas do ERP.
- **Carrinho de compras** em painel lateral, com contador na barra de navegação, alteração de quantidade e remoção de itens. O carrinho fica salvo no navegador (`localStorage`).
- Cliente HTTP para comunicação com a API do GestãoClick, com retentativa em caso de falha e cache das consultas.
- Tipos e mapeadores para adaptar os dados do ERP (produtos, grades de variações e grupos) ao site.

**Ainda não há finalização de compra, checkout ou pagamento pelo site.** O botão "Finalizar Compra" do carrinho ainda não executa nenhuma ação, e o carrinho não é enviado ao ERP.

## Páginas

| Rota                | Conteúdo                                              |
| :------------------ | :---------------------------------------------------- |
| `/inicio`           | Apresentação da marca                                 |
| `/` e `/catalogo`   | Catálogo de produtos                                  |
| `/produto/[codigo]` | Página do produto, pelo código interno do GestãoClick |

## Escolha dos produtos do catálogo

Por enquanto, os produtos exibidos são definidos manualmente em `data/produtos.csv`, abordagem aceita pelo cliente como etapa inicial. O arquivo usa `;` como separador e a primeira coluna é o `codigo_interno` do produto no GestãoClick:

```csv
codigo_interno;nome
5208;produto de exemplo
```

Os dados de cada produto (preço, estoque, fotos, cores e tamanhos) são buscados no GestãoClick. Produtos que não forem encontrados são ignorados e registrados no log do servidor. O catálogo fica em cache por 30 minutos e a página de produto por 10 minutos, então alterações no ERP ou no CSV podem levar esse tempo para aparecer.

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

Este código é de uso exclusivo da New Flow Moda Fitness. Não é autorizado o uso, a cópia ou a redistribuição do código ou dos materiais visuais por terceiros.
