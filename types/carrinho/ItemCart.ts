export type ItemCart = {
  id: string;
  nome: string;
  imagem: string;
  valor: number;
  cor: string | undefined;
  tamanho: string | undefined;
  quantidade: number;
  codigoProduto: string;
  /** `variacao_api_id` da variação escolhida; o servidor confere por ele. */
  variacaoId?: string;
  /** Estoque visto ao adicionar. Só limita a tela; o servidor confere de novo. */
  estoque?: number;
};
