import "server-only";

import { formatCPF } from "@brazilian-utils/brazilian-utils";
import type { ClienteApi, NovoCliente } from "@/types/cliente/cliente";
import { apiRequest } from "./cliente";
import { consultarComRetentativa } from "./retentativa";

// ATENÇÃO: o formato exato dos filtros e do corpo abaixo foi montado a partir do
// objeto de cliente da documentação (GET /clientes). Confirme na referência da API
// do GestãoClick, com a conta de testes, antes de ligar isto ao pagamento:
//   1. o filtro `cpf` de GET /clientes (e se ele espera o CPF com máscara);
//   2. o corpo de POST /clientes (campos e aninhamento de `enderecos`);
//   3. o endpoint e os campos de `cidades` usados em buscarIdCidade.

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

/**
 * Procura um cliente pelo CPF. Retorna `null` se não existir.
 * É só leitura, então pode repetir a consulta em caso de falha.
 */
export async function buscarClientePorCpf(
  cpf: string,
): Promise<ClienteApi | null> {
  const digitos = soDigitos(cpf);
  if (digitos.length !== 11) throw new Error("CPF inválido para consulta.");

  const params = new URLSearchParams({ cpf: formatCPF(digitos) });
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

  // Não confia só no filtro da API: compara o CPF de cada resultado.
  const encontrado = resposta.data.find(
    (c) => c.cpf !== null && soDigitos(c.cpf) === digitos,
  );
  if (encontrado) return encontrado;

  // Se o filtro foi ignorado e há mais páginas, "não achei" não é confiável:
  // cadastrar agora poderia duplicar o cliente.
  const meta = resposta.meta;
  if (isObjeto(meta) && meta.proxima_pagina !== null) {
    throw new Error(
      "A consulta de clientes por CPF não restringiu os resultados.",
    );
  }
  return null;
}

/** Descobre o id da cidade nas tabelas de apoio do GestãoClick (não é o código IBGE). */
export async function buscarIdCidade(
  cidade: string,
  uf: string,
): Promise<string> {
  const params = new URLSearchParams({ nome: cidade });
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

  const nomeAlvo = normalizar(cidade);
  const ufAlvo = uf.trim().toUpperCase();
  const candidata = resposta.data.find((item) => {
    if (
      !isObjeto(item) ||
      typeof item.id !== "string" ||
      typeof item.nome !== "string"
    ) {
      return false;
    }
    if (normalizar(item.nome) !== nomeAlvo) return false;
    const ufItem = item.estado ?? item.uf;
    return typeof ufItem !== "string" || ufItem.toUpperCase() === ufAlvo;
  });

  if (!isObjeto(candidata) || typeof candidata.id !== "string") {
    throw new Error(`Cidade não encontrada no GestãoClick: ${cidade}/${uf}.`);
  }
  return candidata.id;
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
    celular: dados.celular,
    ativo: "1",
    enderecos:
      endereco && cidadeId
        ? [
            {
              endereco: {
                cep: endereco.cep,
                logradouro: endereco.logradouro,
                numero: endereco.numero,
                complemento: endereco.complemento ?? null,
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
