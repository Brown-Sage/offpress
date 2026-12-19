const india = new Intl.NumberFormat("en-IN");
export const money = (n: number) => "₹" + india.format(n);
export const sizes = ["UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
function shoe(
  photo: number,
  name: string,
  brand: string,
  category: string,
  colour: string,
  price: number,
  mrp: number,
) {
  return {
    photo,
    name,
    brand,
    category,
    colour,
    price,
    mrp,
    discount: Math.round((100 * (mrp - price)) / mrp),
  };
}
export const products = [
  shoe(9, "Air Max 1", "Nike", "Lifestyle", "Cloud White / Coral", 5499, 7499),
  shoe(5, "Smash", "Puma", "Lifestyle", "Triple White", 999, 1999),
  shoe(15, "Old Skool", "Vans", "Skate", "Burgundy / White", 3299, 4999),
  shoe(27, "530", "New Balance", "Running", "Blush / Silver", 6999, 9999),
  shoe(
    25,
    "Air Jordan 1 Mid",
    "Jordan",
    "Basketball",
    "White / Gold",
    8499,
    11999,
  ),
  shoe(4, "SuperRep", "Nike", "Training", "Volt / Black", 4499, 7999),
  shoe(2, "Air Force 1 Low", "Nike", "Lifestyle", "Wheat / Black", 5699, 7999),
  shoe(
    19,
    "Chuck Taylor All Star",
    "Converse",
    "Lifestyle",
    "Red / White",
    2999,
    4299,
  ),
  shoe(1, "Free RN", "Nike", "Running", "Crimson / White", 4299, 6499),
  shoe(8, "Kyrie", "Nike", "Basketball", "Black / White", 5999, 8499),
  shoe(28, "RS-X", "Puma", "Running", "Peach / Cream", 3999, 6999),
  shoe(22, "Metcon", "Nike", "Training", "Black / Gum", 6499, 8999),
].map((p, i) => ({ ...p, id: i + 1 }));
export type Product = (typeof products)[number];
export type Line = { id: number; size: number; qty: number };
export type Bag = { lines: Line[]; code: string };
export function item({ id }: Line) {
  return products[id - 1];
}
export function merge(lines: Line[], next: Line) {
  const match = lines.find((l) => l.id === next.id && l.size === next.size);
  return match
    ? lines.map((l) => (l === match ? { ...l, qty: l.qty + next.qty } : l))
    : [...lines, next];
}
export const offers = [
  {
    code: "FIRST10",
    title: "10% off your bag",
    min: 999,
    percent: 10,
    cap: 400,
  },
  {
    code: "STEP500",
    title: "₹500 off your bag",
    min: 2999,
    percent: 0,
    cap: 500,
  },
  {
    code: "LACE15",
    title: "15% off your bag",
    min: 4999,
    percent: 15,
    cap: 900,
  },
  {
    code: "FRESH",
    title: "₹1,200 off your bag",
    min: 7999,
    percent: 0,
    cap: 1200,
  },
  {
    code: "ROTATION",
    title: "20% off your bag",
    min: 11999,
    percent: 20,
    cap: 2500,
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
export function shipping(subtotal: number) {
  return subtotal > 999 || !subtotal ? 0 : 49;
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
  const delivery = shipping(subtotal);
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
