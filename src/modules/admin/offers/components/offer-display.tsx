import { AppImage as Image } from "@/components/app-image";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type {
  AdminOffer,
  AdminOfferProduct,
} from "../actions";

export const discountedPrice = (price: number, discount: number) =>
  price * (1 - discount / 100);

export function OfferCard({
  offer,
  products: availableProducts,
  onEdit,
  onToggle,
}: {
  offer: AdminOffer;
  products: AdminOfferProduct[];
  onEdit: () => void;
  onToggle: () => void;
}) {
  const products = offer.productIds
    .map((productId) =>
      availableProducts.find((product) => product.product_id === productId),
    )
    .filter((product): product is AdminOfferProduct => product !== undefined);
  const originalPrice = products.reduce(
    (sum, product) => sum + product.price,
    0,
  );
  const image = offer.image || products[0]?.image || "/images/banner.jpg";

  return (
    <Card className="rounded-2xl border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
            <Image
              src={image}
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className="h-auto rounded-full bg-[#ffda00] px-2 py-0.5 text-[10px] font-bold text-stone-900 hover:bg-[#ffda00]">
                -{offer.discount}% {offer.type === "combo" ? "COMBO" : "PROMO"}
              </Badge>
              <Badge
                variant="secondary"
                className={`h-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  offer.active
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-100 text-stone-500"
                }`}
              >
                {offer.active ? "Activa" : "Pausada"}
              </Badge>
            </div>
            <h4 className="mt-1 truncate text-sm font-bold text-stone-900">
              {offer.name}
            </h4>
            <p className="mt-0.5 truncate text-xs text-stone-500">
              {offer.description}
            </p>
            <p className="mt-1 font-mono text-xs font-semibold text-[#b80035]">
              {formatPrice(discountedPrice(originalPrice, offer.discount))}
              {originalPrice > 0 && (
                <span className="ml-2 font-normal text-stone-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-2 sm:flex-col">
          <Button
            type="button"
            variant="outline"
            onClick={onEdit}
            className="h-9 flex-1 rounded-lg px-3 text-xs font-semibold text-stone-700 hover:bg-stone-50 sm:flex-none"
          >
            <Pencil size={14} aria-hidden="true" />
            Editar
          </Button>
          <Button
            type="button"
            variant={offer.active ? "secondary" : "outline"}
            aria-pressed={offer.active}
            onClick={onToggle}
            className={`h-9 flex-1 rounded-lg px-3 text-xs font-semibold sm:flex-none ${
              offer.active
                ? "bg-stone-100 text-stone-600 hover:bg-stone-200"
                : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            {offer.active ? "Pausar" : "Activar"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function ProductImage({
  product,
  large = false,
}: {
  product: Pick<AdminOfferProduct, "image" | "name_prod">;
  large?: boolean;
}) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl bg-stone-100 ${
        large ? "size-14" : "size-11"
      }`}
    >
      <Image
        src={product.image ?? "/images/banner.jpg"}
        alt={product.name_prod}
        fill
        sizes={large ? "56px" : "44px"}
        className="object-cover"
      />
    </div>
  );
}

export function DiscountChoices({
  value,
  onChange,
  mobile = false,
}: {
  value: number;
  onChange: (discount: number) => void;
  mobile?: boolean;
}) {
  const choices = [10, 15, 25, 0];

  return (
    <div
      className={`flex gap-1.5 ${mobile ? "mt-3" : ""}`}
      role="group"
      aria-label="Porcentaje de descuento"
    >
      {choices.map((discount) => (
        <Button
          key={discount}
          type="button"
          variant={value === discount ? "secondary" : "ghost"}
          aria-pressed={value === discount}
          onClick={() => onChange(discount)}
          className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
            value === discount
              ? discount
                ? "bg-[#ffda00] text-stone-900"
                : "bg-stone-200 text-stone-700"
              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
          } ${mobile ? "flex-1" : "shrink-0"}`}
        >
          {discount ? `-${discount}%` : "Quitar"}
        </Button>
      ))}
    </div>
  );
}

export function DiscountBadge({ discount }: { discount: number }) {
  return (
    <span
      className={`inline-flex w-fit shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
        discount ? "bg-[#ffda00] text-stone-900" : "bg-stone-100 text-stone-500"
      }`}
    >
      {discount ? `-${discount}% activo` : "Sin promo"}
    </span>
  );
}

export function OfferSummaryCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: number;
  detail: string;
  accent: "rose" | "amber" | "purple";
}) {
  const accents = {
    rose: "bg-[#fff0f3] text-[#a0002e]",
    amber: "bg-[#fff3cb] text-amber-900",
    purple: "bg-purple-50 text-purple-800",
  };

  return (
    <Card className="gap-2 rounded-2xl border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p className="mt-2 font-heading text-2xl font-bold tabular-nums">
        {value}
      </p>
      <p
        className={`mt-2 w-fit rounded-full px-2 py-1 text-[10px] font-semibold ${accents[accent]}`}
      >
        {detail}
      </p>
    </Card>
  );
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-CU", {
    style: "currency",
    currency: "USD",
  }).format(price);
}
