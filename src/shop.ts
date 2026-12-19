const india = new Intl.NumberFormat("en-IN");
export const money = (n: number) => "₹" + india.format(n);
export const sizes = ["8 × 10 in", "12 × 15 in", "16 × 20 in"];
const upgrades = [0, 300, 700];
export const products = [
  ["Good Type", "Type Club", "Typography", 599, 799, "#e6dcd0"],
  ["Jardin Bleu", "Atelier Mai", "Nature", 799, 999, "#d8ded9"],
  ["Chat Noir", "Studio Neko", "Illustration", 699, 999, "#e7d9cc"],
  ["Rising Tide", "Sora Press", "Nature", 899, 1199, "#dbddd9"],
  ["Interference", "Form Office", "Abstract", 499, 799, "#e5dacf"],
  ["Caffè Roma", "Sunday Studio", "Illustration", 649, 999, "#dbdfd6"],
  ["Take It Easy", "Type Club", "Typography", 749, 999, "#e9d7ca"],
  ["Sun Orchard", "Atelier Mai", "Nature", 999, 1499, "#e1dfd7"],
  ["Form Study", "Form Office", "Abstract", 549, 699, "#d3dcd7"],
  ["Sardines", "Sunday Studio", "Illustration", 849, 999, "#e6dbcf"],
  ["Night Shift", "Type Club", "Typography", 799, 1299, "#dadad7"],
  ["Orbit", "Sora Press", "Abstract", 699, 899, "#dfd7cc"],
].map((row, i) => {
  const [name, brand, category, price, mrp, wall] = row as [
    string,
    string,
    string,
    number,
    number,
    string,
  ];
  return {
    id: i + 1,
    name,
    brand,
    category,
    price,
    mrp,
    wall,
    discount: Math.round((100 * (mrp - price)) / mrp),
  };
});
export type Product = (typeof products)[number];
export type Line = { id: number; size: number; qty: number };
export type Bag = { lines: Line[]; code: string };
export function item({ id, size }: Line) {
  const p = products[id - 1];
  return { ...p, price: p.price + upgrades[size], mrp: p.mrp + upgrades[size] };
}
export function merge(lines: Line[], next: Line) {
  const match = lines.find((l) => l.id === next.id && l.size === next.size);
  return match
    ? lines.map((l) => (l === match ? { ...l, qty: l.qty + next.qty } : l))
    : [...lines, next];
}
export const offers = [
  {
    code: "INK10",
    title: "10% off your prints",
    min: 399,
    percent: 10,
    cap: 150,
  },
  {
    code: "WALL150",
    title: "₹150 off your bag",
    min: 999,
    percent: 0,
    cap: 150,
  },
  {
    code: "STUDIO15",
    title: "15% off your prints",
    min: 1299,
    percent: 15,
    cap: 350,
  },
  {
    code: "GALLERY",
    title: "₹400 off your bag",
    min: 2499,
    percent: 0,
    cap: 400,
  },
  {
    code: "COLLECT",
    title: "20% off your prints",
    min: 3499,
    percent: 20,
    cap: 1200,
  },
].map((o, i) => ({ ...o, expiry: `2028-0${i + 1}-28` }));
export type Offer = (typeof offers)[number];
export function deal(o: Offer, subtotal: number, now = Date.now()) {
  const reason =
    now >= Date.parse(o.expiry + "T23:59:59.999+05:30") + 1
      ? "This code has expired"
      : subtotal < o.min
        ? `Add ${money(o.min - subtotal)} more to unlock`
        : "";
  const saving = reason
    ? 0
    : o.percent
      ? Math.min(o.cap, Math.round((subtotal * o.percent) / 100))
      : o.cap;
  return { ...o, reason, saving };
}
export function bill({ lines, code }: Bag, now = Date.now()) {
  let mrp = 0,
    subtotal = 0,
    count = 0;
  for (const l of lines) {
    const p = item(l);
    mrp += p.mrp * l.qty;
    subtotal += p.price * l.qty;
    count += l.qty;
  }
  const offer = offers.find((o) => o.code === code);
  const saving = offer ? deal(offer, subtotal, now).saving : 0;
  const delivery = subtotal > 999 || !count ? 0 : 49;
  return {
    count,
    mrp,
    subtotal,
    discount: mrp - subtotal,
    saving,
    code: saving ? code : "",
    delivery,
    total: subtotal - saving + delivery,
  };
}
export interface Bill {
  count: number;
  mrp: number;
  subtotal: number;
  discount: number;
  saving: number;
  code: string;
  delivery: number;
  total: number;
}
