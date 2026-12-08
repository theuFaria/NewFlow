import Link from "next/link";
import { ChevronLeft } from "lucide-react";
type link = {
  label: string;
  href: string;
};

export default function NavbarPayment() {
  const links: link[] = [{ label: "Voltar ao catálago", href: "/catalogo" }];

  return (
    <nav className="grid h-15 w-full grid-cols-[1fr_auto_1fr] items-center px-8 border-b-2 border-border">
      <ul className="flex gap-6 font-semibold text-sm">
        {links &&
          links.map((link) => (
            <Link href={link.href} key={link.label}>
              <li className="flex gap-2 items-center">
                <ChevronLeft size={17} color="black" /> {link.label}
              </li>
            </Link>
          ))}
      </ul>
      <span className="justify-self-center whitespace-nowrap font-semibold text-2xl tracking-wide">
        New Flow
      </span>
    </nav>
  );
}
