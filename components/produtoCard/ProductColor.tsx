type Props = {
  color: string;
  hover?: boolean;
  sizes?: number;
  className?: string;
};

export default function ProductColor({
  color,
  hover,
  sizes,
  className = "",
}: Props) {
  return (
    <div
      style={{
        backgroundColor: color,
        width: sizes ? sizes : undefined,
        height: sizes ? sizes : undefined,
      }}
      className={`${sizes ? "" : "w-4.5 h-4.5"} ${hover ? "hover:w-6 hover:h-6 hover:border-gray-700 transition-all duration-300" : ""} ${className} rounded-full border-border border-2  hover:cursor-pointer`}
    ></div>
  );
}
