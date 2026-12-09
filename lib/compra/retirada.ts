/**
 * Horários em que o cliente pode retirar o pedido na loja.
 * Definidos com a loja: dias úteis (segunda a sexta) e sábado.
 */
export const HORARIOS_RETIRADA = [
  { dias: "Segunda a sexta", horario: "das 8h às 18h" },
  { dias: "Sábado", horario: "das 8h às 14h" },
] as const;
