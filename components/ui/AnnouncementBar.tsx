export default function AnnouncementBar({
  text,
  markupText,
  invert,
}: {
  text: string;
  markupText: string;
  invert?: boolean;
}) {
  return (
    <div
      className={`w-full h-8 bg-[#F1ECEA] flex justify-center items-center font-medium gap-1.5
    ${invert && "flex-row-reverse"}`}
    >
      <span>{text}</span>
      <span className="text-accent">{markupText}</span>
    </div>
  );
}
