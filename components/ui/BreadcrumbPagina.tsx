import { ItemBreadcrumb } from "@/types/ui/ItemBreadcrumb";
import Breadcrumb from "./Breadcrumb";

const paginas = {
  home: { nome: "Início", href: "/home" },
  catalogo: { nome: "Produtos", href: "/catalogo" },
  produto: { nome: "Produto" },
};

type Props =
  | { pagina: "home" }
  | { pagina: "produtos" }
  | { pagina: "produto"; nomeProduto: string; segmento: string };

export default function BreadcrumbPagina(props: Props) {
  let items: ItemBreadcrumb[] = [];

  if (props.pagina === "home") {
    items = [paginas.home];
  } else if (props.pagina === "produtos") {
    items = [paginas.home, paginas.catalogo];
  } else if (props.pagina === "produto") {
    items = [
      paginas.home,
      paginas.catalogo,
      { nome: props.segmento },
      { nome: props.nomeProduto },
    ];
  }
  return <Breadcrumb items={items} />;
}
