"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface OrderItem {
  product_id: string;
  quantity: number;
  shade?: string | null;
  unit_price: number;
  line_total: number;
  product_name: string;
}

export interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  customer_note?: string | null;
  source?: "web" | "whatsapp";
  items: OrderItem[];
}

export function useCreateOrder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createOrder(input: CreateOrderInput) {
    const supabase = createClient();
    setLoading(true);
    setError(null);

    try {
      const subtotal = input.items.reduce(
        (sum, item) => sum + item.line_total,
        0
      );

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_name: input.customer_name,
          customer_phone: input.customer_phone,
          customer_note: input.customer_note ?? null,
          status: "pending",
          subtotal,
          total: subtotal,
          source: input.source ?? "web",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = input.items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        shade: item.shade ?? null,
        unit_price: item.unit_price,
        line_total: item.line_total,
        product_name: item.product_name,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      return { order, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear el pedido";
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }

  return { createOrder, loading, error };
}
