import Link from "next/link";
import SetaExterna from "@/components/ui/SetaExterna";
import { instagramUrl } from "@/lib/site";

const links = [
  { label: "Início", href: "/inicio" },
  { label: "Sobre", href: "/inicio/#sobre" },
  { label: "Produtos", href: "/catalogo" },
];

export default function Navbar() {
  return (
    <nav className="site-nav" aria-label="Navegação principal">
      <div className="container nav-inner">
        <Link
          className="nav-brand"
          href="/#inicio"
          aria-label="New Flow Moda Fitness, início"
        >
          NEW FLOW<span>MODA FITNESS</span>
        </Link>
        <ul className="nav-links">
          {links.map(({ label, href }) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
        <a
          className="nav-contact"
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram <SetaExterna />
        </a>
      </div>
    </nav>
  );
}
