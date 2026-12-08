import { ArrowUpRight } from "lucide-react";

/** Seta "↗" dos links que levam para fora da página (Instagram, WhatsApp, destaques). */
export default function SetaExterna() {
  return (
    <ArrowUpRight
      aria-hidden="true"
      size="1em"
      className="inline-block shrink-0 align-[-0.125em]"
    />
  );
}
