"use client";

import { Store, Truck } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import SecaoTitulo from "./SecaoTitulo";
import { buscarCep } from "@/lib/compra/cep";
import type { CompradorState } from "@/lib/compra/comprador";
import { HORARIOS_RETIRADA } from "@/lib/compra/retirada";
import { salvarComprador } from "../../app/(pagamento)/pagamento/actions";
import Campo from "../ui/Campo";
import { useCarrinho } from "../carrinho/CartProvider";
import OpcaoEscolha from "./OpcaoEscolha";
import OpcoesFrete from "./OpcoesFrete";
import { useCheckout } from "./CheckoutProvider";
import SetaExterna from "../ui/SetaExterna";

const estadoInicial: CompradorState = { ok: false };

type StatusCep =
  | "ocioso"
  | "buscando"
  | "encontrado"
  | "naoEncontrado"
  | "falhou";

export type DadosDaLoja = {
  endereco: string | null;
  mapsUrl: string | null;
};

type Props = {
  loja: DadosDaLoja;
};

function mascaraTelefone(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  const corte = d.length > 10 ? 5 : 4;
  if (resto.length <= corte) return `(${ddd}) ${resto}`;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

function mascaraCpf(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function mascaraCep(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export default function DadosCompradorForm({ loja }: Props) {
  const { items } = useCarrinho();
  const [state, action, pending] = useActionState(
    salvarComprador,
    estadoInicial,
  );
  const [cpf, setCpf] = useState("");
  const [celular, setCelular] = useState("");

  const { tipoEntrega, setTipoEntrega, frete, setFrete } = useCheckout();

  const [cep, setCep] = useState("");
  const [statusCep, setStatusCep] = useState<StatusCep>("ocioso");
  const [logradouro, setLogradouro] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");

  // Só quantidade e valor entram na cotação do frete.
  const itensFrete = items.map(({ quantidade, valor }) => ({
    quantidade,
    valor,
  }));
  const chaveItens = JSON.stringify(itensFrete);

  const consultaRef = useRef<AbortController | null>(null);
  const numeroRef = useRef<HTMLInputElement>(null);

  const [semLogradouro, setSemLogradouro] = useState(false);
  const [semBairro, setSemBairro] = useState(false);
  const logradouroEditavel = statusCep === "encontrado" && semLogradouro;
  const bairroEditavel = statusCep === "encontrado" && semBairro;

  function limparEndereco() {
    setLogradouro("");
    setBairro("");
    setCidade("");
    setEstado("");
    setSemLogradouro(false);
    setSemBairro(false);
  }

  async function consultarCep(digitos: string) {
    consultaRef.current?.abort();
    const consulta = new AbortController();
    consultaRef.current = consulta;
    setStatusCep("buscando");
    limparEndereco();

    try {
      const endereco = await buscarCep(digitos, consulta.signal);
      if (consulta.signal.aborted) return;
      if (!endereco) {
        setStatusCep("naoEncontrado");
        return;
      }
      setLogradouro(endereco.logradouro);
      setBairro(endereco.bairro);
      setCidade(endereco.cidade);
      setEstado(endereco.estado);
      setSemLogradouro(endereco.logradouro === "");
      setSemBairro(endereco.bairro === "");
      setStatusCep("encontrado");
      numeroRef.current?.focus();
    } catch {
      if (!consulta.signal.aborted) setStatusCep("falhou");
    }
  }

  function aoMudarCep(valor: string) {
    const mascarado = mascaraCep(valor);
    setCep(mascarado);
    const digitos = mascarado.replace(/\D/g, "");
    if (digitos.length === 8) {
      void consultarCep(digitos);
    } else {
      consultaRef.current?.abort();
      setStatusCep("ocioso");
      limparEndereco();
    }
  }

  const erroCep =
    state.errors?.cep?.[0] ??
    (statusCep === "naoEncontrado"
      ? "CEP não encontrado. Confira os números digitados."
      : statusCep === "falhou"
        ? "Não foi possível buscar o CEP agora. Tente novamente em instantes."
        : undefined);

  const erroPeloCep = (campo: "logradouro" | "bairro" | "cidade" | "estado") =>
    state.errors?.[campo]?.[0]
      ? "Digite um CEP válido para preencher."
      : undefined;

  return (
    <form action={action} className="flex flex-col gap-10" noValidate>
      <section aria-labelledby="secao-dados" className="flex flex-col gap-5">
        <SecaoTitulo
          id="secao-dados"
          titulo="Seus dados"
          descricao="Informe os dados de quem está comprando."
        />

        <Campo
          id="nome"
          name="nome"
          label="Nome completo"
          dica="Digite o nome e o sobrenome."
          erro={state.errors?.nome?.[0]}
          type="text"
          autoComplete="name"
          defaultValue={state.values?.nome}
          placeholder="Maria Souza"
          required
        />

        <div className="flex flex-col gap-5 sm:flex-row sm:gap-4">
          <Campo
            id="celular"
            name="celular"
            label="Telefone / WhatsApp"
            dica="Com DDD. Pode ser o número do WhatsApp."
            erro={state.errors?.celular?.[0]}
            className="sm:flex-1"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={celular}
            onChange={(e) => setCelular(mascaraTelefone(e.target.value))}
            placeholder="(21) 90000-0000"
            required
          />
          <Campo
            id="cpf"
            name="cpf"
            label="CPF"
            dica="Digite os 11 números do CPF."
            erro={state.errors?.cpf?.[0]}
            className="sm:flex-1"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={cpf}
            onChange={(e) => setCpf(mascaraCpf(e.target.value))}
            placeholder="000.000.000-00"
            required
          />
        </div>

        <Campo
          id="email"
          name="email"
          label="E-mail"
          dica="Usado para identificar você e o seu pedido."
          erro={state.errors?.email?.[0]}
          type="email"
          inputMode="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          placeholder="nome@exemplo.com"
          required
        />
      </section>

      <section aria-labelledby="secao-entrega" className="flex flex-col gap-5">
        <SecaoTitulo
          id="secao-entrega"
          titulo="Entrega"
          descricao={
            tipoEntrega === "envio"
              ? "Digite o CEP e preenchemos o endereço. Confira os dados e informe o número."
              : "Você retira o pedido na loja e não precisa informar endereço."
          }
        />

        <fieldset className="flex flex-col gap-1.5">
          <legend className="sr-only">Como você quer receber o pedido?</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <OpcaoEscolha
              className="sm:flex-1"
              name="tipoEntrega"
              value="envio"
              checked={tipoEntrega === "envio"}
              onChange={() => setTipoEntrega("envio")}
              icone={<Truck size={20} />}
              titulo="Envio"
              descricao="Receba o pedido no seu endereço."
            />
            <OpcaoEscolha
              className="sm:flex-1"
              name="tipoEntrega"
              value="retirada"
              checked={tipoEntrega === "retirada"}
              onChange={() => setTipoEntrega("retirada")}
              icone={<Store size={20} />}
              titulo="Retirar na loja"
              descricao="Retire o pedido na loja, em dias úteis e aos sábados."
            />
          </div>
          {state.errors?.tipoEntrega?.[0] && (
            <p role="alert" className="text-xs text-red-600">
              {state.errors.tipoEntrega[0]}
            </p>
          )}
        </fieldset>

        {tipoEntrega === "retirada" && (
          <div className="flex flex-col gap-2 rounded-md bg-sand p-4 text-sm">
            <p className="font-semibold">Retire seu pedido na loja</p>
            {loja.endereco && <p>{loja.endereco}</p>}
            <ul className="flex flex-col text-secondary">
              {HORARIOS_RETIRADA.map(({ dias, horario }) => (
                <li key={dias}>
                  {dias}: {horario}.
                </li>
              ))}
            </ul>
            {loja.mapsUrl && (
              <a
                href={loja.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 font-semibold underline underline-offset-2"
              >
                Ver no mapa <SetaExterna />
              </a>
            )}
          </div>
        )}

        {tipoEntrega === "envio" && (
          <>
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-4">
              <Campo
                id="cep"
                name="cep"
                label="CEP"
                dica={
                  statusCep === "buscando"
                    ? "Buscando endereço..."
                    : "Digite os 8 números do CEP."
                }
                erro={erroCep}
                sucesso={
                  statusCep === "encontrado"
                    ? "Endereço encontrado."
                    : undefined
                }
                className="sm:w-60 sm:shrink-0"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                value={cep}
                onChange={(e) => aoMudarCep(e.target.value)}
                placeholder="00000-000"
                required
              />
              <Campo
                id="logradouro"
                name="logradouro"
                label="Rua ou avenida"
                dica={
                  logradouroEditavel
                    ? "Este CEP não tem rua cadastrada. Informe a rua."
                    : undefined
                }
                erro={
                  logradouroEditavel
                    ? state.errors?.logradouro?.[0]
                    : erroPeloCep("logradouro")
                }
                className="sm:flex-1"
                type="text"
                autoComplete="address-line1"
                readOnly={!logradouroEditavel}
                tabIndex={logradouroEditavel ? undefined : -1}
                value={logradouro}
                onChange={(e) => setLogradouro(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:gap-4">
              <Campo
                id="numero"
                name="numero"
                label="Número"
                dica="Sem número: S/N"
                erro={state.errors?.numero?.[0]}
                className="sm:flex-1"
                type="text"
                autoComplete="off"
                ref={numeroRef}
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                placeholder="Ex.: 123"
                required
              />
              <Campo
                id="complemento"
                name="complemento"
                label="Complemento (opcional)"
                erro={state.errors?.complemento?.[0]}
                className="sm:flex-1"
                type="text"
                autoComplete="address-line2"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                placeholder="Apto, bloco, casa…"
              />
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:gap-4">
              <Campo
                id="bairro"
                name="bairro"
                label="Bairro"
                dica={
                  bairroEditavel
                    ? "Este CEP não tem bairro cadastrado. Informe o bairro."
                    : undefined
                }
                erro={
                  bairroEditavel
                    ? state.errors?.bairro?.[0]
                    : erroPeloCep("bairro")
                }
                className="sm:flex-1"
                type="text"
                autoComplete="off"
                readOnly={!bairroEditavel}
                tabIndex={bairroEditavel ? undefined : -1}
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                required
              />
              <Campo
                id="cidade"
                name="cidade"
                label="Cidade"
                erro={erroPeloCep("cidade")}
                className="sm:flex-1"
                type="text"
                autoComplete="address-level2"
                readOnly
                tabIndex={-1}
                value={cidade}
                required
              />
              <Campo
                id="estado"
                name="estado"
                label="Estado"
                erro={erroPeloCep("estado")}
                className="sm:w-24 sm:shrink-0"
                type="text"
                autoComplete="address-level1"
                readOnly
                tabIndex={-1}
                value={estado}
                required
              />
            </div>

            {statusCep === "encontrado" && (
              <OpcoesFrete
                // Nova cotação quando o CEP ou o carrinho mudam.
                key={`${cep}|${chaveItens}`}
                cep={cep.replace(/\D/g, "")}
                itens={itensFrete}
                escolhida={frete}
                aoEscolher={setFrete}
                erro={state.erroFrete}
              />
            )}
          </>
        )}
      </section>

      <input
        type="hidden"
        name="servicoFrete"
        value={tipoEntrega === "envio" && frete ? frete.id : ""}
      />
      <input
        type="hidden"
        name="carrinho"
        value={JSON.stringify(
          items.map((item) => ({
            codigoProduto: item.codigoProduto,
            variacaoId: item.variacaoId,
            cor: item.cor,
            tamanho: item.tamanho,
            quantidade: item.quantidade,
            valor: item.valor,
          })),
        )}
      />

      <div className="flex flex-col gap-5">
        {state.problemasCarrinho && state.problemasCarrinho.length > 0 && (
          <div
            role="alert"
            className="flex flex-col gap-1 rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-700"
          >
            <p className="font-semibold">Revise o seu carrinho:</p>
            <ul className="list-disc pl-5">
              {state.problemasCarrinho.map((problema) => (
                <li key={problema}>{problema}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex h-14 w-full items-center justify-center rounded-md bg-accent2 text-base font-semibold text-(--page-ink) hover:cursor-pointer hover:border-2 hover:border-black disabled:opacity-60"
        >
          {pending ? "Validando..." : "Continuar para o pagamento"}
        </button>

        {state.erroPedido && (
          <p role="alert" className="text-sm text-red-700">
            {state.erroPedido}
          </p>
        )}
        {state.ok && (
          <p role="status" className="text-sm text-green-700">
            {state.pedido
              ? `Pedido nº ${state.pedido} registrado. Falta o pagamento.`
              : "Dados confirmados."}
          </p>
        )}
      </div>
    </form>
  );
}
