type Props = {
  id: string;
  titulo: string;
  descricao: string;
};

export default function SecaoTitulo({ id, titulo, descricao }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <h2 id={id} className="text-xl font-semibold">
        {titulo}
      </h2>
      <p className="text-sm text-secondary">{descricao}</p>
    </div>
  );
}
