import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type SubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  loadingLabel?: string;
};

export function SubmitButton({
  children,
  isLoading = false,
  loadingLabel = "Working",
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || isLoading}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-clinic-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-clinic-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
