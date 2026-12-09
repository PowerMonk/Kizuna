export interface Promotion {
  id: string;
  title: string;
  description: string;
  audience: string;
  status: "Activa" | "Programada" | "Borrador";
  starts: string;
  ends: string;
  redemptions: number;
  reach: number;
  accent: "ocean" | "mint" | "coral" | "lavender" | "gold" | "plum";
}

export const promotions: Promotion[] = [
  {
    id: "doble-visita",
    title: "Una visita, doble cariño",
    description: "Duplica tus puntos en tu próxima visita de lunes a jueves.",
    audience: "Clientes frecuentes",
    status: "Activa",
    starts: "Hoy",
    ends: "En 5 días",
    redemptions: 38,
    reach: 216,
    accent: "ocean",
  },
  {
    id: "vuelve-por-cafe",
    title: "Te guardamos tu mesa",
    description: "Un detalle de bienvenida para quienes nos extrañan.",
    audience: "Inactivos · 30 días",
    status: "Activa",
    starts: "Hace 3 días",
    ends: "En 11 días",
    redemptions: 21,
    reach: 148,
    accent: "mint",
  },
  {
    id: "primera-recompensa",
    title: "Tu primer regalo va por la casa",
    description: "Un impulso especial para quienes acaban de unirse.",
    audience: "Nuevos miembros",
    status: "Activa",
    starts: "Hace 1 semana",
    ends: "En 18 días",
    redemptions: 52,
    reach: 190,
    accent: "coral",
  },
  {
    id: "hora-dorada",
    title: "La hora dorada",
    description: "Suma puntos extra en las tardes más tranquilas.",
    audience: "Todos los clientes",
    status: "Programada",
    starts: "15 jun",
    ends: "30 jun",
    redemptions: 0,
    reach: 0,
    accent: "lavender",
  },
  {
    id: "cumpleanos",
    title: "Un café por tu cumpleaños",
    description: "Celebra su día con un regalo que se siente personal.",
    audience: "Cumpleaños del mes",
    status: "Activa",
    starts: "Todo el mes",
    ends: "30 jun",
    redemptions: 17,
    reach: 42,
    accent: "gold",
  },
  {
    id: "trae-a-alguien",
    title: "Lo bueno se comparte",
    description: "Invita a alguien nuevo y ambos reciben puntos de regalo.",
    audience: "Embajadores",
    status: "Borrador",
    starts: "Sin fecha",
    ends: "Sin fecha",
    redemptions: 0,
    reach: 0,
    accent: "plum",
  },
];

export const recentActivity = [
  { initials: "ML", name: "Mariana López", action: "sumó una visita", time: "Hace 4 min", points: "+25 pts" },
  { initials: "JR", name: "Jorge Ramírez", action: "canjeó un café de la casa", time: "Hace 18 min", points: "Canje" },
  { initials: "AV", name: "Ana Valdez", action: "se unió al programa", time: "Hace 32 min", points: "Nueva" },
  { initials: "DG", name: "Diego García", action: "sumó una visita", time: "Hace 1 h", points: "+25 pts" },
];

export const frequentCustomers = [
  { initials: "ML", name: "Mariana López", visits: "18 visitas", progress: "86%" },
  { initials: "JR", name: "Jorge Ramírez", visits: "14 visitas", progress: "72%" },
  { initials: "AV", name: "Ana Valdez", visits: "12 visitas", progress: "64%" },
];

export interface WalletMembership {
  id: string;
  name: string;
  category: string;
  points: number;
  goal: number;
  reward: string;
  memberSince: string;
  mark: string;
  theme: "coffee" | "fire" | "barber" | "nails" | "fitness";
}

export const walletMemberships: WalletMembership[] = [
  { id: "olmo", name: "Café Olmo", category: "Cafetería", points: 8, goal: 10, reward: "Un café de la casa", memberSince: "08/25", mark: "☕", theme: "coffee" },
  { id: "alitas", name: "Alitas Fuego", category: "Restaurante", points: 4, goal: 6, reward: "Papas gajo gratis", memberSince: "04/25", mark: "♨", theme: "fire" },
  { id: "norte", name: "Barbería Norte", category: "Barbería", points: 3, goal: 6, reward: "Corte clásico", memberSince: "02/25", mark: "✂", theme: "barber" },
  { id: "lumi", name: "Lumi Nails", category: "Estudio de uñas", points: 9, goal: 10, reward: "Diseño en 2 uñas", memberSince: "08/25", mark: "✦", theme: "nails" },
  { id: "pulso", name: "Pulso Gym", category: "Gimnasio", points: 12, goal: 20, reward: "Smoothie proteico", memberSince: "01/25", mark: "◆", theme: "fitness" },
];

export interface WalletOffer {
  id: string;
  businessId: WalletMembership["id"];
  businessName: string;
  title: string;
  detail: string;
  expires: string;
  mark: string;
  theme: WalletMembership["theme"];
}

export const walletOffers: WalletOffer[] = [
  { id: "olmo-doble-puntos", businessId: "olmo", businessName: "Café Olmo", title: "Una visita, doble cariño", detail: "Duplica tus puntos en tu próxima visita de lunes a jueves.", expires: "Hasta el domingo", mark: "☕", theme: "coffee" },
  { id: "olmo-pan-dulce", businessId: "olmo", businessName: "Café Olmo", title: "Pan dulce de cortesía", detail: "Acompaña tu bebida favorita con algo recién horneado.", expires: "Por la tarde", mark: "☕", theme: "coffee" },
  { id: "alitas-papas", businessId: "alitas", businessName: "Alitas Fuego", title: "Papas gajo para compartir", detail: "Pide tu platillo favorito y recibe una orden al centro.", expires: "Esta semana", mark: "♨", theme: "fire" },
  { id: "alitas-combo", businessId: "alitas", businessName: "Alitas Fuego", title: "Puntos al doble", detail: "Suma el doble en cualquier combo para compartir.", expires: "Hasta el domingo", mark: "♨", theme: "fire" },
  { id: "norte-perfilado", businessId: "norte", businessName: "Barbería Norte", title: "Perfilado por nuestra cuenta", detail: "Un detalle extra al reservar tu corte clásico.", expires: "Todo junio", mark: "✂", theme: "barber" },
  { id: "norte-doble-visita", businessId: "norte", businessName: "Barbería Norte", title: "Doble sello el jueves", detail: "Avanza más rápido en tu próxima visita entre semana.", expires: "Jueves", mark: "✂", theme: "barber" },
  { id: "lumi-diseno", businessId: "lumi", businessName: "Lumi Nails", title: "Un detalle para ti", detail: "Diseño sencillo de regalo al reservar tu próxima cita.", expires: "Todo junio", mark: "✦", theme: "nails" },
  { id: "lumi-puntos", businessId: "lumi", businessName: "Lumi Nails", title: "Doble brillo", detail: "Recibe puntos dobles en tu próxima manicura.", expires: "Quedan 8 días", mark: "✦", theme: "nails" },
  { id: "pulso-smoothie", businessId: "pulso", businessName: "Pulso Gym", title: "Recarga después de entrenar", detail: "Un smoothie proteico al completar tu rutina.", expires: "Esta semana", mark: "◆", theme: "fitness" },
  { id: "pulso-invitado", businessId: "pulso", businessName: "Pulso Gym", title: "Entrena acompañado", detail: "Invita a alguien y ambos suman puntos extra.", expires: "Todo junio", mark: "◆", theme: "fitness" },
];
