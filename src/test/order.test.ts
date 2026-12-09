import { describe, expect, it } from "vitest";

import { menuItems } from "@/data/menu";
import { buildOrderMessage, buildWhatsAppUrl, getCartCount, getCartTotal } from "@/lib/order";

const firstItem = menuItems[0];
const secondItem = menuItems[1];

if (!firstItem || !secondItem) {
  throw new Error("The demonstration menu needs at least two items for the order tests.");
}

describe("order summary", () => {
  it("counts quantities and totals each line", () => {
    const lines = [
      { item: firstItem, quantity: 2 },
      { item: secondItem, quantity: 1 },
    ];

    expect(getCartCount(lines)).toBe(3);
    expect(getCartTotal(lines)).toBe(firstItem.price * 2 + secondItem.price);
  });

  it("includes quantities, delivery details and the total in the message", () => {
    const message = buildOrderMessage([{ item: firstItem, quantity: 2 }], {
      customerName: "Maria",
      fulfillment: "Entrega",
      address: "Rua das Flores, 123",
      notes: "Sem cebola",
    });

    expect(message).toContain(`2x ${firstItem.name}`);
    expect(message).toContain("Maria");
    expect(message).toContain("Rua das Flores, 123");
    expect(message).toContain("Sem cebola");
  });

  it("creates a WhatsApp URL only when a phone number is configured", () => {
    expect(buildWhatsAppUrl("", "Pedido")).toBeNull();
    expect(buildWhatsAppUrl("+55 (11) 99999-9999", "Olá")).toBe(
      "https://wa.me/5511999999999?text=Ol%C3%A1",
    );
  });
});
