
import { ShoppingBag, Send, MessageCircle } from "lucide-react";

const steps = [
  {
    number: "1.",
    title: "Arma tu lista",
    description:
      "Explora el catálogo y añade tus productos FARMASI favoritos.",
    icon: ShoppingBag,
    iconColor: "text-primary",
  },
  {
    number: "2.",
    title: "Envía por WhatsApp",
    description:
      "Generamos tu mensaje automático con productos y total listo.",
    icon: Send,
    iconColor: "text-green-700",
  },
  {
    number: "3.",
    title: "Coordinamos directo",
    description: "Confirmamos disponibilidad, entrega y detalles de tu pedido.",
    icon: MessageCircle,
    iconColor: "text-primary",
  },
];

export function HowToOrderSection() {
  return (
    <section
      id="como-pedir"
      aria-labelledby="how-to-order-heading"
      className="mx-auto my-6 flex w-full max-w-7xl flex-col gap-5 rounded-2xl bg-muted/50 p-5 sm:p-8 lg:my-10"
    >
      <h2
        id="how-to-order-heading"
        className="font-headline text-xl font-bold text-foreground sm:text-2xl"
      >
        ¿Cómo hacer tu pedido?
      </h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <div
              key={step.number}
              className="flex items-start gap-3 rounded-lg bg-card p-4 shadow-sm sm:p-5"
            >
              <Icon
                className={`mt-0.5 size-7 shrink-0 ${step.iconColor}`}
                aria-hidden="true"
              />

              <div className="flex flex-col gap-1">
                <h3 className="font-title text-base font-semibold text-foreground">
                  {step.number} {step.title}
                </h3>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
