import { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  texto: string;
  className?: string;
  sizes?: number;
  variant?: "primary" | "white";
}

export default function Button({
  texto,
  onClick,
  className = "",
  variant,
}: Props) {
  let classe;
  if (variant === "primary") {
    classe =
      "bg-accent2 text-black text-xl w-full hover:border-2 hover:cursor-pointer";
  } else if (variant === "white") {
    classe =
      "bg-white border border-border hover:border-2 hover:border-black hover:cursor-pointer";
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} ${classe} flex justify-center items-center p-1.5 rounded-md`}
    >
      {texto}
    </button>
  );
}
