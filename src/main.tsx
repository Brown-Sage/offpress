import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  ShoppingBag,
  Search,
  Truck,
} from "lucide-react";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./style.css";
import { bill, item, merge, money, sizes, type Bag } from "./shop";
import Catalog, { collections, ProductPhoto } from "./Catalog";
import { BagPage, Coupons, Summary } from "./Bag";
import Checkout from "./Checkout";

const empty: Bag = { lines: [], code: "" };
type Order = {
  id: string;
  time: number;
  method: string;
  total: number;
  lines: Bag["lines"];
};
function Success({ order, home }: { order: Order; home: () => void }) {
  const due = new Date(order.time);
  due.setDate(due.getDate() + 5);
  const cod = order.method === "Cash on delivery";
  return (
    <div className="success stack">
      <div className="tick">
        <Check size={38} />
      </div>
      <h1>Order confirmed!</h1>
      <p>
        Estimated delivery by{" "}
        <b>{due.toLocaleDateString("en-IN", { dateStyle: "long" })}</b>
      </p>
      <div className="panel stack receipt">
        <div className="spread receipt-head">
          <span className="wordmark">OFFPRESS</span>
          <span>Order receipt</span>
        </div>
        <div className="spread">
          <b>{order.id}</b>
          <p>
            {new Date(order.time).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
        {order.lines.map((l) => (
          <div className="row" key={`${l.id}-${l.size}`}>
            <ProductPhoto p={item(l)} />
            <div>
              <b>{item(l).name}</b>
              <p>
                {sizes[l.size]} · Qty {l.qty}
              </p>
            </div>
            <b className="end">{money(item(l).price * l.qty)}</b>
          </div>
        ))}
        <div className="spread total">
          {cod ? "Due on delivery" : "Amount paid"}
          <span>{money(order.total)}</span>
        </div>
        <div className="spread">
          Payment method<b>{order.method}</b>
        </div>
        <div className="receipt-end" aria-hidden="true">
          {order.id}
        </div>
      </div>
      <button className="btn" onClick={home}>
        Continue shopping <ArrowRight size={18} />
      </button>
      <button onClick={() => window.print()}>Print or save receipt</button>
    </div>
  );
}
const pages = ["shop", "wishlist", "bag", "coupons", "checkout", "success"];
function route() {
  const page = location.hash.slice(1);
  return pages.includes(page) ? page : "shop";
}
function App() {
  const [page, setPage] = useState(route),
    [busy, setBusy] = useState(false);
  const [query, search] = useState("");
  const [collection, setCollection] = useState(collections[0]);
  const [bag, setBag] = useState<Bag>(
    () =>
      JSON.parse(localStorage.getItem("offpress.shoes.bag") || "null") ?? empty,
  );
  const [likes, like] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("offpress.shoes.likes") || "[]"),
  );
  const [order, confirm] = useState<Order | null>(() =>
    JSON.parse(sessionStorage.getItem("offpress.shoes.order") || "null"),
  );
  const [notice, notify] = useState<{ text: string; undo?: Bag }>();
  const b = bill(bag),
    { lines } = bag;
  function go(path: string) {
    if (!busy) location.hash = path;
  }
  function home() {
    setCollection(collections[0]);
    search("");
    go("shop");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    function navigate() {
      if (busy) {
        location.replace("#checkout");
        return;
      }
      setPage(route());
      search("");
      notify(undefined);
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus();
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, [busy]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(undefined), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  function saveLikes(next: number[]) {
    like(next);
    localStorage.setItem("offpress.shoes.likes", JSON.stringify(next));
  }
  function update(next: Bag) {
    const value = { ...next, code: bill(next).code };
    setBag(value);
    localStorage.setItem("offpress.shoes.bag", JSON.stringify(value));
    notify(undefined);
    if (next.code && !value.code)
      notify({ text: `${next.code} no longer applies` });
  }
  function complete(method: string) {
    const receipt = {
      method,
      time: Date.now(),
      id: "OP-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      total: b.total,
      lines,
    };
    confirm(receipt);
    sessionStorage.setItem("offpress.shoes.order", JSON.stringify(receipt));
    update(empty);
    setBusy(false);
    history.replaceState(null, "", "#success");
    setPage("success");
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus();
  }
  const catalog = page === "shop" || page === "wishlist",
    success = page === "success" && order;
  const back = page === "coupons" || page === "checkout";
  return (
    <>
      <header>
        <div className="promo">
          <Truck size={15} /> Free delivery on orders above ₹999
        </div>
        <div className="wrap spread">
          <button disabled={busy} className="logo wordmark" onClick={home}>
            OFFPRESS<sup>®</sup>
          </button>
          {page === "shop" && (
            <nav className="collections" aria-label="Collections">
              {collections.map((group) => (
                <button
                  key={group.name}
                  aria-pressed={group === collection}
                  onClick={() => {
                    setCollection(group);
                    search("");
                  }}
                >
                  {group.name}
                </button>
              ))}
            </nav>
          )}
          {catalog && (
            <label className="search">
              <Search size={19} />
              <input
                type="search"
                aria-label="Search sneakers"
                placeholder="Search shoes or brands"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          )}
          <nav className="row actions" aria-label="Shopping">
            <button
              disabled={busy}
              className="wishlist row"
              onClick={() => go("wishlist")}
            >
              <span className="sr-only">Wishlist</span>
              <Heart fill={likes.length ? "currentColor" : "none"} size={21} />
              {likes.length > 0 && (
                <span key={likes.length}>{likes.length}</span>
              )}
            </button>
            <button
              disabled={busy}
              className="btn bag"
              onClick={() => go("bag")}
            >
              <ShoppingBag size={18} />
              Bag{" "}
              <span aria-live="polite">
                <b key={b.count}>{b.count}</b>
              </span>
            </button>
          </nav>
        </div>
      </header>
      <main className={`wrap ${catalog ? "catalog" : ""}`} tabIndex={-1}>
        {catalog ? (
          <Catalog
            key={page + collection.name}
            collection={page === "wishlist" ? collections[0] : collection}
            query={query}
            search={search}
            saved={page === "wishlist"}
            likes={likes}
            toggle={(id) => {
              const next = likes.includes(id)
                ? likes.filter((n) => n !== id)
                : [...likes, id];
              saveLikes(next);
            }}
            add={(l) => {
              update({ ...bag, lines: merge(lines, l) });
              notify({ text: `${item(l).name} · ${sizes[l.size]} added` });
            }}
            inBag={lines.map((l) => l.id)}
            home={home}
            viewBag={() => go("bag")}
          />
        ) : success ? (
          <Success order={order} home={home} />
        ) : !lines.length ? (
          <div className="empty">
            <ShoppingBag size={54} />
            <h1>Your bag is empty</h1>
            <p>Find your next pair.</p>
            <button className="btn" onClick={home}>
              Explore sneakers
            </button>
          </div>
        ) : (
          <>
            <button
              className="row back"
              disabled={busy}
              onClick={() => go(back ? "bag" : "shop")}
            >
              <ArrowLeft size={17} />{" "}
              {back ? "Back to bag" : "Continue shopping"}
            </button>
            <h1>
              {page === "checkout"
                ? "Checkout"
                : page === "coupons"
                  ? "Coupons"
                  : `Your bag (${b.count})`}
            </h1>
            {page === "checkout" ? (
              <Checkout
                total={b.total}
                summary={<Summary b={b} lines={lines} />}
                onSuccess={complete}
                onBusy={setBusy}
              />
            ) : page === "coupons" ? (
              <Coupons
                b={b}
                apply={(code) => {
                  update({ lines, code });
                  go("bag");
                }}
              />
            ) : (
              <BagPage
                b={b}
                lines={lines}
                move={(l) => {
                  if (!likes.includes(l.id)) saveLikes([...likes, l.id]);
                  update({ ...bag, lines: lines.filter((row) => row !== l) });
                  notify({ text: `${item(l).name} moved to wishlist` });
                }}
                change={(l, next) => {
                  const rest = lines.filter((row) => row !== l);
                  update({
                    ...bag,
                    lines: !next
                      ? rest
                      : next.size === l.size
                        ? lines.map((row) => (row === l ? next : row))
                        : merge(rest, next),
                  });
                  if (!next)
                    notify({ text: `${item(l).name} removed`, undo: bag });
                }}
                coupons={() => go("coupons")}
                removeCode={() => update({ lines, code: "" })}
                checkout={() => go("checkout")}
              />
            )}
          </>
        )}
      </main>
      <footer>
        Made with{" "}
        <span role="img" aria-label="love">
          ❤️
        </span>{" "}
        by Aryan
      </footer>
      {notice && (
        <div className="toast row" role="status">
          {notice.text}
          {notice.undo ? (
            <button onClick={() => update(notice.undo!)}>Undo</button>
          ) : (
            catalog && <button onClick={() => go("bag")}>View bag →</button>
          )}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
