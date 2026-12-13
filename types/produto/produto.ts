import type { SegmentoProduto } from "./grupo";

export type CorProduto = {
  id: string;
  nome: string;
  hex: string;
};

export type VariacaoProduto = {
  /** `variacao_api_id` do ERP; é o mesmo nas duas lojas. */
  id: string;
  idErp: string;
  codigo: string;
  cor?: CorProduto;
  tamanho?: string;
  /** Unidades à venda; 0 = cadastrada, mas esgotada. */
  estoque: number;
  /** Preço desta variação (pode diferir entre variações). */
  valor: number;
};

export type Produto = {
  id: string;
  nome: string;
  /** Com variações, o menor preço entre elas; o preço cobrado é o da variação. */
  valor: number;
  /** `false` = desativado na NewFlow: não aparece no site. */
  ativo: boolean;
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
