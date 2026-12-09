import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import {
  WHATSAPP_NUMBER,
  buildOrderMessage,
  buildWhatsAppUrl,
  formatCurrency,
  getCartTotal,
  type CartLine,
  type OrderDetails,
} from "@/lib/order";

const initialDetails: OrderDetails = {
  customerName: "",
  fulfillment: "Entrega",
  address: "",
  notes: "",
};

type CartDrawerProps = {
  open: boolean;
  lines: CartLine[];
  onClose: () => void;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
};

export function CartDrawer({
  open,
  lines,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
}: CartDrawerProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [details, setDetails] = useState<OrderDetails>(initialDetails);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasWhatsApp = Boolean(WHATSAPP_NUMBER);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lines.length || isSubmitting) return;

    const message = buildOrderMessage(lines, details);
    const whatsappUrl = buildWhatsAppUrl(WHATSAPP_NUMBER, message);
    setIsSubmitting(true);

    try {
      if (whatsappUrl) {
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      } else {
        await navigator.clipboard.writeText(message);
        toast.success("Resumo do pedido copiado!", {
          description: "O envio direto será ativado quando o WhatsApp da loja for conectado.",
        });
      }
    } catch {
      toast.error("Não foi possível copiar o pedido", {
        description: "Tente novamente ou fale diretamente com a loja.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <button
        type="button"
        aria-label="Fechar sacola"
        className="absolute inset-0 cursor-default bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="cart-drawer relative flex h-full w-full max-w-lg flex-col border-l border-border bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-5 sm:px-7">
          <div>
            <p className="eyebrow">Seu plano de hoje</p>
            <h2 id={titleId} className="mt-1 font-display text-4xl font-bold uppercase">
              Sua sacola
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar sacola"
            className="icon-button"
          >
            <X className="size-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="mb-6 grid size-20 place-items-center rounded-full bg-secondary text-primary">
              <ShoppingBag className="size-8" strokeWidth={1.5} />
            </span>
            <h3 className="font-display text-3xl font-bold uppercase">A sacola está vazia</h3>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Escolha seus favoritos no cardápio. A gente cuida do resto do plano.
            </p>
            <button type="button" className="button-primary mt-7" onClick={onClose}>
              Explorar o cardápio
            </button>
          </div>
        ) : (
          <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
              <ul className="space-y-4">
                {lines.map(({ item, quantity }) => (
                  <li
                    key={item.id}
                    className="flex gap-4 rounded-lg border border-border bg-secondary/50 p-3"
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="h-20 w-20 shrink-0 rounded-md object-cover"
                      style={{ objectPosition: item.imagePosition ?? "center" }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold">{item.name}</h3>
                          <p className="mt-1 text-sm text-accent">
                            {formatCurrency(item.price * quantity)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remover ${item.name}`}
                          onClick={() => onRemove(item.id)}
                          className="text-muted-foreground transition-colors hover:text-primary"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="mt-3 inline-flex items-center rounded-md border border-border">
                        <button
                          type="button"
                          aria-label={`Diminuir quantidade de ${item.name}`}
                          className="grid size-8 place-items-center hover:text-primary"
                          onClick={() => onDecrement(item.id)}
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Aumentar quantidade de ${item.name}`}
                          className="grid size-8 place-items-center hover:text-primary"
                          onClick={() => onIncrement(item.id)}
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-7 grid gap-4">
                <label className="field-label">
                  Seu nome
                  <input
                    required
                    autoComplete="name"
                    value={details.customerName}
                    onChange={(event) =>
                      setDetails((current) => ({ ...current, customerName: event.target.value }))
                    }
                    className="field-input"
                    placeholder="Como podemos te chamar?"
                  />
                </label>

                <fieldset>
                  <legend className="field-label">Como você quer receber?</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["Entrega", "Retirada"] as const).map((option) => (
                      <label
                        key={option}
                        className={`choice-chip ${details.fulfillment === option ? "choice-chip-active" : ""}`}
                      >
                        <input
                          type="radio"
                          name="fulfillment"
                          value={option}
                          checked={details.fulfillment === option}
                          onChange={() =>
                            setDetails((current) => ({ ...current, fulfillment: option }))
                          }
                          className="sr-only"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {details.fulfillment === "Entrega" && (
                  <label className="field-label">
                    Endereço de entrega
                    <input
                      required
                      autoComplete="street-address"
                      value={details.address}
                      onChange={(event) =>
                        setDetails((current) => ({ ...current, address: event.target.value }))
                      }
                      className="field-input"
                      placeholder="Rua, número, bairro e complemento"
                    />
                  </label>
                )}

                <label className="field-label">
                  Observações <span className="font-normal text-muted-foreground">(opcional)</span>
                  <textarea
                    value={details.notes}
                    onChange={(event) =>
                      setDetails((current) => ({ ...current, notes: event.target.value }))
                    }
                    className="field-input min-h-20 resize-none"
                    placeholder="Ponto da carne, retirar ingrediente, troco..."
                  />
                </label>
              </div>
            </div>

            <div className="border-t border-border bg-card px-5 py-5 sm:px-7">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total dos itens</p>
                  {details.fulfillment === "Entrega" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Entrega e prazo confirmados pela loja.
                    </p>
                  )}
                </div>
                <p className="font-display text-3xl font-bold text-accent">
                  {formatCurrency(getCartTotal(lines))}
                </p>
              </div>
              <button type="submit" disabled={isSubmitting} className="button-primary w-full">
                {isSubmitting
                  ? "Preparando pedido..."
                  : hasWhatsApp
                    ? "Enviar pedido no WhatsApp"
                    : "Copiar resumo do pedido"}
              </button>
              {!hasWhatsApp && (
                <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                  O envio direto será ativado assim que o número da loja for informado.
                </p>
              )}
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
