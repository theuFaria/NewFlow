export type TipoVariacao = "genero" | "cor" | "duasCores" | "tamanho";

type OpcaoBase = { id: string; gradeId: string };

export type OpcaoVariacao = OpcaoBase & (
  | { tipo: "genero" | "tamanho"; nome: string }
  | { tipo: "cor"; hex: string }
  | { tipo: "duasCores"; hex: [string, string] }
);

export type DicionarioVariacoes = Record<string, OpcaoVariacao | undefined>;

export type GradeApi = {
  id: string;
  nome: string;
  tipo: string;
  variacoes: {
    variacao: {
      id: string;
      grade_id: string;
      nome: string;
    };
  }[];
};
