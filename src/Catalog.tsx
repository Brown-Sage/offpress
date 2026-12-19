import { useEffect, useRef, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { money, products, sizes, type Product, type Line } from "./shop";

export function ProductPhoto({ p }: { p: Product }) {
  return (
    <div className="photo">
      <img
        src={`./shoes/${p.photo}.webp`}
        alt={`${p.brand} ${p.name} in ${p.colour}`}
      />
    </div>
  );
}
const arrivals = new Set([1, 4, 5, 6, 9, 11]);
export const collections = [
  { name: "Shop all", includes: () => true },
  { name: "New arrivals", includes: (p: Product) => arrivals.has(p.id) },
  { name: "Under ₹5,000", includes: (p: Product) => p.price < 5000 },
];

const campaigns = [
  { photo: 4, title: ["Full", "Throttle"], theme: "volt" },
  { photo: 15, title: ["Off the", "Grid"], theme: "wine" },
  { photo: 9, title: ["Air", "Time"], theme: "coral" },
];
function Campaign({ pick }: { pick: (p: Product) => void }) {
  const [slide, setSlide] = useState(0);
  const { photo, title, theme } = campaigns[slide];
  const p = products.find((product) => product.photo === photo)!;
  function step(offset: number) {
    setSlide((i) => (i + offset + campaigns.length) % campaigns.length);
  }
  return (
    <section
      className={`hero ${theme}`}
      aria-label="Featured sneakers"
      aria-roledescription="carousel"
    >
      <div className="stage wrap">
        <div className="feature" key={photo} aria-live="polite">
          <div className="feature-copy">
            <p className="eyebrow">
              {p.brand} {p.category}
            </p>
            <h1>
              {title[0]} <em>{title[1]}</em>
            </h1>
          </div>
          <div className="hero-photo">
            <ProductPhoto p={p} />
          </div>
          <div className="feature-name">
            <strong>
              {p.brand} {p.name}
            </strong>
            <span>{p.colour}</span>
          </div>
        </div>
        <button className="btn shop-drop" onClick={() => pick(p)}>
          Shop now <ArrowUpRight size={19} />
        </button>
        <div className="slides row">
          <span className="counter">
            0{slide + 1} <span>/ 0{campaigns.length}</span>
          </span>
          <button aria-label="Previous feature" onClick={() => step(-1)}>
            <ArrowLeft size={19} />
          </button>
          <button aria-label="Next feature" onClick={() => step(1)}>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </section>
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
  const [size, setSize] = useState(-1);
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
        <ProductPhoto p={p} />
        <div className="options stack">
          <div>
            <small>{p.brand}</small>
            <h2 id="choose">{p.name}</h2>
            <p>
              {p.colour} · {p.category}
            </p>
            <div className="prices">
              <b>{money(p.price)}</b>
              <s>{money(p.mrp)}</s>
              <strong>{p.discount}% off</strong>
            </div>
          </div>
          <div className="stack tight">
            <b>Select size</b>
            <div className="size-grid">
              {sizes.map((s, i) => (
                <button
                  className="spread choice"
                  aria-pressed={i === size}
                  key={s}
                  onClick={() => setSize(i)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <button className="btn" disabled={size < 0} onClick={() => add(line)}>
            <ShoppingBag size={18} /> Add to bag · {money(p.price)}
          </button>
        </div>
      </div>
    </dialog>
  );
}
const categories = ["All shoes", ...new Set(products.map((p) => p.category))];
export default function Catalog({
  collection,
  saved,
  query,
  search,
  likes,
  toggle,
  add,
  home,
  viewBag,
  inBag,
}: {
  collection: (typeof collections)[number];
  saved: boolean;
  query: string;
  search: (value: string) => void;
  likes: number[];
  toggle: (id: number) => void;
  add: (l: Line) => void;
  home: () => void;
  viewBag: () => void;
  inBag: number[];
}) {
  const [category, filter] = useState(categories[0]),
    [brand, setBrand] = useState("All brands"),
    [sort, order] = useState("Featured");
  const [picked, pick] = useState<Product>(),
    [loading, load] = useState(true);
  useEffect(() => {
    const previews = products.slice(0, 4).map((p) => {
      const img = new Image();
      img.src = `./shoes/${p.photo}.webp`;
      return img.decode();
    });
    Promise.allSettled(previews).then(() => load(false));
  }, []);
  const list = products.filter(
    (p) =>
      (!saved || likes.includes(p.id)) &&
      collection.includes(p) &&
      (category === categories[0] || category === p.category) &&
      (brand === "All brands" || brand === p.brand) &&
      `${p.name} ${p.brand} ${p.category} ${p.colour}`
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
      ) : query ? (
        <h1>Search results</h1>
      ) : collection === collections[0] ? (
        <Campaign pick={pick} />
      ) : (
        <h1>{collection.name}</h1>
      )}
      <div className="tools">
        <h2 className="lineup">
          The lineup <sup aria-live="polite">({list.length})</sup>
        </h2>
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
          <label className="sorting">
            <span>{brand}</span>
            <ChevronDown size={16} />
            <select
              aria-label="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            >
              {["All brands", ...new Set(products.map((p) => p.brand))].map(
                (name) => (
                  <option key={name}>{name}</option>
                ),
              )}
            </select>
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
        <div className="grid" aria-label="Loading sneakers">
          {products.slice(0, 4).map((p) => (
            <div className="photo loading" key={p.id} />
          ))}
        </div>
      ) : list.length ? (
        <div className="grid">
          {list.map((p, index) => {
            const liked = likes.includes(p.id),
              added = inBag.includes(p.id);
            return (
              <article
                key={p.id}
                style={{ animationDelay: `${Math.min(index, 5) * 45}ms` }}
              >
                <div className="image">
                  <span className="markdown">−{p.discount}%</span>
                  <button className="preview" onClick={() => pick(p)}>
                    <ProductPhoto p={p} />
                  </button>
                  <button
                    aria-label={`Save ${p.name}`}
                    aria-pressed={liked}
                    className="round like"
                    onClick={() => toggle(p.id)}
                  >
                    <Heart size={19} fill={liked ? "currentColor" : "none"} />
                  </button>
                  <div
                    className="quick"
                    role="group"
                    aria-label={`Quick add ${p.name}`}
                  >
                    <strong>Quick add · UK size</strong>
                    <div>
                      {sizes.map((size, i) => (
                        <button
                          key={size}
                          aria-label={`Add ${p.name}, ${size}`}
                          onClick={() => add({ id: p.id, size: i, qty: 1 })}
                        >
                          {size.slice(3)}
                        </button>
                      ))}
                    </div>
                  </div>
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
              : "No matching sneakers"}
          </h2>
          <p>
            {saved && !likes.length
              ? "Tap the heart on a pair to save it here."
              : "Try a different search or category."}
          </p>
          <button
            className="btn"
            onClick={() => {
              filter(categories[0]);
              setBrand("All brands");
              search("");
              if (saved || collection !== collections[0]) home();
            }}
          >
            Explore all sneakers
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
