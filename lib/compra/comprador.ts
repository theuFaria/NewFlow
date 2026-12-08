import { isValidCPF, isValidPhone } from "@brazilian-utils/brazilian-utils";
import { z } from "zod";
import type { NovoCliente } from "@/types/cliente/cliente";

export const somenteDigitos = (valor: string) => valor.replace(/\D/g, "");

const UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

const texto = (
  obrigatorio: string,
  max: number,
  limite = "Texto muito longo.",
) =>
  z
    .string()
    .transform((valor) => valor.trim().replace(/\s+/g, " "))
    .pipe(z.string().min(1, obrigatorio).max(max, limite));

export const compradorSchema = z.object({
  nome: z
    .string()
    .transform((valor) => valor.trim().replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(1, "Informe o nome completo.")
        .max(100, "Nome muito longo.")
        .regex(/^[\p{L}][\p{L}'’. -]*$/u, "Use apenas letras no nome.")
        .refine(
          (nome) => nome.split(" ").length >= 2,
          "Digite o nome e o sobrenome.",
        ),
    ),
  celular: z
    .string()
    .transform(somenteDigitos)
    .pipe(
      z
        .string()
        .min(1, "Informe o telefone.")
        .refine(
          (telefone) => isValidPhone(telefone),
          "Telefone inválido. Informe com DDD.",
        ),
    ),
  cpf: z
    .string()
    .transform(somenteDigitos)
    .pipe(
      z
        .string()
        .min(1, "Informe o CPF.")
        .refine((cpf) => isValidCPF(cpf), "CPF inválido."),
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Informe o e-mail.")
    .pipe(z.email("E-mail inválido.")),

  cep: z
    .string()
    .transform(somenteDigitos)
    .pipe(
      z
        .string()
        .min(1, "Informe o CEP.")
        .regex(/^\d{8}$/, "CEP inválido. Digite os 8 números."),
    ),
  logradouro: texto("Informe a rua ou avenida.", 100),
  numero: texto("Informe o número ou S/N.", 10, "Número muito longo."),
  complemento: z
    .string()
    .transform((valor) => valor.trim().replace(/\s+/g, " "))
    .pipe(z.string().max(60, "Complemento muito longo.")),
  bairro: texto("Informe o bairro.", 60),
  cidade: texto("Informe a cidade.", 60),
  estado: z
    .string()
    .transform((valor) => valor.trim().toUpperCase())
    .pipe(
      z
        .string()
        .min(1, "Informe o estado.")
        .refine(
          (uf) => (UFS as readonly string[]).includes(uf),
          "UF inválida.",
        ),
    ),
});

export type Comprador = z.infer<typeof compradorSchema>;

export type CampoComprador = keyof Comprador;

/** Nomes dos campos do formulário, na ordem do schema. */
export const CAMPOS_COMPRADOR = Object.keys(
  compradorSchema.shape,
) as CampoComprador[];

export type CompradorState = {
  ok: boolean;
  errors?: Partial<Record<CampoComprador, string[]>>;
  values?: Record<CampoComprador, string>;
};

/** Converte os dados validados do checkout no formato do cadastro de cliente. */
export function paraNovoCliente(dados: Comprador): NovoCliente {
  return {
    nome: dados.nome,
    cpf: dados.cpf,
    email: dados.email,
    celular: dados.celular,
    endereco: {
      cep: dados.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2"),
      logradouro: dados.logradouro,
      numero: dados.numero,
      complemento: dados.complemento || undefined,
      bairro: dados.bairro,
      cidade: dados.cidade,
      estado: dados.estado,
    },
  };
}
