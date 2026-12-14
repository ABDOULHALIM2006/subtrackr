export const categories = [
  "Streaming",
  "Musique",
  "Logiciels",
  "Jeux vidéo",
  "Productivité",
  "Autre",
] as const;
export const frequencies = ["weekly", "monthly", "quarterly", "yearly"] as const;
export type Frequency = (typeof frequencies)[number];
export function isFrequency(v: unknown): v is Frequency {
  return typeof v === "string" && (frequencies as readonly string[]).includes(v);
}
export type Subscription = {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  frequency: Frequency;
  renewal: string;
  description: string;
  created: string;
};
export type SubscriptionRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  frequency: string;
  renewal_date: string;
  description: string | null;
  created_at: string | null;
};
export function fromRow(row: SubscriptionRow): Subscription {
  const f: string = row.frequency;
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    currency: row.currency,
    frequency: isFrequency(f) ? f : "monthly",
    renewal: row.renewal_date,
    description: row.description ?? "",
    created: row.created_at ?? "",
  };
}
export function toRow(s: Subscription, userId: string) {
  return {
    user_id: userId,
    name: s.name,
    category: s.category,
    price: s.price,
    currency: s.currency,
    frequency: s.frequency,
    renewal_date: s.renewal,
    description: s.description,
  };
}
export const frequencyLabels = { weekly: "semaine", monthly: "mois", quarterly: "trimestre", yearly: "an" };
export function monthlyPrice(s: Subscription) {
  return s.frequency === "weekly"
    ? (s.price * 52) / 12
    : s.frequency === "yearly"
      ? s.price / 12
      : s.frequency === "quarterly"
        ? s.price / 3
        : s.price;
}
export function money(value: number, currency = "EUR") {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(value);
}
export function daysUntil(date: string, today = new Date()) {
  return Math.ceil(
    (new Date(`${date}T00:00:00`).getTime() -
      new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      86400000,
  );
}
export function dateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}
export const sampleSubscriptions: Subscription[] = [
  {
    id: "1",
    name: "Netflix",
    category: "Streaming",
    price: 13.49,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-12",
    description: "Forfait Standard",
    created: "2026-12-09",
  },
  {
    id: "2",
    name: "Spotify",
    category: "Musique",
    price: 11.12,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-14",
    description: "Premium individuel",
    created: "2026-12-08",
  },
  {
    id: "3",
    name: "Notion",
    category: "Productivité",
    price: 9.5,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-16",
    description: "Forfait Plus",
    created: "2026-12-07",
  },
  {
    id: "4",
    name: "Adobe Creative Cloud",
    category: "Logiciels",
    price: 23.99,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-20",
    description: "Photographie et création",
    created: "2026-12-06",
  },
  {
    id: "5",
    name: "Figma",
    category: "Logiciels",
    price: 15,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-22",
    description: "Professional",
    created: "2026-12-05",
  },
  {
    id: "6",
    name: "iCloud+",
    category: "Autre",
    price: 2.99,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-24",
    description: "200 Go de stockage",
    created: "2026-12-04",
  },
  {
    id: "7",
    name: "YouTube Premium",
    category: "Streaming",
    price: 12.99,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-27",
    description: "Sans publicité",
    created: "2026-12-03",
  },
  {
    id: "8",
    name: "Xbox Game Pass",
    category: "Jeux vidéo",
    price: 14.99,
    currency: "EUR",
    frequency: "monthly",
    renewal: "2026-12-30",
    description: "PC Game Pass",
    created: "2026-12-02",
  },
];
