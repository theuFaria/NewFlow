import NavbarEcommerce from "@/components/layout/NavbarEcommerce";
import AnnouncementBar from "@/components/ui/AnnouncementBar";
import CartProvider from "@/components/cart/CartProvider";

type Props = {
  children: React.ReactNode;
};

export default function LayoutCatalogo({ children }: Props) {
  return (
    <CartProvider>
      <header>
        <NavbarEcommerce />
        <AnnouncementBar
          text="nas três primeiras compras"
          markupText="FRETE GRÁTIS"
          invert
        />
      </header>
      {children}
    </CartProvider>
  );
}
