"use server";

import {
  CAMPOS_COMPRADOR,
  compradorSchema,
  type CampoComprador,
  type CompradorState,
} from "@/lib/compra/comprador";

export async function salvarComprador(
  _prevState: CompradorState,
  formData: FormData,
): Promise<CompradorState> {
  const values = Object.fromEntries(
    CAMPOS_COMPRADOR.map((campo) => [campo, String(formData.get(campo) ?? "")]),
  ) as Record<CampoComprador, string>;

  const resultado = compradorSchema.safeParse(values);

  if (!resultado.success) {
    return {
      ok: false,
      errors: resultado.error.flatten().fieldErrors,
      values,
    };
  }

  // TODO: definir o destino de resultado.data (celular, cpf e cep só com dígitos,
  // email em minúsculas): gateway de pagamento, cadastro de cliente no GestãoClick
  // (paraNovoCliente + obterOuCadastrarCliente em lib/gestaoclick/clientes.ts) ou
  // estado do checkout. Não registrar o CPF em logs.

  return { ok: true, values };
}
