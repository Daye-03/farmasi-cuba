"use client";

import { OrderScreen } from "@/modules/orders/screen/order-screen";
import { useCreateOrder } from "@/hooks/use-orders";
import { useProducts } from "@/hooks/use-products";

export default function PedidoPage() {
  const { products, loading, error } = useProducts();
  const { createOrder, loading: creating, error: orderError } = useCreateOrder();

  if (loading) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center">
        <p className="text-muted-foreground">Cargando productos…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center">
        <p className="text-destructive">{error}</p>
      </main>
    );
  }

  const handleCreateOrder = async (
    items: {
      product_id: string;
      quantity: number;
      shade?: string | null;
      unit_price: number;
      line_total: number;
      product_name: string;
    }[],
    customerName: string,
    customerPhone: string,
    customerNote: string | null,
  ) => {
    return createOrder({
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_note: customerNote,
      source: "web",
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        shade: item.shade,
        unit_price: item.unit_price,
        line_total: item.line_total,
        product_name: item.product_name,
      })),
    });
  };

  return (
    <OrderScreen
      products={products}
      onCreateOrder={handleCreateOrder}
      creating={creating}
      orderError={orderError}
    />
  );
}
