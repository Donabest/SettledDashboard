import { Plus } from "lucide-react";
import React from "react";

type prop = {
  children: React.ReactNode;
};

function Button({ children }: prop) {
  return (
    <button className="flex justify-center items-center gap-1 italic -skew-x-6 bg-primary px-4 py-1 rounded-sm cursor-pointer transition-all duration-150 hover:bg-primary/80 hover:-translate-y-0.5">
      <Plus size={15} />
      {children}
    </button>
  );
}

export default Button;
