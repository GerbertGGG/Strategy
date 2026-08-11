"use client";

import { clsx } from "clsx";

export function ConfirmSubmitButton({
  action,
  confirmMessage,
  label,
  className,
}: {
  action: (formData: FormData) => void;
  confirmMessage: string;
  label: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmMessage)) e.preventDefault();
      }}
    >
      <button type="submit" className={clsx("btn-danger", className)}>
        {label}
      </button>
    </form>
  );
}
