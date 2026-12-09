import { Check } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (valor: string) => void;
  titulo: string;
  descricao?: string;
  icone: ReactNode;
  className?: string;
};

/** Cartão de escolha única (radio): o cartão inteiro é clicável. */
export default function OpcaoEscolha({
  name,
  value,
  checked,
  onChange,
  titulo,
  descricao,
  icone,
  className = "",
}: Props) {
  return (
    <label
      className={`group flex cursor-pointer items-start gap-3 rounded-md border border-border bg-white p-4 has-checked:border-(--page-ink) has-checked:ring-1 has-checked:ring-(--page-ink) has-focus-visible:ring-2 has-focus-visible:ring-(--page-ink) ${className}`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        // defaultChecked (e não checked): ao enviar o formulário o React o
        // reinicia, e o radio volta ao valor padrão atual, não ao inicial.
        defaultChecked={checked}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
      />
      <span aria-hidden="true" className="mt-0.5 shrink-0">
        {icone}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-semibold">{titulo}</span>
        {descricao && (
          <span className="text-xs text-secondary">{descricao}</span>
        )}
      </span>
      <Check
        aria-hidden="true"
        size={20}
        className="ml-auto hidden shrink-0 group-has-checked:block"
      />
    </label>
  );
}
