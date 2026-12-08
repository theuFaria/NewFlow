import NavbarPayment from "@/components/layout/NavbarPayment";

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  return (
    <>
      <header>
        <NavbarPayment />
      </header>
      {children}
    </>
  );
}
