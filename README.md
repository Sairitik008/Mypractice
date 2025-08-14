# Currency Converter (React + Tailwind)

A minimal, production‑ready currency converter built with **React**, **custom hooks**, and **Tailwind CSS**. It fetches **live exchange rates** and shows user‑friendly currency names in the dropdown. The UI updates instantly as you type, and you can swap base/target currencies with one click.

---

## Features

- **Live rates** using a simple REST API
- **Instant conversion** as you type (no submit required)
- **Swap** base ↔ target currency
- **Readable currency names** (e.g., `Indian Rupee (INR)`)
- Clean, responsive UI with **Tailwind CSS**
- Robust error handling and easy API swap (plug‑and‑play)

---

## Project Structure

```
src/
  components/
    InputBox.jsx         # Reusable input + currency selector
  hooks/
    useCurrencyInfo.js   # Fetches exchange rates & currency names
  App.jsx                # Main app (state + orchestration)
  main.jsx               # React entry
  index.css              # Tailwind base/styles
```

> Filenames can be `.js` or `.jsx` depending on your setup.

---

## Quick Start

> Prereqs: Node 18+ and npm/pnpm/yarn installed.

```bash
# install deps
npm install

# start dev server (Vite/CRA/Next – whichever your project uses)
npm run dev    # or: npm start
```

Open the printed URL (often `http://localhost:5173` for Vite or `http://localhost:3000` for CRA).

---

## 🔌 APIs Used (Default Configuration)

- **Rates**: `https://open.er-api.com/v6/latest/{BASE}`
  Returns an object with `rates` keyed by currency code.
- **Currency Names** (static list): `https://openexchangerates.org/api/currencies.json`

> Why two endpoints? The first gives **numbers** (rates), the second gives **human‑readable names** (e.g., `INR → Indian Rupee`). Names endpoint is static and can be fetched once.

### Switching to another rates API

If you prefer, you can swap to an alternative API like **HexaRate**:

```
GET https://hexarate.paikama.co/latest?base={BASE}
```

Update the fetch call in `useCurrencyInfo.js` (see **Hook** section below) and keep the rest of the app untouched. If the JSON shape differs, adapt the path where we read `rates`.

---

## Architecture & Data Flow

```text
App.jsx
 ├─ holds UI state: amount, from, to, convertedAmount
 ├─ calls useCurrencyInfo(from) → { rates, names }
 ├─ derives options = Object.keys(rates)
 ├─ recomputes convertedAmount whenever amount|from|to|rates change
 └─ renders two <InputBox/> components (From / To)

InputBox.jsx
 ├─ number input (Amount)
 └─ <select> for currency code (shows friendly name if available)

useCurrencyInfo.js (custom hook)
 ├─ fetch rates for current `from` (base) currency
 └─ fetch currency names once (static list)
```

**Conversion formula**
`convertedAmount = amount * rates[targetCode]`

**Swap flow**
When **Swap** is clicked:

1. Temporarily store current `from` and `amount`.
2. Set `from = to` and `to = tempFrom`.
3. Move values: `amount = convertedAmount`, `convertedAmount = tempAmount`.

This avoids async state pitfalls by using local temps.

---

## Components & Hooks (Deep Dive)

### `App.jsx`

Responsibilities:

- Keeps all app state (`amount`, `from`, `to`, `convertedAmount`).
- Subscribes to `useCurrencyInfo(from)` which returns `{ rates, names }`.
- Derives the `options` array (`Object.keys(rates)`).
- Recomputes `convertedAmount` in a `useEffect` whenever relevant inputs change.
- Wires the `From` and `To` `InputBox` components.
- Handles **swap** button behavior.

Key patterns used:

- **Derived State**: `options` and `convertedAmount` are derived from `rates`, `amount`, and `to`.
- **Non‑blocking UI**: Conversion runs in `useEffect` to keep the input snappy.
- **Uppercased codes**: Internally we use uppercase (`USD`, `INR`) to match API responses.

### `InputBox.jsx`

A controlled, reusable component that combines:

- A numeric input (`type="number"`) for the amount
- A `<select>` for currency code

Important details:

- Uses **`onChange`** for the `<input>` and `<select>` (not `onCurrencyChange`, which is not a DOM event).
- Accepts `amountDisable` and `currencyDisable` to lock fields (e.g., read‑only “To” box).
- Renders human‑readable names when provided (`currencyNames[code] ? "Name (CODE)" : code`).

### `useCurrencyInfo.js`

A **custom hook** responsible for data fetching and shaping. It returns a uniform shape:

```js
{
  rates: { USD: 1, INR: 83.1, EUR: 0.92, ... },
  names: { USD: 'United States Dollar', INR: 'Indian Rupee', ... }
}
```

Robust behavior:

- Returns `{}` when data is missing / on network error.
- Fetches currency names and caches them in state; you may memoize or persist as needed.
- Easy to swap the rates API without touching UI components.

---

## Key Code Snippets

> These snippets reflect the **fixed** implementation discussed in chat. Adapt names/extensions as needed.

### `useCurrencyInfo.js`

```jsx
import { useEffect, useState } from "react";

function useCurrencyInfo(baseCode) {
  const [rates, setRates] = useState({});
  const [names, setNames] = useState({});

  useEffect(() => {
    let cancelled = false;

    // 1) Fetch exchange rates for the base currency
    fetch(`https://open.er-api.com/v6/latest/${baseCode}`)
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json && json.rates) setRates(json.rates);
      })
      .catch((err) => {
        console.error("Rate fetch error:", err);
        if (!cancelled) setRates({});
      });

    // 2) Fetch currency names (static list). Could be done once globally.
    fetch("https://openexchangerates.org/api/currencies.json")
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json) setNames(json);
      })
      .catch((err) => console.error("Names fetch error:", err));

    return () => {
      cancelled = true; // avoid setting state on unmounted component
    };
  }, [baseCode]);

  return { rates, names };
}

export default useCurrencyInfo;
```

### `InputBox.jsx`

```jsx
import { useId } from "react";

function InputBox({
  label,
  amount,
  onAmountChange,
  onCurrencyChange,
  currencyOptions = [],
  currencyNames = {},
  selectCurrency = "USD",
  amountDisable = false,
  currencyDisable = false,
  className = "",
}) {
  const amountInputId = useId();

  return (
    <div className={`bg-white p-3 rounded-lg text-sm flex ${className}`}>
      <div className="w-1/2">
        <label
          className="text-black/40 mb-2 inline-block"
          htmlFor={amountInputId}
        >
          {label}
        </label>
        <input
          id={amountInputId}
          className="outline-none w-full bg-transparent py-1.5"
          type="number"
          placeholder="Amount"
          disabled={amountDisable}
          value={amount}
          onChange={(e) => onAmountChange?.(Number(e.target.value))}
        />
      </div>

      <div className="w-1/2 flex flex-wrap justify-end text-right">
        <p className="text-black/40 mb-2 w-full">Currency Type</p>
        <select
          className="rounded-lg px-1 py-1 bg-gray-100 cursor-pointer outline-none"
          value={selectCurrency}
          onChange={(e) => onCurrencyChange?.(e.target.value)}
          disabled={currencyDisable}
        >
          {currencyOptions.map((code) => (
            <option key={code} value={code}>
              {currencyNames[code] ? `${currencyNames[code]} (${code})` : code}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default InputBox;
```

### `App.jsx`

```jsx
import { useState, useEffect } from "react";
import useCurrencyInfo from "./hooks/useCurrencyInfo";
import InputBox from "./components/InputBox";

function App() {
  const [amount, setAmount] = useState(0);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [convertedAmount, setConvertedAmount] = useState(0);

  const { rates, names } = useCurrencyInfo(from);
  const options = Object.keys(rates);

  const swap = () => {
    const tempFrom = from;
    const tempAmount = amount;
    setFrom(to);
    setTo(tempFrom);
    setAmount(convertedAmount);
    setConvertedAmount(tempAmount);
  };

  useEffect(() => {
    if (rates[to]) {
      // keep as number or string with 2 decimals – either works for display
      const result = amount * rates[to];
      setConvertedAmount(
        Number.isFinite(result) ? Number(result.toFixed(2)) : 0
      );
    }
  }, [amount, from, to, rates]);

  return (
    <div
      className="w-full h-screen flex flex-wrap justify-center items-center bg-cover bg-no-repeat"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg')",
      }}
    >
      <div className="w-full">
        <div className="w-full max-w-md mx-auto border border-gray-60 rounded-lg p-5 backdrop-blur-sm bg-white/30">
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="w-full mb-1">
              <InputBox
                label="From"
                amount={amount}
                currencyOptions={options}
                currencyNames={names}
                onCurrencyChange={setFrom}
                selectCurrency={from}
                onAmountChange={setAmount}
              />
            </div>

            <div className="relative w-full h-0.5">
              <button
                type="button"
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white rounded-md bg-blue-600 text-white px-2 py-0.5"
                onClick={swap}
              >
                swap
              </button>
            </div>

            <div className="w-full mt-1 mb-4">
              <InputBox
                label="To"
                amount={convertedAmount}
                currencyOptions={options}
                currencyNames={names}
                onCurrencyChange={setTo}
                selectCurrency={to}
                amountDisable
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg"
            >
              Convert {from} to {to}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default App;
```

---

## Testing the Flow (Manual Checklist)

1. **Initial render**: Dropdowns fill with codes, “To” amount is 0.
2. **Type amount**: Converted value updates instantly.
3. **Change `From`**: Rates refetch and conversion recalculates.
4. **Change `To`**: Conversion recalculates with new code.
5. **Swap**: `from`/`to` and amounts swap correctly; converted value remains consistent.
6. **Network failure**: No crash; dropdown may be empty; console shows error.

---

## Troubleshooting & Common Pitfalls

- **`onCurrencyChange` doesn’t fire** → In `<select>`, you must use React’s DOM event **`onChange`**.
- **`res.json()` returns nothing** → Ensure you `return res.json()` (without braces) in `fetch().then(...)`.
- **`res[currency]` is undefined** → Rates live at `res.rates`, not at `res[BASE]`.
- **Both selects show the same currency** → Make sure `selectCurrency` for the second `InputBox` is `to`, not `from`.
- **Swap misbehaves** → Use temporary variables (`tempFrom`, `tempAmount`) to avoid async state clobbering.
- **Decimal quirks** → Use `Number(result.toFixed(2))` for display; keep raw numbers for further math if needed.
- **Empty dropdown on first load** → Wait for fetch to resolve; `options = Object.keys(rates)` will become non‑empty once data arrives.
- **CORS / network** → Test in the browser; some endpoints can be blocked on certain networks.

---

## Security & Production Notes

- This demo calls a public API **from the client**. For commercial apps, proxy requests through your backend to:

  - Hide API keys (if your provider needs one)
  - Add caching & rate‑limit protection

- Validate/guard amount input (e.g., disallow negatives if not needed).
- Consider **Intl.NumberFormat** for locale‑aware formatting.

---

## Performance Tips

- Debounce input for very large UIs (not strictly needed here).
- Cache currency names globally (Context/Redux/Zustand) to avoid refetching.
- Persist last selection (`from`, `to`, `amount`) in `localStorage` for user convenience.

---

## Accessibility

- Each input has a proper `<label htmlFor>` via `useId()`.
- Select and inputs are keyboard‑navigable.
- Ensure contrast of text on the background image is sufficient; Tailwind utility classes can be adjusted.

---

## Extending the
