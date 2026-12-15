"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminProduct } from "@/modules/admin/mock-data";

interface DeleteProductDialogProps {
  product: AdminProduct | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteProductDialog({
  product,
  onCancel,
  onConfirm,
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
          Se eliminará <strong>{product?.name_prod}</strong> de esta
          demostración. Esta acción no se puede deshacer hasta recargar la
          página.
        </DialogDescription>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="h-11 rounded-xl px-5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            className="h-11 rounded-xl px-5 text-sm font-bold"
          >
            <Trash2 size={16} aria-hidden="true" />
            Eliminar producto
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}