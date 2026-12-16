import type { ComponentProps } from "react";

type CheckboxProps = Omit<ComponentProps<"input">, "type">;

export default function Checkbox({ className = "", ...props }: CheckboxProps) {
  return <input {...props} type="checkbox" className={`app-checkbox ${className}`.trim()} />;
}
