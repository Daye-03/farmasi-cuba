"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { products } from "@/data/products";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { useCart } from "@/modules/cart/cart-provider";

export function OrderScreen() {
  const { items, itemCount, updateQuantity } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const orderLines = useMemo(
    () =>
      items.flatMap((item) => {
        const product = products.find(({ id }) => id === item.productId);
        return product ? [{ ...item, product }] : [];
      }),
    [items],
  );
  const total = orderLines.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const message = useMemo(() => {
    const lines = orderLines.map((item) => {
      const name = item.shade
        ? `${item.product.name} (${item.shade})`
        : item.product.name;
      return `• ${item.quantity}x ${name} ($${(item.product.price * item.quantity).toFixed(2)})`;
    });

    let orderMessage = "¡Hola! Quiero solicitar este pedido de FARMASI Cuba:\n";
    orderMessage +=
      lines.length > 0
        ? `${lines.join("\n")}\n\nTotal estimado: $${total.toFixed(2)}`
        : "(Sin productos seleccionados)";

    if (customerName.trim()) {
      orderMessage += `\nNombre: ${customerName.trim()}`;
    }
    if (customerNote.trim()) {
      orderMessage += `\nNota: ${customerNote.trim()}`;
    }
    return orderMessage;
  }, [customerName, customerNote, orderLines, total]);

  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:py-10">
      <Link
        href="/catalogo"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Seguir explorando
      </Link>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Tu selección
          </p>
          <h1 className="font-heading text-3xl font-bold">Mi pedido</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Revisa tus productos y envía la solicitud por WhatsApp.
          </p>
        </div>
        <Badge className="h-auto rounded-full bg-brand-yellow px-3 py-1.5 text-sm font-bold text-stone-900 hover:bg-brand-yellow">
          {itemCount} productos
        </Badge>
      </div>

      {orderLines.length === 0 ? (
        <section className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card p-8 text-center">
          <ShoppingBag
            size={40}
            className="mb-4 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="font-heading text-xl font-bold">
            Tu pedido está vacío
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Explora el catálogo y añade los productos que te interesan. Luego
            podrás enviar la solicitud con todos los detalles.
          </p>
          <Link
            href="/catalogo"
            className={buttonVariants({ className: "mt-5 rounded-full px-6" })}
          >
            Explorar catálogo
          </Link>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <section aria-label="Productos seleccionados" className="space-y-3">
            {orderLines.map((item) => {
              const label = item.shade
                ? `${item.product.name} (${item.shade})`
                : item.product.name;
              return (
                <Card
                  key={`${item.productId}-${item.shade ?? ""}`}
                  className="flex-row items-center gap-3 rounded-2xl border-border/70 p-3 shadow-sm sm:gap-4 sm:p-4"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-24">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <CardContent className="min-w-0 flex-1 p-0">
                    <h2 className="line-clamp-2 font-semibold">{label}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      ${item.product.price.toFixed(2)} c/u
                    </p>
                    <p className="mt-1 font-mono font-bold text-primary">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </CardContent>
                  <div className="flex shrink-0 items-center gap-1 rounded-full bg-muted p-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Quitar uno de ${label}`}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity - 1,
                          item.shade,
                        )
                      }
                      className="size-8 rounded-full bg-card"
                    >
                      <Minus size={14} aria-hidden="true" />
                    </Button>
                    <span className="w-6 text-center font-mono text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Añadir uno de ${label}`}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity + 1,
                          item.shade,
                        )
                      }
                      className="size-8 rounded-full bg-card"
                    >
                      <Plus size={14} aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </section>

          <Card className="gap-0 rounded-2xl border-0 bg-surface-soft p-5 sm:p-6 lg:sticky lg:top-28">
            <CardHeader className="p-0">
              <CardTitle className="font-heading text-xl font-bold">
                Mensaje para WhatsApp
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <label className="text-sm font-semibold">
                Tu nombre
                <Input
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Ej. Sofía"
                  autoComplete="name"
                  className="mt-1.5 h-11 w-full rounded-xl border-border bg-card px-3 py-2.5 font-normal"
                />
              </label>
              <label className="text-sm font-semibold">
                Nota opcional
                <Input
                  value={customerNote}
                  onChange={(event) => setCustomerNote(event.target.value)}
                  placeholder="Ej. Quiero consultar los tonos"
                  className="mt-1.5 h-11 w-full rounded-xl border-border bg-card px-3 py-2.5 font-normal"
                />
              </label>
            </div>

            <div className="mt-4 rounded-xl bg-card p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Vista previa
              </p>
              <pre
                aria-live="polite"
                className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground"
              >
                {message}
              </pre>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="font-semibold">Total estimado</span>
              <span className="font-mono text-2xl font-bold text-primary">
                ${total.toFixed(2)}
              </span>
            </div>
            <a
              href={getWhatsAppUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-whatsapp px-5 text-center font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
            >
              Enviar solicitud por WhatsApp
            </a>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
