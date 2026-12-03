import type { SegmentoProduto } from "./grupo";

export type CorProduto = {
  id: string;
  nome: string;
  hex: string;
};

export type Produto = {
  id: string;
  nome: string;
  valor: number;
  estoque: number;
  codigo_interno: string;
  segmento: SegmentoProduto;
  fotos: string[];
  cores?: CorProduto[];
  tamanhos?: string[];
  genero?: string;
  duasCores?: [string, string];
};
