"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminProductWithImages } from "../actions";

interface DeleteProductDialogProps {
  product: AdminProductWithImages | null;
  onCancel: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}

export function DeleteProductDialog({
  product,
  onCancel,
  onConfirm,
  isSubmitting,
}: DeleteProductDialogProps) {
  return (
    <Dialog
      open={Boolean(product)}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby="delete-product-description"
        className="max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <Trash2 size={20} aria-hidden="true" />
        </div>
        <DialogTitle
          id="delete-product-title"
          className="mt-4 font-heading text-xl font-bold"
        >
          ¿Eliminar este producto?
        </DialogTitle>
        <DialogDescription
          id="delete-product-description"
          className="mt-2 text-sm leading-relaxed text-stone-500"
        >
          Se eliminará{" "}
          <strong>{product?.name_prod}</strong>
          de Supabase. Esta acción no se puede deshacer.
        </DialogDescription>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-11 rounded-xl px-5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="h-11 rounded-xl px-5 text-sm font-bold"
          >
            <Trash2 size={16} aria-hidden="true" />
            {isSubmitting ? "Eliminando…" : "Eliminar producto"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
