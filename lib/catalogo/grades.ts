import type {
  DicionarioVariacoes,
  GradeApi,
  TipoVariacao,
} from "@/types/grade";

/** IDs das grades desta conta; as opções de cada grade vêm da API. */
export const TIPOS_POR_GRADE: Readonly<Partial<Record<string, TipoVariacao>>> =
  {
    "1922663": "genero",
    "1922664": "cor",
    "1922665": "duasCores",
    "1922666": "tamanho",
  };

/** Transformação pura: não consulta o ERP e não altera as grades recebidas. */
export function montarDicionarioVariacoes(
  grades: GradeApi[],
): DicionarioVariacoes {
  const dicionario: DicionarioVariacoes = {};
  for (const grade of grades) {
    const tipo = Object.hasOwn(TIPOS_POR_GRADE, grade.id)
      ? TIPOS_POR_GRADE[grade.id]
      : undefined;
    if (!tipo)
      throw new Error(`Grade ${grade.id} não configurada para o catálogo.`);

    for (const { variacao } of grade.variacoes) {
      if (
        typeof variacao.id !== "string" ||
        !/^[0-9]+$/.test(variacao.id) ||
        variacao.grade_id !== grade.id ||
        typeof variacao.nome !== "string" ||
        variacao.nome.trim().length === 0
      ) {
        throw new Error(`Opção inválida na grade ${grade.id}.`);
      }
      if (Object.hasOwn(dicionario, variacao.id)) {
        throw new Error(`ID de opção repetido: ${variacao.id}.`);
      }
      if (tipo === "genero" || tipo === "tamanho") {
        dicionario[variacao.id] = {
          id: variacao.id,
          gradeId: grade.id,
          tipo,
          nome: variacao.nome,
        };
      } else if (tipo === "cor") {
        if (!/^#[0-9a-f]{6}$/i.test(variacao.nome)) {
          throw new Error(`HEX inválido na opção ${variacao.id}.`);
        }
        dicionario[variacao.id] = {
          id: variacao.id,
          gradeId: grade.id,
          tipo,
          hex: variacao.nome,
        };
      } else if (tipo === "duasCores") {
        const cores = variacao.nome.split(":");
        if (
          cores.length !== 2 ||
          !cores.every((hex) => /^#[0-9a-f]{6}$/i.test(hex))
        ) {
          throw new Error(`Par de HEX inválido na opção ${variacao.id}.`);
        }
        const [primeira, segunda] = cores;
        dicionario[variacao.id] = {
          id: variacao.id,
          gradeId: grade.id,
          tipo,
          hex: [primeira, segunda],
        };
      }
    }
  }
  return dicionario;
}
