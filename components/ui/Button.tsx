import { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  texto?: string;
  className?: string;
  textSize?: "sm" | "md" | "lg" | "xl";
  variant?: "primary" | "white" | "empty";
}

export default function Button({
  texto = "",
  type: typeButton = "button",
  onClick,
  className = "",
  textSize = "xl",
  variant,
  children,
}: Props) {
  let classe;
  if (variant === "primary") {
    classe = `bg-accent2 text-black text-${textSize} w-full hover:border-2 p-1.5 hover:cursor-pointer`;
  } else if (variant === "white") {
    classe =
      "bg-white border border-border hover:border-2 hover:border-black p-1.5  hover:cursor-pointer";
  } else if (variant === "empty") {
    classe = "";
  }
  return (
    <button
      type={typeButton}
      onClick={onClick}
      className={`${className} ${classe} ${variant === "empty" ? "" : "flex justify-center items-center rounded-md"}`}
    >
      {!texto ? children : texto}
    </button>
  );
}
