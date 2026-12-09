const localImage = (filename: string) => ({
  url: `${import.meta.env.BASE_URL}site-images/${filename}`,
});

const burgerImage = localImage("hamburguer.png");
const hotdogImage = localImage("foto1.png");
const shrimpImage = localImage("foto2.png");
const iceCreamImage = localImage("foto3.png");
const acaiImage = localImage("foto4.png");
const mealImage = localImage("foto5.jpeg");
const crabImage = localImage("foto6.png");
const pastelImage = localImage("fundo-site.jpeg");

export const categories = ["Todos", "Pastéis", "Lanches", "Marmitas", "Açaí & gelatos"] as const;

export type CategoryFilter = (typeof categories)[number];

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  imagePosition?: string;
  category: Exclude<CategoryFilter, "Todos">;
  badge?: string;
};

// Demonstration content until the restaurant supplies its official menu and prices.
export const menuItems: MenuItem[] = [
  {
    id: "pastel-siri",
    name: "Pastel de siri",
    description: "Siri temperado, massa crocante e aquele toque da casa.",
    price: 14,
    image: crabImage.url,
    category: "Pastéis",
    badge: "O queridinho",
  },
  {
    id: "pastel-camarao",
    name: "Camarão com queijo",
    description: "Camarões suculentos, queijo derretido e massa bem dourada.",
    price: 24,
    image: shrimpImage.url,
    category: "Pastéis",
    badge: "Recheio generoso",
  },
  {
    id: "pastel-carne",
    name: "Carne com queijo",
    description: "Carne moída temperada e muito queijo puxando a cada mordida.",
    price: 12,
    image: pastelImage.url,
    imagePosition: "72% 46%",
    category: "Pastéis",
  },
  {
    id: "pastel-frango",
    name: "Frango com catupiry",
    description: "Frango desfiado, catupiry cremoso e crocância sem segredo.",
    price: 13,
    image: pastelImage.url,
    imagePosition: "78% 40%",
    category: "Pastéis",
  },
  {
    id: "burger-casa",
    name: "Burger da casa",
    description: "Blend suculento, queijo derretido e pão dourado na chapa.",
    price: 24,
    image: burgerImage.url,
    category: "Lanches",
    badge: "Saiu da toca",
  },
  {
    id: "hot-dog",
    name: "Cachorro-quente da casa",
    description: "Pão macio, recheio caprichado e batata palha até a última ponta.",
    price: 18,
    image: hotdogImage.url,
    category: "Lanches",
  },
  {
    id: "marmita-casa",
    name: "Marmita da casa",
    description: "Arroz, feijão, proteína do dia e acompanhamentos fresquinhos.",
    price: 22,
    image: mealImage.url,
    category: "Marmitas",
  },
  {
    id: "acai-500",
    name: "Açaí da casa · 500 ml",
    description: "Açaí cremoso com complementos à sua escolha.",
    price: 18,
    image: acaiImage.url,
    category: "Açaí & gelatos",
    badge: "Para refrescar",
  },
  {
    id: "gelato-gourmet",
    name: "Gelato gourmet",
    description: "Casquinha de chocolate, recheio cremoso e cobertura da casa.",
    price: 8,
    image: iceCreamImage.url,
    category: "Açaí & gelatos",
  },
];
