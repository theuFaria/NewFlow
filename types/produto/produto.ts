import type { SegmentoProduto } from "./grupo";

export type CorProduto = {
  id: string;
  nome: string;
  hex: string;
};

/** Uma combinação de gênero, cor e tamanho, com o estoque dela. */
export type VariacaoProduto = {
  /** `variacao_api_id` do ERP; é o mesmo nas duas lojas. */
  id: string;
  codigo: string;
  cor?: CorProduto;
  tamanho?: string;
  /** Unidades à venda; 0 = cadastrada, mas esgotada. */
  estoque: number;
};

export type Produto = {
  id: string;
  nome: string;
  valor: number;
  /**
   * Unidades à venda. Em `Produto` já unificado é a soma das duas lojas (nunca
   * negativa); no que vem direto de uma loja, é o saldo dela, que pode ser negativo.
   */
  estoque: number;
  variacoes: VariacaoProduto[];
  codigo_interno: string;
  segmento: SegmentoProduto;
  fotos: string[];
  cores?: CorProduto[];
  tamanhos?: string[];
  genero?: string;
  duasCores?: [string, string];
};
