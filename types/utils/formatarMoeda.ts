export default function formatarMoeda(
  valor: number,
  local = "pt-BR",
  moeda = "BRL",
): string {
  return new Intl.NumberFormat(local, {
    style: "currency",
    currency: moeda,
  }).format(valor);
}
