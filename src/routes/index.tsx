import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bike,
  Check,
  ClipboardList,
  Flame,
  Menu,
  MessageCircle,
  Plus,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const localImage = (filename: string) => ({
  url: `${import.meta.env.BASE_URL}site-images/${filename}`,
});

const burgerAsset = localImage("hamburguer.png");
const hotdogAsset = localImage("foto1.png");
const shrimpAsset = localImage("foto2.png");
const iceCreamAsset = localImage("foto3.png");
const acaiAsset = localImage("foto4.png");
const mealAsset = localImage("foto5.jpeg");
const crabAsset = localImage("foto6.png");
const logoHorizontalAsset = localImage("logo-grande-transparent.png");
const logoMarkAsset = localImage("logo-transparent.png");
const heroAsset = localImage("fundo-site.jpeg");
import { CartDrawer } from "@/components/CartDrawer";
import { categories, menuItems, type CategoryFilter, type MenuItem } from "@/data/menu";
import { formatCurrency, getCartCount, getCartTotal, type CartLine } from "@/lib/order";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "La Casa de Pastel | Fique refém desse sabor" },
      {
        name: "description",
        content:
          "Pastéis crocantes, lanches, marmitas, açaí e gelatos. Monte seu pedido no cardápio e envie direto para o WhatsApp do La Casa de Pastel.",
      },
      { property: "og:title", content: "La Casa de Pastel | Fique refém desse sabor" },
      {
        property: "og:description",
        content:
          "Crocância, recheio generoso e seu pedido a poucos cliques. Conheça o cardápio da casa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const marqueeItems = ["Pastéis", "Lanches", "Marmitas", "Açaí", "Gelatos", "Muito sabor"];

const gallery = [
  {
    src: shrimpAsset.url,
    alt: "Pastel crocante recheado com camarões e queijo",
    label: "Recheio sem economia",
  },
  {
    src: hotdogAsset.url,
    alt: "Cachorro-quente da casa com batata palha",
    label: "Clássicos da casa",
  },
  { src: crabAsset.url, alt: "Pastel de siri dourado e crocante", label: "Crocância de verdade" },
  { src: acaiAsset.url, alt: "Gelatos de açaí cremosos da casa", label: "Para refrescar" },
  {
    src: mealAsset.url,
    alt: "Marmitas com arroz, proteína, salada e acompanhamentos",
    label: "Comida de verdade",
  },
  {
    src: iceCreamAsset.url,
    alt: "Gelatos gourmet com casquinha de chocolate",
    label: "Um final feliz",
  },
];

function Index() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("Todos");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartReady, setCartReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("la-casa-cart");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const restored = parsed.flatMap((line: unknown) => {
            if (typeof line !== "object" || line === null) return [];
            if (!("id" in line) || !("quantity" in line)) return [];
            const item = menuItems.find((candidate) => candidate.id === line.id);
            const quantity = typeof line.quantity === "number" ? Math.floor(line.quantity) : 0;
            return item && quantity > 0 ? [{ item, quantity: Math.min(quantity, 99) }] : [];
          });
          setCart(restored);
        }
      }
    } catch {
      window.localStorage.removeItem("la-casa-cart");
    } finally {
      setCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    const storedLines = cart.map((line) => ({ id: line.item.id, quantity: line.quantity }));
    window.localStorage.setItem("la-casa-cart", JSON.stringify(storedLines));
  }, [cart, cartReady]);

  const filteredItems = useMemo(
    () =>
      activeCategory === "Todos"
        ? menuItems
        : menuItems.filter((item) => item.category === activeCategory),
    [activeCategory],
  );
  const cartCount = getCartCount(cart);
  const cartTotal = getCartTotal(cart);

  const addItem = (item: MenuItem) => {
    setCart((current) => {
      const existing = current.find((line) => line.item.id === item.id);
      return existing
        ? current.map((line) =>
            line.item.id === item.id
              ? { ...line, quantity: Math.min(line.quantity + 1, 99) }
              : line,
          )
        : [...current, { item, quantity: 1 }];
    });
    toast.success(`${item.name} entrou no plano`, {
      description: "Continue escolhendo ou abra a sacola para finalizar.",
    });
  };

  const incrementItem = (id: string) => {
    setCart((current) =>
      current.map((line) =>
        line.item.id === id ? { ...line, quantity: Math.min(line.quantity + 1, 99) } : line,
      ),
    );
  };

  const decrementItem = (id: string) => {
    setCart((current) =>
      current.flatMap((line) => {
        if (line.item.id !== id) return [line];
        return line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : [];
      }),
    );
  };

  const removeItem = (id: string) => {
    setCart((current) => current.filter((line) => line.item.id !== id));
  };

  const closeCart = useCallback(() => setCartOpen(false), []);

  const chooseCategory = (category: CategoryFilter) => {
    setActiveCategory(category);
    document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="overflow-x-clip bg-background">
      <div className="bg-primary px-4 py-2 text-center text-[0.65rem] font-bold tracking-[0.16em] text-primary-foreground uppercase sm:text-xs">
        O plano é simples: você pede. A gente frita. Você se apaixona.
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
        <div className="page-shell flex h-[4.75rem] items-center justify-between gap-5">
          <a href="#inicio" aria-label="La Casa de Pastel — início" className="shrink-0">
            <img
              src={logoHorizontalAsset.url}
              alt="La Casa de Pastel"
              className="h-16 w-56 object-contain sm:h-20 sm:w-64"
            />
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navegação principal">
            <a className="nav-link" href="#cardapio">
              Cardápio
            </a>
            <a className="nav-link" href="#a-casa">
              A casa
            </a>
            <a className="nav-link" href="#como-pedir">
              Como pedir
            </a>
            <a className="nav-link" href="#duvidas">
              Dúvidas
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="button-ghost relative hidden sm:inline-flex"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir sacola com ${cartCount} itens`}
            >
              <ShoppingBag className="size-4" />
              Sacola
              {cartCount > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </button>
            <a href="#cardapio" className="button-primary hidden md:inline-flex">
              Pedir agora <ArrowUpRight className="size-4" />
            </a>
            <button
              type="button"
              className="icon-button lg:hidden"
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="border-t border-border bg-background px-6 py-5 lg:hidden"
            aria-label="Menu móvel"
          >
            <div className="grid gap-1">
              {[
                ["Cardápio", "#cardapio"],
                ["A casa", "#a-casa"],
                ["Como pedir", "#como-pedir"],
                ["Dúvidas", "#duvidas"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="border-b border-border py-3 font-display text-xl font-bold uppercase"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {label}
                </a>
              ))}
              <button
                type="button"
                className="button-primary mt-4 sm:hidden"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCartOpen(true);
                }}
              >
                <ShoppingBag className="size-4" /> Abrir sacola ({cartCount})
              </button>
            </div>
          </nav>
        )}
      </header>

      <section id="inicio" className="grain relative min-h-[calc(100svh-7rem)] overflow-hidden">
        <img
          src={heroAsset.url}
          alt="Pastel dourado e crocante servido no La Casa de Pastel"
          className="hero-image absolute inset-y-0 right-0 h-full w-full object-cover object-[66%_center] md:w-[64%] md:object-center"
        />
        <div className="hero-backdrop absolute inset-0" />
        <div className="page-shell relative flex min-h-[calc(100svh-7rem)] items-center py-16 md:py-20">
          <div className="max-w-2xl">
            <div className="hero-enter flex items-center gap-3">
              <span className="h-px w-9 bg-primary" />
              <p className="eyebrow">Pastelaria • lanches • açaí</p>
            </div>
            <h1 className="hero-enter hero-enter-delay mt-7 font-display text-[clamp(5.4rem,12vw,10.5rem)] leading-[0.76] font-extrabold tracking-[-0.055em] uppercase">
              <span className="block">O crime é</span>
              <span className="block">ficar com</span>
              <span className="text-stroke block">fome.</span>
            </h1>
            <p className="hero-enter hero-enter-late mt-8 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Massa crocante, recheio generoso e sabor que prende na primeira mordida. Seu próximo
              pedido começa aqui.
            </p>
            <div className="hero-enter hero-enter-late mt-8 flex flex-wrap gap-3">
              <a href="#cardapio" className="button-primary">
                Quero meu pastel <ArrowDown className="size-4" />
              </a>
              <a href="#a-casa" className="button-secondary">
                Conhecer a casa
              </a>
            </div>
            <div className="hero-enter hero-enter-late mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {["Feito na hora", "Recheio generoso", "Crocância sem segredo"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <Check className="size-3.5 text-primary" /> {item}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="absolute right-4 bottom-8 hidden origin-right -rotate-90 font-display text-xs font-bold tracking-[0.25em] text-muted-foreground uppercase xl:block">
          Fique refém desse sabor
        </p>
      </section>

      <div className="overflow-hidden border-y border-primary-foreground/10 bg-primary py-4 text-primary-foreground">
        <div className="marquee-track">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center" aria-hidden={group === 1}>
              {marqueeItems.map((item) => (
                <span key={`${group}-${item}`} className="flex items-center">
                  <span className="px-6 font-display text-2xl font-extrabold tracking-wide uppercase sm:px-9 sm:text-3xl">
                    {item}
                  </span>
                  <Flame className="size-5" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section id="cardapio" className="bg-surface py-20 sm:py-28">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow">O cardápio da resistência</p>
              <h2 className="section-title mt-5">
                Escolha seu
                <br />
                <span className="text-primary">próximo vício.</span>
              </h2>
            </div>
            <div className="max-w-sm lg:text-right">
              <p className="text-sm leading-6 text-muted-foreground">
                Do pastel clássico ao açaí geladinho. Monte a sacola do seu jeito e envie tudo pelo
                WhatsApp.
              </p>
              <p className="mt-3 text-[0.65rem] font-semibold tracking-[0.14em] text-accent uppercase">
                Itens e preços ilustrativos
              </p>
            </div>
          </div>

          <div className="mt-10 flex gap-2 overflow-x-auto pb-3" aria-label="Filtrar cardápio">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`category-tab ${activeCategory === category ? "category-tab-active" : ""}`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <article key={item.id} className="menu-card">
                <div className="relative overflow-hidden bg-secondary">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="menu-card-image"
                    style={{ objectPosition: item.imagePosition ?? "center" }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
                  {item.badge && (
                    <span className="absolute top-4 left-4 rounded-sm bg-primary px-3 py-1.5 font-display text-xs font-bold tracking-wider text-primary-foreground uppercase">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-2 text-[0.65rem] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                    {item.category}
                  </p>
                  <h3 className="font-display text-3xl leading-none font-bold uppercase">
                    {item.name}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                    <p className="font-display text-3xl font-bold text-accent">
                      {formatCurrency(item.price)}
                    </p>
                    <button
                      type="button"
                      className="button-primary min-h-11 px-4 py-2 text-sm"
                      onClick={() => addItem(item)}
                      aria-label={`Adicionar ${item.name} à sacola por ${formatCurrency(item.price)}`}
                    >
                      <Plus className="size-4" /> Adicionar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="como-pedir" className="relative py-20 sm:py-28">
        <div className="page-shell">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="eyebrow">Sem complicação</p>
              <h2 className="section-title mt-5">
                Um plano
                <br />
                infalível.
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-muted-foreground">
                Você escolhe, a gente prepara. O resumo do pedido chega organizado no nosso WhatsApp
                para confirmar os detalhes.
              </p>
            </div>
            <ol className="grid gap-4">
              {[
                {
                  icon: ClipboardList,
                  number: "01",
                  title: "Monte sua sacola",
                  text: "Escolha os produtos, ajuste as quantidades e conte como você quer receber.",
                },
                {
                  icon: MessageCircle,
                  number: "02",
                  title: "Envie no WhatsApp",
                  text: "A mensagem já vai com itens, total, endereço e observações. Sem precisar digitar tudo.",
                },
                {
                  icon: Flame,
                  number: "03",
                  title: "A gente confirma",
                  text: "A loja confirma disponibilidade, prazo, entrega e pagamento antes de preparar seu pedido.",
                },
              ].map((step) => (
                <li
                  key={step.number}
                  className="group grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6"
                >
                  <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <step.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
                  </div>
                  <span className="hidden font-display text-5xl font-bold text-border sm:block">
                    {step.number}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="grain relative overflow-hidden bg-primary text-primary-foreground">
        <div className="page-shell relative grid min-h-[560px] items-center gap-10 py-16 lg:grid-cols-2">
          <div className="relative z-10">
            <p className="font-display text-sm font-bold tracking-[0.2em] uppercase">
              Além do pastel
            </p>
            <h2 className="mt-5 font-display text-[clamp(4rem,8vw,7.5rem)] leading-[0.84] font-extrabold tracking-[-0.04em] uppercase">
              A fome não
              <br />
              para por aqui.
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-primary-foreground/80">
              Burgers, cachorro-quente, marmitas e sobremesas geladas entram no plano. Porque cada
              fome pede um golpe diferente.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                className="button-secondary border-primary-foreground/25"
                onClick={() => chooseCategory("Lanches")}
              >
                Ver lanches <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                className="button-secondary border-primary-foreground/25"
                onClick={() => chooseCategory("Marmitas")}
              >
                Ver marmitas
              </button>
            </div>
          </div>
          <div className="relative flex items-center justify-center">
            <span className="absolute size-[85%] rounded-full border border-primary-foreground/20" />
            <span className="absolute size-[60%] rounded-full border border-primary-foreground/20" />
            <img
              src={burgerAsset.url}
              alt="Burger da casa com queijo derretido"
              loading="lazy"
              className="float-slow relative z-10 w-full max-w-xl"
            />
          </div>
        </div>
      </section>

      <section className="bg-surface py-20 sm:py-28">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Direto da nossa cozinha</p>
              <h2 className="section-title mt-5">
                De perto,
                <br />
                dá mais fome.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Fotos reais dos sabores que fazem parte do dia a dia da casa.
            </p>
          </div>
          <div className="mt-10 grid auto-rows-[190px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4">
            {gallery.map((photo, index) => (
              <figure
                key={photo.src}
                className={`group relative overflow-hidden rounded-lg border border-border bg-card ${index === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                <figcaption className="absolute right-4 bottom-4 left-4 font-display text-lg font-bold tracking-wide uppercase">
                  {photo.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="a-casa" className="py-20 sm:py-28">
        <div className="page-shell grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 -rotate-3 rounded-lg border border-primary" />
            <img
              src={logoMarkAsset.url}
              alt="Símbolo do La Casa de Pastel: metade pastel, metade máscara"
              loading="lazy"
              className="relative w-full rounded-lg border border-border"
            />
          </div>
          <div>
            <p className="eyebrow">Bem-vindo à La Casa</p>
            <h2 className="section-title mt-5">
              Não é só pastel.
              <br />
              <span className="text-primary">É personalidade.</span>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground">
              Aqui, a massa estala, o recheio transborda e cada pedido chega com a identidade da
              casa. Pastéis, lanches e sobremesas feitos para transformar aquela fome em vontade de
              repetir.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Massa crocante",
                "Feito na hora",
                "Recheio de verdade",
                "Sabor com identidade",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 border-b border-border py-3 font-display text-xl font-bold uppercase"
                >
                  <span className="grid size-7 place-items-center rounded-full bg-secondary text-primary">
                    <Check className="size-4" />
                  </span>
                  {feature}
                </div>
              ))}
            </div>
            <a href="#cardapio" className="button-primary mt-9">
              Sentir essa vontade <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </section>

      <section id="duvidas" className="border-t border-border bg-surface py-20 sm:py-28">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow">Antes da primeira mordida</p>
            <h2 className="section-title mt-5">
              Dúvidas
              <br />
              da gangue.
            </h2>
          </div>
          <div>
            {[
              {
                question: "Como faço meu pedido?",
                answer:
                  "Adicione os produtos à sacola, preencha seu nome e escolha entrega ou retirada. Ao finalizar, o WhatsApp abre com a mensagem pronta para você enviar à loja.",
              },
              {
                question: "Posso retirar meu pedido?",
                answer:
                  "Sim. Selecione “Retirada” na sacola. A equipe confirma pelo WhatsApp o local e o prazo para buscar seu pedido.",
              },
              {
                question: "Como confirmo entrega e pagamento?",
                answer:
                  "Depois que você enviar a mensagem, a loja confirma a disponibilidade dos itens, a taxa e o prazo de entrega, além das formas de pagamento aceitas.",
              },
              {
                question: "Tem opções além de pastel?",
                answer:
                  "Tem sim. O cardápio também apresenta lanches, marmitas, açaí e gelatos. Use os filtros para encontrar o que combina com sua fome.",
              },
            ].map((item) => (
              <details key={item.question} className="faq-item">
                <summary>{item.question}</summary>
                <p className="max-w-2xl pb-6 text-sm leading-7 text-muted-foreground">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background px-4 py-16 text-center sm:py-24">
        <div className="mx-auto max-w-4xl">
          <p className="eyebrow">A resistência acabou</p>
          <h2 className="mt-5 font-display text-[clamp(4rem,10vw,8.5rem)] leading-[0.82] font-extrabold tracking-[-0.04em] uppercase">
            Seu pastel está
            <br />
            <span className="text-stroke">te esperando.</span>
          </h2>
          <a href="#cardapio" className="button-primary mt-9">
            Montar meu pedido <ArrowUpRight className="size-4" />
          </a>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
        <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <img
              src={logoHorizontalAsset.url}
              alt="La Casa de Pastel"
              className="h-28 w-80 object-contain object-left"
            />
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
              Pastéis, lanches e muito sabor. Monte seu pedido online e finalize direto no WhatsApp.
            </p>
          </div>
          <div>
            <h3 className="eyebrow">Explore a casa</h3>
            <nav
              className="mt-5 grid gap-3 text-sm text-muted-foreground"
              aria-label="Navegação do rodapé"
            >
              <a href="#cardapio" className="hover:text-accent">
                Cardápio
              </a>
              <a href="#a-casa" className="hover:text-accent">
                A casa
              </a>
              <a href="#como-pedir" className="hover:text-accent">
                Como pedir
              </a>
              <a href="#duvidas" className="hover:text-accent">
                Dúvidas
              </a>
            </nav>
          </div>
          <div>
            <h3 className="eyebrow">Seu próximo pedido</h3>
            <button
              type="button"
              className="button-secondary mt-5 w-full"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag className="size-4" /> Abrir sacola
            </button>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Atendimento e confirmação do pedido pelo WhatsApp.
            </p>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="page-shell flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 La Casa de Pastel. Fique refém desse sabor.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Bike className="size-3.5" /> Entrega
              </span>
              <span className="flex items-center gap-1.5">
                <Store className="size-3.5" /> Retirada
              </span>
            </div>
          </div>
        </div>
      </footer>

      {cartCount > 0 && (
        <button
          type="button"
          className="button-primary fixed right-4 bottom-4 z-40 shadow-2xl sm:right-6 sm:bottom-6"
          onClick={() => setCartOpen(true)}
          aria-label={`Abrir sacola com ${cartCount} itens, total ${formatCurrency(cartTotal)}`}
        >
          <ShoppingBag className="size-5" />
          <span className="grid size-6 place-items-center rounded-full bg-primary-foreground text-xs text-primary">
            {cartCount}
          </span>
          <span className="hidden sm:inline">{formatCurrency(cartTotal)}</span>
        </button>
      )}

      <CartDrawer
        open={cartOpen}
        lines={cart}
        onClose={closeCart}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
      />
    </main>
  );
}
