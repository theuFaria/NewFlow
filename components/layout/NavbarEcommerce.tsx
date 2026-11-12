import Link from "next/link";
import { Search, UserRound, ShoppingBag } from "lucide-react";

export default function NavbarEcommerce() {
  const links = [
    { label: "Moda Intima", href: "" },
    { label: "Moda Fitness", href: "" },
    // { label: "", href: "" },
  ];

  const size = 18;

  return (
    <nav className="grid h-10 w-full grid-cols-[1fr_auto_1fr] items-center px-8">
      <ul className="flex gap-6 font-semibold text-sm">
        {links &&
          links.map((link) => (
            <Link href={link.href} key={link.label}>
              {link.label}
            </Link>
          ))}
      </ul>
      <span className="justify-self-center whitespace-nowrap font-bold text-xl tracking-wide">
        <Link href={"/catalogo"}>
        New Flow
        </Link>
      </span>
      <ul className="flex gap-6 justify-self-end">
        <li>
          <Search size={size} />
        </li>
        <li>
          <UserRound size={size} />
        </li>
        <li>
          <ShoppingBag size={size} />
        </li>
      </ul>
    </nav>
  );
}
