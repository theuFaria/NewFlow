"use client";

import ProductDetails from "./ProductDetails";
import BuyProduct from "./BuyProduct";
import AvisoTopo from "../ui/AvisoTopo";
import { Produto } from "@/types/produto/produto";
import { useCallback, useState } from "react";
import { ItemCart } from "@/types/carrinho/ItemCart";

type Props = {
  produto: Produto;
};

export default function SelecaoProduto({ produto }: Props) {
  const [quantidade, setQuantidade] = useState(1);
  // Nada vem escolhido: o cliente precisa selecionar cor e tamanho.
  const [corEscolhida, setCorEscolhida] = useState<string | null>(null);
  const [tamanhoEscolhido, setTamanhoEscolhido] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);

  // `variacoes` traz todas as combinações cadastradas (mesmo esgotadas). Uma
  // combinação que não está na lista não existe e nunca é mostrada; uma que
  // está, com estoque 0, aparece como indisponível.
  const variacoes = produto.variacoes;
  const temCores = variacoes.some((v) => v.cor);
  const temTamanhos = variacoes.some((v) => v.tamanho);

  const coresUnicas = variacoes.flatMap((v) => (v.cor ? [v.cor] : [])).filter(
    (cor, i, todas) => todas.findIndex((c) => c.id === cor.id) === i,
  );
  const cores = coresUnicas.map((cor) => ({
    cor,
    disponivel: variacoes.some((v) => v.cor?.id === cor.id && v.estoque > 0),
  }));

  // Com cor escolhida, só os tamanhos que existem nela; sem cor, todos.
  const doEscopo = variacoes.filter(
    (v) => corEscolhida === null || v.cor?.id === corEscolhida,
  );
  const nomesTamanhos = doEscopo
    .flatMap((v) => (v.tamanho ? [v.tamanho] : []))
    .filter((t, i, todos) => todos.indexOf(t) === i);
  const tamanhos = nomesTamanhos.map((nome) => ({
    nome,
    disponivel: doEscopo.some((v) => v.tamanho === nome && v.estoque > 0),
  }));

  // Trocar de cor pode tornar o tamanho escolhido inexistente: ele sai da seleção.
  const tamanho =
    tamanhoEscolhido && nomesTamanhos.includes(tamanhoEscolhido)
      ? tamanhoEscolhido
      : null;

  const faltaCor = temCores && corEscolhida === null;
  const faltaTamanho = temTamanhos && tamanho === null;
  const selecaoCompleta = !faltaCor && !faltaTamanho;

  const variacao = selecaoCompleta
    ? variacoes.find(
        (v) =>
          (!temCores || v.cor?.id === corEscolhida) &&
          (!temTamanhos || v.tamanho === tamanho),
      )
    : undefined;
  // Sem variações cadastradas, vale o estoque do próprio produto.
  const semVariacoes = variacoes.length === 0;
  const disponivel = semVariacoes ? produto.estoque : (variacao?.estoque ?? 0);
  const indisponivel = selecaoCompleta && disponivel <= 0;
  const quantidadeValida = Math.min(Math.max(1, quantidade), Math.max(1, disponivel));
  // Variações podem ter preços diferentes: vale o da escolhida.
  const valor = variacao?.valor ?? produto.valor;

  function avisarFalta() {
    if (faltaCor && faltaTamanho) setAviso("Selecione a cor e o tamanho.");
    else if (faltaCor) setAviso("Selecione a cor.");
    else setAviso("Selecione o tamanho.");
  }

  const item: ItemCart | null =
    selecaoCompleta && !indisponivel
      ? {
          id: `${produto.id}|${variacao?.id ?? ""}`,
          nome: produto.nome,
          imagem: produto.fotos[0],
          cor: variacao?.cor?.nome,
          tamanho: variacao?.tamanho,
          quantidade: quantidadeValida,
          valor,
          codigoProduto: produto.codigo_interno,
          variacaoId: variacao?.id,
          estoque: disponivel,
        }
      : null;

  return (
    <div className="flex flex-col gap-5">
      {aviso && <AvisoTopo mensagem={aviso} aoFechar={fecharAviso} />}
      <ProductDetails
        produto={produto}
        valor={valor}
        cores={temCores ? cores : []}
        tamanhos={temTamanhos ? tamanhos : []}
        corId={corEscolhida}
        tamanho={tamanho}
        aoAlterarCor={setCorEscolhida}
        aoAlterarTamanho={setTamanhoEscolhido}
      />
      {produto.estoque <= 0 ? (
        <p
          role="status"
          className="rounded-md border border-border bg-red-50 shadow p-4 text-sm font-semibold"
        >
          Produto esgotado.
        </p>
      ) : (
        <BuyProduct
          quantidade={quantidadeValida}
          maximo={disponivel}
          aoAlterar={setQuantidade}
          produtoSelecionado={item}
          indisponivel={indisponivel}
          aoFaltarSelecao={avisarFalta}
        />
      )}
    </div>
  );
}
