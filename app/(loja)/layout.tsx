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
        {/* <AnnouncementBar
          text="acima de  R$ 200"
          markupText="FRETE GRÁTIS"
          invert
        /> */}
      </header>
      {children}
    </>
  );
}
