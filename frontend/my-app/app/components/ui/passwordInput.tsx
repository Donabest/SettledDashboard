import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

function PasswordInput({ label }: { label: string }) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div>
      <label htmlFor="password" className=" font-unbounded text-sm text-muted">
        {label}
      </label>
      <div className="relative w-1/2 mt-1">
        <input
          type={showPassword ? "text" : "password"}
          className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none placeholder:text-muted "
        />
        <button
          onClick={() => setShowPassword((pass) => !pass)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-border "
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default PasswordInput;
