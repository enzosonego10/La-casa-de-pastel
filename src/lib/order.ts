import type { MenuItem } from "@/data/menu";

// Add the restaurant's WhatsApp number with country code and area code, digits only.
export const WHATSAPP_NUMBER = "5553991186175";

export type CartLine = {
  item: MenuItem;
  quantity: number;
};

export type OrderDetails = {
  customerName: string;
  fulfillment: "Entrega" | "Retirada";
  address: string;
  notes: string;
};

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function getCartCount(lines: CartLine[]) {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function getCartTotal(lines: CartLine[]) {
  return lines.reduce((total, line) => total + line.item.price * line.quantity, 0);
}

export function buildOrderMessage(lines: CartLine[], details: OrderDetails) {
  const items = lines
    .map(
      (line) =>
        `• ${line.quantity}x ${line.item.name} — ${formatCurrency(line.item.price * line.quantity)}`,
    )
    .join("\n");

  return [
    "Olá, La Casa de Pastel! Quero fazer um pedido:",
    "",
    items,
    "",
    `*Total dos itens: ${formatCurrency(getCartTotal(lines))}*`,
    "",
    `*Nome:* ${details.customerName.trim()}`,
    `*Modalidade:* ${details.fulfillment}`,
    details.fulfillment === "Entrega" ? `*Endereço:* ${details.address.trim()}` : "",
    details.notes.trim() ? `*Observações:* ${details.notes.trim()}` : "",
    "",
    "Pode confirmar a disponibilidade e o prazo?",
  ]
    .filter((line, index) => line !== "" || [1, 3, 5, 8].includes(index))
    .join("\n");
}

export function buildWhatsAppUrl(phoneNumber: string, message: string) {
  const digits = phoneNumber.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}
