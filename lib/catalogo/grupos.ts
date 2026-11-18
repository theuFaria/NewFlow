import type {
  DicionarioGrupos,
  GrupoProdutoApi,
  GruposRaizSegmentos,
  SegmentoProduto,
} from "@/types/produto/grupo";

export function montarDicionarioGrupos(
  grupos: GrupoProdutoApi[],
): DicionarioGrupos {
  const dicionario: DicionarioGrupos = {};
  for (const grupo of grupos) {
    if (typeof grupo.id !== "string" || !/^[0-9]+$/.test(grupo.id)) {
      throw new Error("ID de grupo inválido ao construir o dicionário.");
    }
    if (Object.hasOwn(dicionario, grupo.id)) {
      throw new Error(`Grupo com ID duplicado na listagem: ${grupo.id}.`);
    }
    dicionario[grupo.id] = grupo;
  }
  return dicionario;
}

export function classificarSegmentoPorGrupo(
  grupoId: string,
  dicionario: DicionarioGrupos,
  raizes: GruposRaizSegmentos,
): SegmentoProduto {
  if (typeof grupoId !== "string" || !/^[0-9]+$/.test(grupoId)) {
    throw new Error("ID de grupo inválido para classificação.");
  }
  const visitados = new Set<string>();
  let atual = grupoId;

  while (atual !== "") {
    if (visitados.has(atual)) {
      throw new Error(
        `Ciclo na hierarquia de grupos ao classificar ${grupoId}.`,
      );
    }
    visitados.add(atual);
    const grupo = dicionario[atual];
    if (!grupo) {
      throw new Error(`Grupo ${atual} não encontrado no dicionário.`);
    }
    if (atual === raizes.fitness) return "fitness";
    if (atual === raizes.intima) return "intima";
    atual = grupo.grupo_pai_id;
  }

  throw new Error(`Grupo ${grupoId} não pertence aos segmentos configurados.`);
}
