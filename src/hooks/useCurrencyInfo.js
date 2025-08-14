import { useEffect, useState } from "react";

function useCurrencyInfo(currency) {
    const [data, setData] = useState({});
    const [names, setNames] = useState({});

    useEffect(() => {
        // Fetch exchange rates
        fetch(`https://open.er-api.com/v6/latest/${currency}`)
            .then((res) => res.json())
            .then((res) => {
                if (res && res.rates) {
                    setData(res.rates);
                }
            })
            .catch((err) => console.error("Rate fetch error:", err));

        // Fetch currency names (only once)
        fetch("https://openexchangerates.org/api/currencies.json")
            .then((res) => res.json())
            .then((res) => setNames(res))
            .catch((err) => console.error("Names fetch error:", err));
    }, [currency]);

    return { rates: data, names };
}

export default useCurrencyInfo;
