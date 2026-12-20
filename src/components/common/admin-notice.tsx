import type { ReactNode } from "react";
import { Check, CircleHelp, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminDemoNotice({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-amber-950">
      <CircleHelp
        size={18}
        className="mt-0.5 shrink-0 text-amber-700"
        aria-hidden="true"
      />
      <p className="text-xs leading-relaxed sm:text-sm">{children}</p>
    </div>
  );
}

export function AdminStatusNotice({
  children,
  onDismiss,
}: {
  children: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="status"
      className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
    >
      <span className="flex items-center gap-2">
        <Check size={17} aria-hidden="true" />
        {children}
      </span>
      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Cerrar aviso"
          onClick={onDismiss}
          className="size-8 rounded p-1 hover:bg-emerald-100"
        >
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
