export type ClienteApi = {
  id: string;
  tipo_pessoa: "PF" | "PJ";
  nome: string;
  cpf: string | null;
  email: string | null;
  celular: string | null;
  ativo: string;
};

export type EnderecoCliente = {
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
};

export type NovoCliente = {
  nome: string;
  cpf: string;
  email: string;
  celular: string;
  /** Ausente quando o cliente escolhe retirar o pedido na loja. */
  endereco?: EnderecoCliente;
};
