import NavbarEcommerce from "@/components/layout/NavbarEcommerce";
import AnnouncementBar from "@/components/ui/AnnouncementBar";

export default function LayoutCatalogo({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header>
        <NavbarEcommerce />
        <AnnouncementBar text="nas três primeiras compras" markupText="FRETE GRÁTIS" invert />
      </header>
      {children}
    </>
  );
}
