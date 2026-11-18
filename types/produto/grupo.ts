export type SegmentoProduto = "fitness" | "intima";

export type GruposRaizSegmentos = Record<SegmentoProduto, string>;

export type GrupoProdutoApi = {
  id: string;
  grupo_pai_id: string;
  nome: string;
};

export type DicionarioGrupos = Record<string, GrupoProdutoApi | undefined>;
