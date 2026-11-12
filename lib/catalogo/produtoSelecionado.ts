import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "csv-parse/sync";

export type ProdutoSelecionado = {
  codigo_interno: string;
  nome: string;
};

/** Lê os códigos e nomes do CSV privado na pasta data do projeto. */
export async function lerProdutosSelecionados(): Promise<ProdutoSelecionado[]> {
  const caminhoCsv = join(process.cwd(), "data", "produtos.csv");
  const arquivo = await readFile(caminhoCsv);
  const conteudo = new TextDecoder("windows-1252").decode(arquivo);

  const produtos = parse<ProdutoSelecionado>(conteudo, {
    bom: true,
    delimiter: ";",
    columns: (cabecalhos: string[]) => {
      const colunas = cabecalhos
        .map((cabecalho) => cabecalho.trim())
        .filter(Boolean);

      if (colunas[0] !== "codigo_interno" || colunas[1] !== "nome") {
        throw new Error(
          "O CSV precisa ter as colunas codigo_interno e nome, nessa ordem.",
        );
      }

      // O arquivo exportado pelo Excel pode ter colunas vazias extras.
      return colunas.slice(0, 2);
    },
    relax_column_count: true,
    skip_empty_lines: true,
    skip_records_with_empty_values: true,
    trim: true,
  });

  return produtos
    .map(({ codigo_interno, nome }) => ({
      codigo_interno: String(codigo_interno ?? "").trim(),
      nome: String(nome ?? "").trim(),
    }))
    .filter((produto) => produto.codigo_interno.length > 0);
}
