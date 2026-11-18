import "server-only";

import { unstable_cache } from "next/cache";
import type { DicionarioVariacoes, GradeApi } from "@/types/produto/grade";
import {
  montarDicionarioVariacoes,
  TIPOS_POR_GRADE,
} from "@/lib/catalogo/grades";
import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";

const IDS_GRADES = Object.keys(TIPOS_POR_GRADE);

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function ehGradeApi(valor: unknown): valor is GradeApi {
  if (
    !ehObjeto(valor) ||
    typeof valor.id !== "string" ||
    typeof valor.nome !== "string" ||
    typeof valor.tipo !== "string" ||
    !Array.isArray(valor.variacoes)
  )
    return false;

  return valor.variacoes.every((item: unknown) => {
    if (!ehObjeto(item) || !ehObjeto(item.variacao)) return false;
    const opcao = item.variacao;
    return (
      typeof opcao.id === "string" &&
      /^[0-9]+$/.test(opcao.id) &&
      typeof opcao.grade_id === "string" &&
      opcao.grade_id === valor.id &&
      typeof opcao.nome === "string" &&
      opcao.nome.trim().length > 0
    );
  });
}

/** Consulta sem cache; use os acessores abaixo para reutilizar as quatro grades. */
export async function consultarGrade(id: string): Promise<GradeApi> {
  if (!/^[0-9]+$/.test(id)) {
    throw new Error("ID de grade inválido.");
  }
  const resposta = await consultarComRetentativa(() =>
    apiRequest<unknown>(`grades/${id}`, "GET"),
  );
  if (
    resposta.code !== 200 ||
    resposta.status !== "success" ||
    !ehGradeApi(resposta.data) ||
    resposta.data.id !== id
  ) {
    throw new Error(`Resposta inválida ao consultar a grade ${id}.`);
  }
  return resposta.data;
}

type ReferenciasVariacoes = {
  grades: GradeApi[];
  dicionario: DicionarioVariacoes;
};

async function consultarReferenciasVariacoes(): Promise<ReferenciasVariacoes> {
  const grades: GradeApi[] = [];
  // Evita disparar as quatro consultas simultaneamente a cada renovação.
  for (const id of IDS_GRADES) {
    grades.push(await consultarGrade(id));
  }
  return { grades, dicionario: montarDicionarioVariacoes(grades) };
}

// Compartilha somente uma consulta em andamento desta mesma conta/configuração.
// Não guarda resultados nem dados específicos de uma requisição em variável global.
let carregamentoPendente: Promise<ReferenciasVariacoes> | undefined;

async function carregarReferenciasVariacoes(): Promise<ReferenciasVariacoes> {
  if (carregamentoPendente) return carregamentoPendente;
  carregamentoPendente = consultarReferenciasVariacoes();
  try {
    return await carregamentoPendente;
  } finally {
    carregamentoPendente = undefined;
  }
}

// Grades e índice são validados e armazenados juntos, sem caches sobrepostos.
// Importar o módulo não consulta o ERP; a primeira leitura preenche o cache.
const buscarReferenciasVariacoes = unstable_cache(
  carregarReferenciasVariacoes,
  ["gestaoclick-referencias-variacoes-v1", ...IDS_GRADES],
  { revalidate: 3600, tags: ["gestaoclick-grades"] },
);

export async function buscarGradesCatalogo(): Promise<GradeApi[]> {
  return (await buscarReferenciasVariacoes()).grades;
}

export async function buscarDicionarioVariacoes(): Promise<DicionarioVariacoes> {
  return (await buscarReferenciasVariacoes()).dicionario;
}
