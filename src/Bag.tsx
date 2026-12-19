import { useState } from "react";
import {
  ArrowRight,
  BadgePercent,
  Check,
  ChevronRight,
  Copy,
  Heart,
  Minus,
  Plus,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { deal, item, money, offers, sizes, type Line, type Bill } from "./shop";
import { ProductPhoto } from "./Catalog";

export function Summary({ b, lines }: { b: Bill; lines?: Line[] }) {
  return (
    <div className="panel stack summary receipt">
      <div className="receipt-head spread">
        <h2>Order summary</h2>
        <span>OP / {String(b.count).padStart(2, "0")}</span>
      </div>
      {lines?.map((l) => (
        <div className="row" key={`${l.id}-${l.size}`}>
          <ProductPhoto p={item(l)} />
          <div>
            <b>{item(l).name}</b>
            <p>
              {sizes[l.size]} · Qty {l.qty}
            </p>
          </div>
        </div>
      ))}
      <div className="spread">
        Total MRP ({b.count})<span>{money(b.mrp)}</span>
      </div>
      <div className="spread">
        Product discount<span>−{money(b.discount)}</span>
      </div>
      <div className="spread">
        Coupon discount {b.code && `· ${b.code}`}
        <span>
          {b.saving ? "−" : ""}
          {money(b.saving)}
        </span>
      </div>
      <div className="spread">
        Delivery<span>{b.delivery ? money(b.delivery) : "Free"}</span>
      </div>
      <div className="spread total">
        Amount payable<span>{money(b.total)}</span>
      </div>
      <strong className="savings">
        You’re saving {money(b.saving + b.discount)} on this order
      </strong>
    </div>
  );
}
export function BagPage({
  b,
  lines,
  change,
  move,
  coupons,
  removeCode,
  checkout,
}: {
  b: Bill;
  lines: Line[];
  change: (l: Line, next?: Line) => void;
  move: (l: Line) => void;
  coupons: () => void;
  removeCode: () => void;
  checkout: () => void;
}) {
  return (
    <div className="columns">
      <div className="stack">
        <div className="row delivery">
          <Truck size={21} />
          {b.delivery
            ? `Add ${money(1000 - b.subtotal)} more for free delivery`
            : "You’ve unlocked free delivery!"}
        </div>
        {lines.map((l) => {
          const p = item(l);
          return (
            <div className="panel row bagline" key={`${l.id}-${l.size}`}>
              <ProductPhoto p={p} />
              <div className="stack tight">
                <div className="spread">
                  <h2>{p.name}</h2>
                  <button
                    aria-label={`Remove ${p.name}`}
                    onClick={() => change(l)}
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
                <p>
                  {p.brand} · {p.colour}
                </p>
                <select
                  value={l.size}
                  aria-label={`${p.name} size`}
                  onChange={(e) =>
                    change(l, { ...l, size: Number(e.target.value) })
                  }
                >
                  {sizes.map((s, i) => (
                    <option value={i} key={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <div className="spread">
                  <div className="row stepper">
                    <button
                      disabled={l.qty === 1}
                      aria-label={`Decrease ${p.name}`}
                      onClick={() => change(l, { ...l, qty: l.qty - 1 })}
                    >
                      <Minus size={16} />
                    </button>
                    {l.qty}
                    <button
                      aria-label={`Increase ${p.name}`}
                      onClick={() => change(l, { ...l, qty: l.qty + 1 })}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <b>{money(p.price * l.qty)}</b>
                </div>
                <button
                  className="move row"
                  aria-label={`Move to wishlist: ${p.name}, ${sizes[l.size]}`}
                  onClick={() => move(l)}
                >
                  <Heart size={16} /> Move to wishlist
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <aside className="stack">
        <div className="panel spread couponLink">
          <button className="row" onClick={coupons}>
            <BadgePercent />
            {b.code ? `${b.code} applied` : "Apply coupon"}
            <ChevronRight size={18} />
          </button>
          {b.code && (
            <button aria-label="Remove coupon" onClick={removeCode}>
              <X size={20} />
            </button>
          )}
        </div>
        <Summary b={b} />
        <button className="btn" onClick={checkout}>
          Checkout <ArrowRight size={19} />
        </button>
      </aside>
    </div>
  );
}
function CopyCode({ code }: { code: string }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback("Copied!");
    } catch {
      setFeedback("Select the code above to copy it manually.");
    }
  }
  return (
    <div className="copy-code">
      <button
        className="row"
        aria-label={`Copy code ${code}`}
        onClick={copy}
        onBlur={() => setFeedback("")}
      >
        <Copy size={15} /> Copy code
      </button>
      <span role="status">{feedback}</span>
    </div>
  );
}

export function Coupons({
  b,
  apply,
}: {
  b: Bill;
  apply: (code: string) => void;
}) {
  const [text, set] = useState(""),
    [error, warn] = useState("");
  const deals = offers
    .map((o) => deal(o, b.subtotal))
    .sort((a, b) => b.saving - a.saving);
  function submit() {
    const code = text.trim().toUpperCase(),
      d = deals.find((o) => o.code === code);
    if (!code) warn("Enter a coupon code.");
    else if (!d) warn("We don’t recognise that code. Check the spelling.");
    else if (d.reason) warn(d.reason);
    else apply(code);
  }
  return (
    <div className="columns">
      <div className="stack">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="row">
            <input
              aria-label="Coupon code"
              placeholder="Enter coupon code"
              value={text}
              onChange={(e) => {
                set(e.target.value);
                warn("");
              }}
            />
            <button className="btn">Apply</button>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </form>
        {[true, false].map((available) => {
          const group = deals.filter((o) => !!o.saving === available);
          return (
            <section className="stack" key={String(available)}>
              <h2>
                {available ? "Available" : "Unavailable"} ({group.length})
              </h2>
              {group.map((o) => (
                <div
                  className={`panel ticket stack tight ${available ? "" : "locked"}`}
                  key={o.code}
                >
                  <div className="spread">
                    <div className="row">
                      <code>{o.code}</code>
                      {o === deals[0] && available && (
                        <strong>Best offer</strong>
                      )}
                    </div>
                    {available && (
                      <button className="apply" onClick={() => apply(o.code)}>
                        {o.code === b.code ? (
                          <>
                            <Check size={16} /> Applied
                          </>
                        ) : (
                          `Apply · ${money(o.saving)} off`
                        )}
                      </button>
                    )}
                  </div>
                  <h3>{o.title}</h3>
                  <p>
                    {o.percent ? `Save up to ${money(o.cap)}` : "Flat discount"}{" "}
                    on orders worth {money(o.min)} or more.
                  </p>
                  <p>
                    Expires{" "}
                    {new Date(o.expiry).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </p>
                  {o.reason && <b>{o.reason}</b>}
                  <div className="spread ticket-actions">
                    <details>
                      <summary>Terms</summary>One code per order. Minimum spend
                      excludes shipping. Valid through 11:59 pm IST on the
                      expiry date.
                    </details>
                    <CopyCode code={o.code} />
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <aside>
        <Summary b={b} />
      </aside>
    </div>
  );
}
