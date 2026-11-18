import "server-only";

import { unstable_cache } from "next/cache";
import type {
  DicionarioGrupos,
  GrupoProdutoApi,
  GruposRaizSegmentos,
} from "@/types/produto/grupo";
import { montarDicionarioGrupos } from "@/lib/catalogo/grupos";
import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";

type ReferenciasGrupos = {
  grupos: GrupoProdutoApi[];
  dicionario: DicionarioGrupos;
};

/** Lê e valida os IDs das raízes no ambiente; não consulta o ERP. */
export function getIdSegmentos(): GruposRaizSegmentos {
  const fitness = process.env.grupo_fitness_id;
  const intima = process.env.grupo_intimidade_id;
  if (!fitness || !/^[0-9]+$/.test(fitness)) {
    throw new Error("grupo_fitness_id deve conter um ID numérico.");
  }
  if (!intima || !/^[0-9]+$/.test(intima)) {
    throw new Error("grupo_intimidade_id deve conter um ID numérico.");
  }
  if (fitness === intima) {
    throw new Error("Os grupos raiz dos segmentos devem ser diferentes.");
  }
  return { fitness, intima };
}

function isObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function isGrupoProdutoApi(valor: unknown): valor is GrupoProdutoApi {
  return (
    isObjeto(valor) &&
    typeof valor.id === "string" &&
    /^[0-9]+$/.test(valor.id) &&
    typeof valor.grupo_pai_id === "string" &&
    (valor.grupo_pai_id === "" || /^[0-9]+$/.test(valor.grupo_pai_id)) &&
    typeof valor.nome === "string" &&
    valor.nome.trim().length > 0
  );
}

async function consultarReferenciasGrupos(): Promise<ReferenciasGrupos> {
  const grupos: GrupoProdutoApi[] = [];
  let pagina = 1;
  let total: number | undefined;

  while (true) {
    const params = new URLSearchParams({
      pagina: String(pagina),
      limite: "100",
    });
    const resposta = await consultarComRetentativa(() =>
      apiRequest<unknown>(`grupos_produtos?${params.toString()}`, "GET"),
    );
    if (
      !isObjeto(resposta) ||
      resposta.code !== 200 ||
      resposta.status !== "success" ||
      !Array.isArray(resposta.data) ||
      !resposta.data.every(isGrupoProdutoApi)
    ) {
      throw new Error(
        `Resposta inválida ao consultar a página ${pagina} dos grupos.`,
      );
    }
    const meta = resposta.meta;
    if (
      !isObjeto(meta) ||
      meta.pagina_atual !== pagina ||
      typeof meta.total_registros !== "number" ||
      !Number.isSafeInteger(meta.total_registros) ||
      meta.total_registros < 0 ||
      (total !== undefined && meta.total_registros !== total)
    ) {
      throw new Error("Metadados de paginação dos grupos inválidos.");
    }
    total = meta.total_registros;
    grupos.push(...resposta.data);

    if (grupos.length > total) {
      throw new Error(
        "Total de registros da paginação dos grupos inconsistente.",
      );
    }
    if (meta.proxima_pagina === null) {
      if (grupos.length !== total) {
        throw new Error("Listagem de grupos incompleta.");
      }
      break;
    }
    const proxima =
      typeof meta.proxima_pagina === "string" &&
      /^[0-9]+$/.test(meta.proxima_pagina)
        ? Number(meta.proxima_pagina)
        : meta.proxima_pagina;
    if (
      proxima !== pagina + 1 ||
      resposta.data.length === 0 ||
      grupos.length >= total
    ) {
      throw new Error("Próxima página da paginação dos grupos inválida.");
    }
    pagina += 1;
  }

  return { grupos, dicionario: montarDicionarioGrupos(grupos) };
}

let carregamentoPendente: Promise<ReferenciasGrupos> | undefined;

async function carregarReferenciasGrupos(): Promise<ReferenciasGrupos> {
  if (carregamentoPendente) return carregamentoPendente;
  carregamentoPendente = consultarReferenciasGrupos();
  try {
    return await carregamentoPendente;
  } finally {
    carregamentoPendente = undefined;
  }
}

// A primeira leitura preenche o cache; após 24h, o acesso permite revalidação.
// Importar este módulo não consulta a API. Lista e índice compartilham a entrada.
const buscarReferenciasGrupos = unstable_cache(
  carregarReferenciasGrupos,
  ["gestaoclick-referencias-grupos-v1"],
  { revalidate: 86400, tags: ["gestaoclick-grupos"] },
);

export async function buscarGruposCatalogo(): Promise<GrupoProdutoApi[]> {
  return (await buscarReferenciasGrupos()).grupos;
}

export async function buscarDicionarioGrupos(): Promise<DicionarioGrupos> {
  return (await buscarReferenciasGrupos()).dicionario;
}
