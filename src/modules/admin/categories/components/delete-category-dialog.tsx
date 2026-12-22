"use client";

import { CircleHelp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminCategory } from "../types";

interface DeleteCategoryDialogProps {
  category: AdminCategory | null;
  assignedProductCount: number;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteCategoryDialog({
  category,
  assignedProductCount,
  isSubmitting,
  onCancel,
  onConfirm,
}: DeleteCategoryDialogProps) {
  return (
    <Dialog
      open={Boolean(category)}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby="delete-category-description"
        className="max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        {assignedProductCount > 0 ? (
          <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <CircleHelp size={20} aria-hidden="true" />
          </div>
        ) : (
          <div className="flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-700">
            <Trash2 size={20} aria-hidden="true" />
          </div>
        )}
        <DialogTitle
          id="delete-category-title"
          className="mt-4 font-heading text-xl font-bold"
        >
          {assignedProductCount > 0
            ? "No se puede eliminar aún"
            : "¿Eliminar esta categoría?"}
        </DialogTitle>
        <DialogDescription
          id="delete-category-description"
          className="mt-2 text-sm leading-relaxed text-stone-500"
        >
          {assignedProductCount > 0 ? (
            <>
              <strong>{category?.name}</strong> tiene {assignedProductCount}{" "}
              productos asignados. Reasígnalos a otra categoría antes de
              eliminarla para conservar la relación.
            </>
          ) : (
            <>
              Se eliminará <strong>{category?.name}</strong> del catálogo.
            </>
          )}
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
            disabled={assignedProductCount > 0 || isSubmitting}
            className="h-11 rounded-xl px-5 text-sm font-bold"
          >
            <Trash2 size={16} aria-hidden="true" />
            {assignedProductCount > 0
              ? "Reasigna primero"
              : isSubmitting
                ? "Eliminando…"
                : "Eliminar categoría"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
