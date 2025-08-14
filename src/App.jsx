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
      setConvertedAmount((amount * rates[to]).toFixed(2));
    }
  }, [amount, from, to, rates]);

  return (
    <div
      className="w-full min-h-screen flex flex-wrap justify-center items-center bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url('https://images.pexels.com/photos/8919573/pexels-photo-8919573.jpeg')`,
      }}
    >
      {/* Dark overlay to make form pop */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Content */}
      <div className="w-full relative z-10 p-4">
        <div className="w-full max-w-md mx-auto border border-gray-300 rounded-lg p-5 backdrop-blur-sm bg-white/30 shadow-lg">
          <form
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            {/* From Section */}
            <div className="w-full mb-1">
              <InputBox
                label="From"
                amount={amount}
                currencyOptions={options}
                currencyNames={names}
                onCurrencyChange={(currency) => setFrom(currency)}
                selectCurrency={from}
                onAmountChange={(amt) => setAmount(amt)}
              />
            </div>

            {/* Swap Button */}
            <div className="relative w-full h-0.5">
              <button
                type="button"
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white rounded-md bg-blue-600 hover:bg-blue-700 text-white px-2 py-0.5 transition-all"
                onClick={swap}
              >
                swap
              </button>
            </div>

            {/* To Section */}
            <div className="w-full mt-1 mb-4">
              <InputBox
                label="To"
                amount={convertedAmount}
                currencyOptions={options}
                currencyNames={names}
                onCurrencyChange={(currency) => setTo(currency)}
                selectCurrency={to}
                amountDisable
              />
            </div>

            {/* Convert Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-all"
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
