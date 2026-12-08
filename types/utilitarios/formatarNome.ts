export default function formatarNome(nome: string): string {
  return nome
    .trim()
    .toLocaleLowerCase("pt-BR")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0].toLocaleUpperCase("pt-BR") + word.slice(1))
    .join(" ");
}
