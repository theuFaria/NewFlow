import DadosCompradorForm from "@/components/comprador/DadosCompradorForm";
import ResumoPedido from "@/components/comprador/ResumoPedido";

export default function Page() {
  return (
    <main className="container flex flex-col gap-10 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] font-bold">Finalizar compra</h1>
        <p className="text-sm text-secondary">
          Confira o pedido e informe seus dados para seguir ao pagamento.
        </p>
      </div>

      <div className="flex flex-col items-start gap-10 lg:flex-row lg:gap-30">
        <div className="w-full flex-1 lg:pr-10">
          <DadosCompradorForm />
        </div>

        <ResumoPedido />
      </div>
    </main>
  );
}
