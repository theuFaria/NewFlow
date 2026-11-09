import NavbarSobre from "@/components/layout/NavbarSobre";

export default function SobreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header>
        <NavbarSobre />
      </header>
      {children}
    </>
  );
}
