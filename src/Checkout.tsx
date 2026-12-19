import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, FormEvent, ReactNode } from "react";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  Info,
  Landmark,
  LoaderCircle,
  Pencil,
  Plus,
  Smartphone,
} from "lucide-react";
import { money } from "./shop";
import "./checkout.css";

type CheckoutProps = {
  total: number;
  summary: ReactNode;
  onSuccess: (method: string) => void;
  onBusy: (busy: boolean) => void;
};

function Field({
  label,
  error,
  ...input
}: ComponentProps<"input"> & { label: string; error?: string }) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const message = touched && error;
  return (
    <label className="co-field">
      <span>{label}</span>
      <input
        required
        {...input}
        autoComplete="off"
        onBlur={() => setTouched(true)}
        aria-invalid={!!message}
        aria-describedby={message ? id : undefined}
      />
      {message && (
        <small className="co-error" id={id}>
          {message}
        </small>
      )}
    </label>
  );
}

const savedAddress = {
  name: "Mira Shah",
  phone: "9876543210",
  street: "12, Paper Lane, Indiranagar",
  city: "Bengaluru",
  state: "Karnataka",
  pin: "560038",
};
type Address = typeof savedAddress;
const personName = /^(?=.*\p{L})[\p{L}\p{M} .’'-]{2,}$/u;
const addressFields: {
  key: keyof Address;
  label: string;
  pattern: RegExp;
  error: string;
}[] = [
  {
    key: "name",
    label: "Full name",
    pattern: personName,
    error: "Enter the recipient’s name.",
  },
  {
    key: "phone",
    label: "Mobile number",
    pattern: /^[6-9]\d{9}$/,
    error: "Use a 10-digit Indian mobile number.",
  },
  {
    key: "street",
    label: "House or flat number, street and area",
    pattern: /^.{5,}$/,
    error: "Include the building and street.",
  },
  { key: "city", label: "City", pattern: /\p{L}/u, error: "Enter a city." },
  {
    key: "state",
    label: "State or union territory",
    pattern: /\p{L}/u,
    error: "Enter a state or union territory.",
  },
  {
    key: "pin",
    label: "PIN code",
    pattern: /^[1-9]\d{5}$/,
    error: "Use a 6-digit Indian PIN code.",
  },
];

function AddressEditor({
  address,
  onSave,
  onCancel,
}: {
  address?: Address;
  onSave: (address: Address) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Address>(
    address ?? {
      name: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      pin: "",
    },
  );
  const [submitted, setSubmitted] = useState(false);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const next = { ...draft };
    for (const { key, pattern } of addressFields) {
      next[key] = draft[key].trim();
      if (!pattern.test(next[key])) {
        event.currentTarget
          .querySelector<HTMLInputElement>(`[name="${key}"]`)
          ?.focus();
        return;
      }
    }
    onSave(next);
  }
  return (
    <form className="co-grid" onSubmit={save} autoComplete="off" noValidate>
      {addressFields.map(({ key, label, pattern, error }) => {
        const numeric = key === "phone" || key === "pin";
        const invalid = submitted && !pattern.test(draft[key].trim());
        return (
          <label
            className={`co-field ${key === "street" ? "co-wide" : ""}`}
            key={key}
          >
            <span>{label}</span>
            <input
              name={key}
              value={draft[key]}
              autoFocus={key === "name"}
              required
              aria-invalid={invalid}
              aria-describedby={invalid ? `co-${key}` : undefined}
              inputMode={numeric ? "numeric" : "text"}
              maxLength={key === "pin" ? 6 : key === "phone" ? 10 : 120}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  [key]: numeric
                    ? e.target.value.replace(/\D/g, "")
                    : e.target.value,
                })
              }
            />
            {invalid && (
              <small id={`co-${key}`} className="co-error">
                {error}
              </small>
            )}
          </label>
        );
      })}
      <div className="co-actions co-wide">
        <button className="btn" type="submit">
          Save address
        </button>
        <button className="co-link" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function Delivery({
  editing,
  onEdit,
}: {
  editing: number | null;
  onEdit: (index: number | null) => void;
}) {
  const [addresses, setAddresses] = useState([savedAddress]);
  const [selected, setSelected] = useState(0);
  return (
    <section className="panel co-delivery" aria-labelledby="co-delivery-title">
      <div className="co-heading">
        <h2 id="co-delivery-title">
          {editing === null
            ? "Delivery address"
            : addresses[editing]
              ? "Edit address"
              : "New address"}
        </h2>
        {editing === null && (
          <button
            className="co-link"
            type="button"
            onClick={() => onEdit(addresses.length)}
          >
            <Plus size={16} /> Add address
          </button>
        )}
      </div>
      {editing === null ? (
        addresses.map((address, index) => (
          <div className="co-address" key={index}>
            <label>
              <input
                type="radio"
                name="delivery"
                checked={selected === index}
                onChange={() => setSelected(index)}
              />
              <span>
                <strong>{address.name}</strong>
                {address.street}
                <br />
                {address.city}, {address.state} {address.pin}
                <br />
                +91 {address.phone}
              </span>
            </label>
            <button
              className="co-link"
              type="button"
              onClick={() => onEdit(index)}
              aria-label={`Edit address for ${address.name}`}
            >
              <Pencil size={14} /> Edit
            </button>
          </div>
        ))
      ) : (
        <AddressEditor
          address={addresses[editing]}
          onCancel={() => onEdit(null)}
          onSave={(address) => {
            const next = [...addresses];
            next[editing] = address;
            setAddresses(next);
            setSelected(editing);
            onEdit(null);
          }}
        />
      )}
      <fieldset className="co-slots">
        <legend>Preferred delivery time</legend>
        <div className="co-choices">
          {["Any time", "9 am – 1 pm", "1 – 6 pm"].map((slot, index) => (
            <label key={slot}>
              <input
                type="radio"
                name="slot"
                defaultChecked={index === 0}
                value={slot}
              />
              {slot}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

const apps = ["Google Pay", "PhonePe", "Paytm"];
const popularBanks = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
];
const banks = [
  ...popularBanks,
  "AU Small Finance Bank",
  "Bank of Baroda",
  "Bank of India",
  "Bank of Maharashtra",
  "Bandhan Bank",
  "Canara Bank",
  "Central Bank of India",
  "City Union Bank",
  "CSB Bank",
  "DBS Bank",
  "DCB Bank",
  "Dhanlaxmi Bank",
  "Equitas Small Finance Bank",
  "Federal Bank",
  "HSBC",
  "IDBI Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
  "Indian Overseas Bank",
  "IndusInd Bank",
  "Jammu & Kashmir Bank",
  "Karnataka Bank",
  "Karur Vysya Bank",
  "Kotak Mahindra Bank",
  "Punjab & Sind Bank",
  "Punjab National Bank",
  "RBL Bank",
  "South Indian Bank",
  "Standard Chartered",
  "Tamilnad Mercantile Bank",
  "UCO Bank",
  "Ujjivan Small Finance Bank",
  "Union Bank of India",
  "YES Bank",
].sort();

const methods = [
  { name: "UPI", Icon: Smartphone },
  { name: "Card", Icon: CreditCard },
  { name: "Net banking", Icon: Landmark },
  { name: "Cash on delivery", Icon: Banknote },
] as const;
type Method = (typeof methods)[number]["name"];
const methodKey = "offpress.paymentMethod";

const blankCard = { number: "", expiry: "", cvv: "", name: "", saved: false };
type Card = typeof blankCard;
type CardErrors = { number: string; expiry: string; name: string; cvv: string };
function cardBrand(number: string) {
  if (number.startsWith("4")) return "Visa";
  const prefix = Number(number.slice(0, 4));
  if (/^5[1-5]/.test(number) || (prefix >= 2221 && prefix <= 2720))
    return "Mastercard";
  if (/^(60|65|81|82|508)/.test(number)) return "RuPay";
  return "";
}

function validNumber(number: string) {
  if (number.length !== 16) return false;
  let sum = 0;
  for (let i = 0; i < number.length; i++) {
    const digit = Number(number[i]) * (i % 2 === 0 ? 2 : 1);
    sum += digit > 9 ? digit - 9 : digit;
  }
  return sum % 10 === 0;
}

function validExpiry(value: string) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false;
  const [month, year] = value.split("/").map(Number);
  return new Date(2000 + year, month, 1).getTime() > Date.now();
}

function cardErrors(card: Card): CardErrors {
  const digits = card.number.replaceAll(" ", "");
  return {
    number: card.saved
      ? ""
      : !validNumber(digits)
        ? "Enter a valid 16-digit demo number."
        : !cardBrand(digits)
          ? "Use a Visa, Mastercard or RuPay demo card."
          : "",
    expiry:
      card.saved || validExpiry(card.expiry)
        ? ""
        : "Use MM/YY and a card that hasn’t expired.",
    name:
      card.saved || personName.test(card.name.trim())
        ? ""
        : "Enter the name on the card.",
    cvv: /^\d{3}$/.test(card.cvv) ? "" : "Enter the 3-digit security code.",
  };
}

function CardFields({
  card,
  errors,
  update,
}: {
  card: Card;
  errors: CardErrors;
  update: (card: Card) => void;
}) {
  const brand = cardBrand(card.number.replaceAll(" ", ""));
  return (
    <div className="co-grid">
      <button
        type="button"
        className="co-link co-wide"
        onClick={() => update({ ...blankCard, saved: !card.saved })}
      >
        {card.saved ? "Use another card" : "Use saved demo Visa •••• 4242"}
      </button>
      {card.saved ? (
        <strong className="co-saved">Visa •••• 4242</strong>
      ) : (
        <>
          <div className="co-wide co-number">
            <Field
              label="Card number"
              inputMode="numeric"
              placeholder="4111 1111 1111 1111"
              value={card.number}
              error={errors.number}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
                update({
                  ...card,
                  number: digits.replace(/(\d{4})(?=\d)/g, "$1 "),
                });
              }}
            />
            <strong aria-live="polite">{brand}</strong>
          </div>
          <Field
            label="Expiry (MM/YY)"
            inputMode="numeric"
            placeholder="MM/YY"
            value={card.expiry}
            error={errors.expiry}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
              update({
                ...card,
                expiry: digits.replace(/^(\d\d)(\d)/, "$1/$2"),
              });
            }}
          />
        </>
      )}
      <Field
        label="CVV"
        type="password"
        inputMode="numeric"
        placeholder="123"
        value={card.cvv}
        error={errors.cvv}
        onChange={(e) =>
          update({
            ...card,
            cvv: e.target.value.replace(/\D/g, "").slice(0, 3),
          })
        }
      />
      {!card.saved && (
        <div className="co-wide">
          <Field
            label="Name on card"
            value={card.name}
            placeholder="Mira Shah"
            maxLength={80}
            error={errors.name}
            onChange={(e) => update({ ...card, name: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}

export default function Checkout({
  total,
  summary,
  onSuccess,
  onBusy,
}: CheckoutProps) {
  const codAllowed = total < 5000;
  const [editing, setEditing] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [method, setMethod] = useState<Method>(() => {
    const last = localStorage.getItem(methodKey);
    if (!codAllowed && last === "Cash on delivery") return "UPI";
    return methods.find(({ name }) => name === last)?.name ?? "UPI";
  });
  const [upi, setUpi] = useState("");
  const [app, setApp] = useState("");
  const [bank, setBank] = useState("");
  const [card, setCard] = useState(blankCard);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const cancel = useRef<(() => void) | null>(null);
  const upiInput = useRef<HTMLInputElement>(null);
  useEffect(() => () => cancel.current?.(), []);
  useEffect(() => {
    if (failed) {
      upiInput.current?.focus();
      upiInput.current?.select();
    }
  }, [failed]);

  const validUpi =
    /^[a-z0-9][a-z0-9._-]*[a-z0-9]@[a-z][a-z0-9]{1,}$/i.test(upi.trim()) &&
    !upi.includes("..");
  const errors = method === "Card" ? cardErrors(card) : null;
  const valid =
    method === "UPI"
      ? !!app || validUpi
      : errors
        ? !(errors.number || errors.expiry || errors.name || errors.cvv)
        : method === "Net banking"
          ? !!bank
          : codAllowed;
  const canPay = valid && editing === null && !busy;

  function pay(event: FormEvent) {
    event.preventDefault();
    if (!canPay || cancel.current) return;
    const decline = method === "UPI" && upi.trim().toLowerCase() === "fail@upi";
    const label =
      method === "UPI" && app
        ? `UPI · ${app}`
        : method === "Net banking"
          ? `Net banking · ${bank}`
          : method === "Card"
            ? `${card.saved ? "Visa" : cardBrand(card.number.replaceAll(" ", ""))} card`
            : method;
    setBusy(true);
    setFailed(false);
    onBusy(true);
    const timer = window.setTimeout(() => {
      cancel.current = null;
      setBusy(false);
      onBusy(false);
      if (decline) {
        setFailed(true);
      } else {
        localStorage.setItem(methodKey, method);
        onSuccess(label);
      }
    }, 1500);
    cancel.current = () => {
      window.clearTimeout(timer);
      onBusy(false);
    };
  }

  return (
    <div className="checkout">
      <fieldset className="co-main" disabled={busy}>
        <Delivery editing={editing} onEdit={setEditing} />
        <form
          className="panel co-payment"
          id="co-payment"
          autoComplete="off"
          noValidate
          onSubmit={pay}
        >
          <h2>Payment method</h2>
          <p className="co-note">
            <Info size={17} /> Demo checkout only. Use test details, never real
            payment information. You won’t be charged.
          </p>
          {methods.map(({ name, Icon }) => {
            const disabled = name === "Cash on delivery" && !codAllowed;
            return (
              <div className="co-method" key={name}>
                <label className="co-method-title">
                  <input
                    type="radio"
                    name="method"
                    value={name}
                    disabled={disabled}
                    checked={method === name}
                    onChange={() => {
                      setMethod(name);
                      localStorage.setItem(methodKey, name);
                      setFailed(false);
                      setCard(blankCard);
                      setUpi("");
                      setApp("");
                    }}
                  />
                  <Icon size={20} />
                  <span>
                    {name}
                    {disabled && (
                      <small>Available for orders under {money(5000)}</small>
                    )}
                  </span>
                </label>
                {method === name && name === "UPI" && (
                  <div className="co-details">
                    <div className="co-choices">
                      {apps.map((option) => (
                        <label key={option}>
                          <input
                            type="radio"
                            name="app"
                            value={option}
                            checked={option === app}
                            onChange={() => {
                              setApp(option);
                              setUpi("");
                              setFailed(false);
                            }}
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                    <Field
                      label="Or enter a UPI ID"
                      ref={upiInput}
                      placeholder="name@upi"
                      value={upi}
                      required={!app}
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={100}
                      error={
                        upi && !validUpi ? "Use a UPI ID like name@upi." : ""
                      }
                      onChange={(e) => {
                        setUpi(e.target.value);
                        setApp("");
                        setFailed(false);
                      }}
                    />
                    {failed && (
                      <p role="alert" className="co-error">
                        Payment failed. No money was taken. Change the UPI ID or
                        choose another method, then retry.
                      </p>
                    )}
                  </div>
                )}
                {errors && name === "Card" && (
                  <div className="co-details">
                    <CardFields card={card} errors={errors} update={setCard} />
                  </div>
                )}
                {method === name && name === "Net banking" && (
                  <div className="co-details">
                    <div className="co-choices co-banks">
                      {popularBanks.map((option) => (
                        <label key={option}>
                          <input
                            type="radio"
                            name="bank"
                            checked={option === bank}
                            value={option}
                            onChange={() => setBank(option)}
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                    <label className="co-field">
                      All banks
                      <select
                        value={bank}
                        required
                        onChange={(e) => setBank(e.target.value)}
                      >
                        <option value="">Select your bank</option>
                        {banks.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
                {method === name &&
                  name === "Cash on delivery" &&
                  codAllowed && (
                    <p className="co-details">
                      Pay {money(total)} in cash when your order arrives.
                    </p>
                  )}
              </div>
            );
          })}
        </form>
      </fieldset>
      <aside className="co-aside" aria-label="Order summary">
        <button
          className="co-toggle"
          aria-expanded={expanded}
          aria-controls="order-breakdown"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Hide" : "Show"} order summary
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        <div id="order-breakdown" className="co-summary" tabIndex={0}>
          {summary}
        </div>
        <div className="co-pay" aria-live="polite">
          {editing !== null && (
            <small>Save or cancel the address to continue.</small>
          )}
          <button
            type="submit"
            form="co-payment"
            className="btn"
            disabled={!canPay}
          >
            {busy ? (
              <>
                <LoaderCircle className="co-spin" size={19} /> Processing
              </>
            ) : method === "Cash on delivery" ? (
              "Place order ·"
            ) : failed ? (
              "Retry payment ·"
            ) : (
              "Pay"
            )}
            <span className="money">{money(total)}</span>
            {!busy && <ArrowRight size={19} />}
          </button>
        </div>
      </aside>
    </div>
  );
}
