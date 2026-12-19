import { useEffect, useRef, useState } from "react";
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  Heart,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { item, money, products, sizes, type Product, type Line } from "./shop";

export function Print({ p }: { p: Product }) {
  return (
    <div className="wall" style={{ backgroundColor: p.wall }}>
      <img src={`./art/${p.id}.svg`} alt={`${p.name} art print`} />
    </div>
  );
}
function Picker({
  p,
  close,
  add,
}: {
  p: Product;
  close: () => void;
  add: (l: Line) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const line = { id: p.id, size, qty: 1 };
  return (
    <dialog
      ref={ref}
      aria-labelledby="choose"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="picker">
        <button className="round dismiss" aria-label="Close" onClick={close}>
          <X />
        </button>
        <Print p={p} />
        <div className="options stack">
          <div>
            <small>{p.brand}</small>
            <h2 id="choose">{p.name}</h2>
            <p>Unframed · 300 gsm matte paper</p>
          </div>
          <div className="stack tight">
            <b>Choose print size</b>
            {sizes.map((s, i) => (
              <button
                className="spread choice"
                aria-pressed={i === size}
                key={s}
                onClick={() => setSize(i)}
              >
                {s} {i === size && <Check size={16} />}
                <b>{money(item({ ...line, size: i }).price)}</b>
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => add(line)}>
            <ShoppingBag size={18} /> Add to bag · {money(item(line).price)}
          </button>
        </div>
      </div>
    </dialog>
  );
}
const categories = [
  "All prints",
  "Illustration",
  "Typography",
  "Nature",
  "Abstract",
];
export default function Catalog({
  saved,
  likes,
  toggle,
  add,
  home,
  viewBag,
  inBag,
}: {
  saved: boolean;
  likes: number[];
  toggle: (id: number) => void;
  add: (l: Line) => void;
  home: () => void;
  viewBag: () => void;
  inBag: number[];
}) {
  const [query, search] = useState(""),
    [category, filter] = useState(categories[0]),
    [sort, order] = useState("Featured");
  const [picked, pick] = useState<Product>(),
    [loading, load] = useState(true);
  useEffect(() => {
    const previews = products.slice(0, 4).map((p) => {
      const img = new Image();
      img.src = `./art/${p.id}.svg`;
      return img.decode();
    });
    Promise.allSettled(previews).then(() => load(false));
  }, []);
  const list = products.filter(
    (p) =>
      (!saved || likes.includes(p.id)) &&
      (category === categories[0] || category === p.category) &&
      `${p.name} ${p.brand} ${p.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort !== "Featured")
    list.sort((a, b) =>
      sort === "Biggest discount"
        ? b.discount - a.discount
        : sort === "Price: low to high"
          ? a.price - b.price
          : b.price - a.price,
    );
  return (
    <>
      {saved ? (
        <h1>Wishlist</h1>
      ) : (
        <section className="hero">
          <div>
            <h1>
              Wall candy<span>.</span>
            </h1>
            <p>Original art prints for not-so-boring walls.</p>
          </div>
          <img src="./bloom.svg" alt="" />
          <svg
            className="doodle"
            viewBox="0 0 130 70"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 45C45 72 91 5 61 9C37 12 60 78 123 33M100 31L123 33L115 54" />
          </svg>
        </section>
      )}
      <div className="tools">
        <div className="filters">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => filter(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="controls">
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search prints"
              placeholder="Search prints"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label className="sorting">
            <ArrowDownUp size={17} />
            <span>{sort === "Featured" ? "Sort by" : sort}</span>
            <ChevronDown size={16} />
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              {[
                "Featured",
                "Price: low to high",
                "Price: high to low",
                "Biggest discount",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {loading ? (
        <div className="grid" aria-label="Loading prints">
          {products.slice(0, 4).map((p) => (
            <div className="wall loading" key={p.id} />
          ))}
        </div>
      ) : list.length ? (
        <div className="grid">
          {list.map((p) => {
            const liked = likes.includes(p.id),
              added = inBag.includes(p.id);
            return (
              <article key={p.id}>
                <div className="image">
                  <button className="preview" onClick={() => pick(p)}>
                    <Print p={p} />
                  </button>
                  <button
                    aria-label={`Save ${p.name}`}
                    aria-pressed={liked}
                    className="round like"
                    onClick={() => toggle(p.id)}
                  >
                    <Heart size={19} fill={liked ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="spread info">
                  <div>
                    <small>{p.brand}</small>
                    <h2>{p.name}</h2>
                  </div>
                  <button
                    className="round add"
                    aria-label={
                      added ? `View ${p.name} in bag` : `Add ${p.name}`
                    }
                    onClick={() => (added ? viewBag() : pick(p))}
                  >
                    {added ? <Check /> : <Plus />}
                  </button>
                </div>
                <div className="prices">
                  <b>{money(p.price)}</b>
                  <s>{money(p.mrp)}</s>
                  <strong>{p.discount}% off</strong>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty">
          <h2>
            {saved && !likes.length
              ? "No favourites yet"
              : "No matching prints"}
          </h2>
          <p>
            {saved && !likes.length
              ? "Tap the heart on a print to save it here."
              : "Try a different search or category."}
          </p>
          <button
            className="btn"
            onClick={() => {
              filter(categories[0]);
              search("");
              if (saved) home();
            }}
          >
            Explore all prints
          </button>
        </div>
      )}
      {picked && (
        <Picker
          p={picked}
          close={() => pick(undefined)}
          add={(line) => {
            add(line);
            pick(undefined);
          }}
        />
      )}
    </>
  );
}
