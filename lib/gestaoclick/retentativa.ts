import { setTimeout as esperar } from "node:timers/promises";

/**
 * Uma tentativa inicial e uma única repetição após uma pausa.
 * Use somente para consultas de leitura, nunca para repetir vendas ou alterações.
 * Se a segunda tentativa falhar, o erro dela é propagado ao chamador.
 */
export async function consultarComRetentativa<T>(
  consultar: () => Promise<T>,
): Promise<T> {
  try {
    return await consultar();
  } catch {
    await esperar(1000);
    return consultar();
  }
}
