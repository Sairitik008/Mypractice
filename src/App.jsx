import { useCallback, useEffect, useRef, useState } from "react";

function App() {
  const [length, setLength] = useState(8);
  const [numberAllowed, setNumberAllowed] = useState(false);
  const [charAllowed, setCharAllowed] = useState(false);
  const [password, setPassword] = useState("");

  // useRef hook
  const passwordRef = useRef(null);

  // Helpers
  const getRandomIndex = (max) => {
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] % max;
    }
    return Math.floor(Math.random() * max);
  };

  const randomChar = (str) => str.charAt(getRandomIndex(str.length));

  const shuffleArray = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = getRandomIndex(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  };

  const passwordGenerator = useCallback(() => {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*-_+=[]{}~`";

    let pool = upper + lower;
    if (numberAllowed) pool += numbers;
    if (charAllowed) pool += symbols;

    // Always generate from letters; add required categories if toggled on
    const required = [];
    required.push(randomChar(upper + lower));
    if (numberAllowed) required.push(randomChar(numbers));
    if (charAllowed) required.push(randomChar(symbols));

    const targetLen = Math.max(length, required.length);
    const chars = [...required];

    for (let i = chars.length; i < targetLen; i++) {
      chars.push(randomChar(pool));
    }

    // Shuffle to avoid predictable placement of required chars
    shuffleArray(chars);

    setPassword(chars.slice(0, length).join(""));
  }, [length, numberAllowed, charAllowed]);

  // Copy to clipboard
  const copyPasswordToClipboard = useCallback(async () => {
    try {
      if (!password) return;
      if (passwordRef.current) {
        passwordRef.current.focus();
        passwordRef.current.select();
        // select full range explicitly (mobile-friendly)
        passwordRef.current.setSelectionRange(0, password.length);
      }
      await window.navigator.clipboard.writeText(password);
    } catch (err) {
      console.error("Failed to copy password:", err);
    }
  }, [password]);

  // Regenerate on changes
  useEffect(() => {
    passwordGenerator();
  }, [length, numberAllowed, charAllowed, passwordGenerator]);

  return (
    <>
      <div className="w-full max-w-md mx-auto shadow-md rounded-lg px-4 py-3 my-8 text-orange-500 bg-gray-800">
        <h1 className="text-white text-center py-4">Password Generator</h1>

        <div className="flex shadow rounded-lg overflow-hidden mb-4">
          <input
            type="text"
            value={password}
            className="outline-none w-full py-1 px-3"
            placeholder="Password"
            ref={passwordRef}
            readOnly
          />
          <button
            type="button"
            className="outline-none bg-blue-700 text-white px-3 py-0.5 shrink-0"
            onClick={copyPasswordToClipboard}
          >
            Copy
          </button>
        </div>

        <div className="flex text-sm gap-x-4 items-center flex-wrap">
          <div className="flex items-center gap-x-2">
            <input
              type="range"
              min={6}
              max={100}
              value={length}
              className="cursor-pointer"
              onChange={(e) => setLength(Number(e.target.value))}
            />
            <label>Length: {length}</label>
          </div>

          <div className="flex items-center gap-x-1">
            <input
              type="checkbox"
              id="numberInput"
              checked={numberAllowed}
              onChange={() => setNumberAllowed((prev) => !prev)}
            />
            <label htmlFor="numberInput">Numbers</label>
          </div>

          <div className="flex items-center gap-x-1">
            <input
              type="checkbox"
              id="characterInput"
              checked={charAllowed}
              onChange={() => setCharAllowed((prev) => !prev)}
            />
            <label htmlFor="characterInput">Characters</label>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
