import "server-only";

import { unstable_cache } from "next/cache";
import {
  formatCep,
  formatCPF,
  formatPhone,
} from "@brazilian-utils/brazilian-utils";
import type { ClienteApi, NovoCliente } from "@/types/cliente/cliente";
import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";

// Conferido com a documentação da API do GestãoClick:
//   - GET /clientes filtra por `cpf_cnpj` (com ou sem pontuação, busca parcial);
//   - POST /clientes recebe `enderecos: [{ endereco: { ..., cidade_id } }]`, com
//     CEP e celular mascarados, como no exemplo da documentação;
//   - GET /cidades não devolve a UF: o filtro `estado_id` (id de /estados, não a
//     sigla) é o que separa cidades de mesmo nome em estados diferentes.
// Falta confirmar com a conta de testes se o token tem permissão de escrita.

const soDigitos = (valor: string) => valor.replace(/\D/g, "");

function isObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function isClienteApi(valor: unknown): valor is ClienteApi {
  return (
    isObjeto(valor) &&
    typeof valor.id === "string" &&
    /^[0-9]+$/.test(valor.id) &&
    typeof valor.nome === "string"
  );
}

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
}

/** `true` quando a listagem tem mais páginas além da que foi lida. */
function temMaisPaginas(resposta: Record<string, unknown>) {
  const meta = resposta.meta;
  return (
    !isObjeto(meta) ||
    (meta.proxima_pagina !== null && meta.proxima_pagina !== undefined)
  );
}

/**
 * Procura um cliente pelo CPF. Retorna `null` se não existir.
 * É só leitura, então pode repetir a consulta em caso de falha.
 */
export async function buscarClientePorCpf(
  cpf: string,
): Promise<ClienteApi | null> {
  const digitos = soDigitos(cpf);
  if (digitos.length !== 11) throw new Error("CPF inválido para consulta.");

  const params = new URLSearchParams({ cpf_cnpj: digitos, limite: "100" });
  const resposta = await consultarComRetentativa(() =>
    apiRequest<unknown>(`clientes?${params.toString()}`, "GET"),
  );

  if (
    !isObjeto(resposta) ||
    resposta.code !== 200 ||
    !Array.isArray(resposta.data) ||
    !resposta.data.every(isClienteApi)
  ) {
    throw new Error("Resposta inválida ao consultar clientes.");
  }

  // A busca é parcial: compara o CPF completo de cada resultado.
  const encontrado = resposta.data.find(
    (c) => typeof c.cpf === "string" && soDigitos(c.cpf) === digitos,
  );
  if (encontrado) return encontrado;

  // Com mais páginas, "não achei" não é confiável: cadastrar agora poderia
  // duplicar o cliente.
  if (temMaisPaginas(resposta)) {
    throw new Error(
      "A consulta de clientes por CPF não restringiu os resultados.",
    );
  }
  return null;
}

/** Sigla da UF → id do estado no GestãoClick (MG, por exemplo, é "11"). */
async function consultarIdsEstados(): Promise<Record<string, string>> {
  const resposta = await consultarComRetentativa(() =>
    apiRequest<unknown>("estados?limite=100", "GET"),
  );
  if (
    !isObjeto(resposta) ||
    resposta.code !== 200 ||
    !Array.isArray(resposta.data) ||
    temMaisPaginas(resposta)
  ) {
    throw new Error("Resposta inválida ao consultar estados.");
  }

  const ids: Record<string, string> = {};
  for (const item of resposta.data) {
    if (
      isObjeto(item) &&
      typeof item.id === "string" &&
      /^[0-9]+$/.test(item.id) &&
      typeof item.sigla === "string"
    ) {
      ids[item.sigla.trim().toUpperCase()] = item.id;
    }
  }
  if (Object.keys(ids).length < 27) {
    throw new Error("Lista de estados do GestãoClick incompleta.");
  }
  return ids;
}

// A tabela de estados não muda: guarda por uma semana.
const buscarIdsEstados = unstable_cache(
  consultarIdsEstados,
  ["gestaoclick-estados-v1"],
  { revalidate: 604800, tags: ["gestaoclick-estados"] },
);

/** Descobre o id da cidade nas tabelas de apoio do GestãoClick (não é o código IBGE). */
export async function buscarIdCidade(
  cidade: string,
  uf: string,
): Promise<string> {
  const estadoId = (await buscarIdsEstados())[uf.trim().toUpperCase()];
  if (!estadoId) throw new Error(`UF desconhecida: ${uf}.`);

  const params = new URLSearchParams({
    nome: cidade.trim(),
    estado_id: estadoId,
    limite: "100",
  });
  const resposta = await consultarComRetentativa(() =>
    apiRequest<unknown>(`cidades?${params.toString()}`, "GET"),
  );

  if (
    !isObjeto(resposta) ||
    resposta.code !== 200 ||
    !Array.isArray(resposta.data)
  ) {
    throw new Error("Resposta inválida ao consultar cidades.");
  }

  // O filtro `nome` é parcial ("São José" traz várias): exige o nome exato.
  const nomeAlvo = normalizar(cidade);
  const candidatas = resposta.data.filter(
    (item): item is { id: string; nome: string } =>
      isObjeto(item) &&
      typeof item.id === "string" &&
      /^[0-9]+$/.test(item.id) &&
      typeof item.nome === "string" &&
      normalizar(item.nome) === nomeAlvo,
  );

  if (candidatas.length === 1) return candidatas[0].id;
  if (candidatas.length > 1) {
    throw new Error(`Mais de uma cidade ${cidade}/${uf} no GestãoClick.`);
  }
  if (temMaisPaginas(resposta)) {
    throw new Error(`A busca da cidade ${cidade}/${uf} não foi conclusiva.`);
  }
  throw new Error(`Cidade não encontrada no GestãoClick: ${cidade}/${uf}.`);
}

/**
 * Cadastra um cliente pessoa física. NÃO repete a chamada em caso de falha,
 * porque uma repetição poderia criar cadastros duplicados.
 */
export async function cadastrarCliente(
  dados: NovoCliente,
): Promise<ClienteApi> {
  const { endereco } = dados;
  // Retirada na loja: o cliente é cadastrado sem endereço.
  const cidadeId = endereco
    ? await buscarIdCidade(endereco.cidade, endereco.estado)
    : null;

  const corpo = {
    tipo_pessoa: "PF",
    nome: dados.nome,
    cpf: formatCPF(soDigitos(dados.cpf)),
    email: dados.email,
    celular: formatPhone(soDigitos(dados.celular), { mask: "nanp" }),
    ativo: "1",
    enderecos:
      endereco && cidadeId
        ? [
            {
              endereco: {
                cep: formatCep(soDigitos(endereco.cep)),
                logradouro: endereco.logradouro,
                numero: endereco.numero,
                complemento: endereco.complemento ?? "",
                bairro: endereco.bairro,
                cidade_id: cidadeId,
                estado: endereco.estado.toUpperCase(),
              },
            },
          ]
        : [],
  };

  const resposta = await apiRequest<unknown>(
    "clientes",
    "POST",
    JSON.stringify(corpo),
  );

  if (
    !isObjeto(resposta) ||
    (resposta.code !== 200 && resposta.code !== 201) ||
    !isClienteApi(resposta.data)
  ) {
    throw new Error("Resposta inválida ao cadastrar o cliente.");
  }
  return resposta.data;
}

/** Reaproveita o cliente com o mesmo CPF ou cadastra um novo. */
export async function obterOuCadastrarCliente(
  dados: NovoCliente,
): Promise<ClienteApi> {
  const existente = await buscarClientePorCpf(dados.cpf);
  return existente ?? cadastrarCliente(dados);
}
