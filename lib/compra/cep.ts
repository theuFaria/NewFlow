export type EnderecoPorCep = {
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
};

/**
 * Consulta o ViaCEP (https://viacep.com.br). Retorna `null` se o CEP não existir
 * e lança erro se o serviço estiver indisponível.
 * Roda no navegador: só o CEP digitado é enviado ao serviço.
 */
export async function buscarCep(
  cep: string,
  signal?: AbortSignal,
): Promise<EnderecoPorCep | null> {
  if (!/^\d{8}$/.test(cep)) return null;

  const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
    signal,
  });
  if (!resposta.ok) throw new Error(`ViaCEP respondeu ${resposta.status}`);

  const dados: unknown = await resposta.json();
  if (typeof dados !== "object" || dados === null) {
    throw new Error("Resposta inválida do ViaCEP");
  }
  const d = dados as Record<string, unknown>;
  if (d.erro) return null;

  const texto = (valor: unknown) => (typeof valor === "string" ? valor : "");
  return {
    logradouro: texto(d.logradouro),
    bairro: texto(d.bairro),
    cidade: texto(d.localidade),
    estado: texto(d.uf).toUpperCase(),
  };
}
