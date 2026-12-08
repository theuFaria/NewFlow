import { LoaderCircle } from "lucide-react";

export default function loading() {
  return (
    <div className="w-full flex-1 flex items-center justify-center">
      <div className="shadow-md rounded-xl w-100 h-50 p-10 flex flex-col justify-center items-center">
        <span className="mb-10">
          <LoaderCircle className="animate-spin text-black" />
        </span>
        <p>Aguarde alguns instantes...</p>
      </div>
    </div>
  );
}
