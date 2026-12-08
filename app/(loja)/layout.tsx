import NavbarEcommerce from "@/components/layout/NavbarEcommerce";
import AnnouncementBar from "@/components/ui/AnnouncementBar";

type Props = {
  children: React.ReactNode;
};

export default function LayoutCatalogo({ children }: Props) {
  return (
    <>
      <header>
        <NavbarEcommerce />
        <AnnouncementBar
          text="nas três primeiras compras"
          markupText="FRETE GRÁTIS"
          invert
        />
      </header>
      {children}
    </>
  );
}
