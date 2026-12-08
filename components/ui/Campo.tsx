import { CircleCheckBig } from "lucide-react";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"input">, "id" | "className"> & {
  id: string;
  label: string;
  /** Texto de apoio exibido quando não há erro nem sucesso. */
  dica?: string;
  erro?: string;
  /** Mensagem de sucesso: borda verde, ícone de confirmação e texto verde. */
  sucesso?: string;
  className?: string;
};

export default function Campo({
  id,
  label,
  dica,
  erro,
  sucesso,
  className = "",
  ...inputProps
}: Props) {
  const mensagem = erro ?? sucesso ?? dica;
  const comSucesso = !erro && !!sucesso;

  // Campo somente leitura: visível e enviado com o formulário, mas sem edição.
  const somenteLeitura = !!inputProps.readOnly;

  let bordaClass = somenteLeitura
    ? "border border-border"
    : "border border-border focus-within:border-(--page-ink) focus-within:ring-1 focus-within:ring-(--page-ink)";
  if (erro) bordaClass = "border border-red-600";
  else if (comSucesso) bordaClass = "border-2 border-sucesso";

  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div
        className={`flex h-13 w-full items-center gap-2 rounded-md px-4 ${somenteLeitura ? "bg-sand/50" : "bg-white"} ${bordaClass}`}
      >
        <input
          id={id}
          aria-invalid={!!erro}
          aria-describedby={mensagem ? `${id}-msg` : undefined}
          className={`h-full min-w-0 flex-1 bg-transparent text-base placeholder:text-secondary focus:outline-none ${somenteLeitura ? "cursor-default" : ""}`}
          {...inputProps}
        />
        {comSucesso && (
          <CircleCheckBig
            aria-hidden="true"
            size={20}
            className="shrink-0 text-sucesso"
          />
        )}
      </div>
      {mensagem && (
        <p
          id={`${id}-msg`}
          role={erro ? "alert" : undefined}
          className={`text-xs ${erro ? "text-red-600" : comSucesso ? "text-sucesso" : "text-secondary"}`}
        >
          {mensagem}
        </p>
      )}
    </div>
  );
}
