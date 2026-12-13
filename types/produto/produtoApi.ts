export type ProdutoApi = {
  id: string;
  nome: string;
  codigo_interno: string;
  possui_variacao: "1" | "0";
  /** "1" = ativo, "0" = inativo (a listagem traz os dois). */
  ativo: string;
  grupo_id: string;
  nome_grupo: string;
  estoque: number;
  /**
   * Preço da primeira tabela de preço; em produto cuja variação tem preço
   * próprio, é o da última variação. Para o preço de cada variação, use
   * `variacoes[].variacao.valores`.
   */
  valor_venda: string;
  valores: ValorTabela[];
  fotos: [];
  atributos: [];
  variacoes: variacao[];
};

/** Preço do produto ou da variação numa tabela de preço (Varejo, Atacado...). */
export type ValorTabela = {
  tipo_id: string;
  nome_tipo: string;
  valor_venda: string;
};

type variacao = {
  variacao: {
    id: string;
    variacao_api_id: string;
    codigo: string;
    nome: string;
    estoque: number | string;
    valores: ValorTabela[];
  };
};
