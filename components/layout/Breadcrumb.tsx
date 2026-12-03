import Link from "next/link";
import { ItemBreadcrumb } from "@/types/ui/ItemBreadcrumb";
import { ChevronRight } from "lucide-react";

export default function Breadcrumb({
  items: items,
}: {
  items: ItemBreadcrumb[];
}) {
  return (
    <nav aria-label="Caminho de navegação">
      <ol className="flex flex-wrap items-center gap-2 text-sm text-secondary">
        {items.map((item, indice) => {
          const atual = indice === items.length - 1;

          return (
            <li
              key={item.href ?? item.nome}
              className="flex items-center gap-2"
            >
              {indice > 0 && (
                <span aria-hidden="true">
                  <ChevronRight size={16} />
                </span>
              )}

              {!atual && item.href ? (
                <Link href={item.href} className="hover:text-accent">
                  {item.nome}
                </Link>
              ) : (
                <span aria-current={atual ? "page" : undefined}>
                  {item.nome}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
