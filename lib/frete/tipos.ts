/** Opção de frete devolvida pelo Melhor Envio (usada no servidor e na tela). */
export type OpcaoFrete = {
  /** Id do serviço no Melhor Envio (ex.: PAC, SEDEX). */
  id: number;
  nome: string;
  empresa: string;
  /** Valor em reais. */
  preco: number;
  /** Prazo em dias úteis. */
  prazoMin: number;
  prazoMax: number;
};

export type ResultadoFrete =
  | { ok: true; opcoes: OpcaoFrete[] }
  | { ok: false; erro: string };
