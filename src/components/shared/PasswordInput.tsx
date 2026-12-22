"use client";

import { useState } from "react";

// Password field with a Show / Hide button
export default function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${className ?? ""} pr-20`} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-pressed={show}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-3 my-auto h-9 rounded-lg px-2 text-sm font-extrabold text-brand-dark"
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}