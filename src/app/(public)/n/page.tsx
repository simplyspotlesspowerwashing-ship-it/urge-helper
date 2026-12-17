"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Quick hide: a plain, working calculator. Double-tap the display to go back. */
export default function NeutralPage() {
  const router = useRouter();
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);

  useEffect(() => {
    document.title = "Calculator";
  }, []);

  const calc = (a: number, b: number, o: string) => (o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : b === 0 ? NaN : a / b);
  const press = (k: string) => {
    if (/^[0-9]$/.test(k)) {
      setDisplay((d) => (fresh || d === "0" ? k : (d + k).slice(0, 12)));
      setFresh(false);
    } else if (k === ".") {
      setDisplay((d) => (fresh ? "0." : d.includes(".") ? d : d + "."));
      setFresh(false);
    } else if (k === "C") {
      setDisplay("0");
      setAcc(null);
      setOp(null);
      setFresh(true);
    } else if (k === "=") {
      if (op && acc !== null) {
        const r = calc(acc, Number(display), op);
        setDisplay(Number.isFinite(r) ? String(Number(r.toPrecision(10))) : "Error");
        setAcc(null);
        setOp(null);
        setFresh(true);
      }
    } else {
      const cur = Number(display);
      if (op && acc !== null && !fresh) {
        const r = calc(acc, cur, op);
        setAcc(r);
        setDisplay(String(Number(r.toPrecision(10))));
      } else setAcc(cur);
      setOp(k);
      setFresh(true);
    }
  };
  const keys = ["C", "÷", "×", "−", "7", "8", "9", "+", "4", "5", "6", ".", "1", "2", "3", "=", "0"];
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-end bg-[#f2f2f2] p-4 text-[#111]" style={{ fontFamily: "system-ui, sans-serif" }}>
      <output onDoubleClick={() => router.replace("/app/course")} className="mb-4 block truncate px-2 text-right text-6xl font-light" aria-live="polite">
        {display}
      </output>
      <div className="grid grid-cols-4 gap-2">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            className={`min-h-16 rounded-xl text-2xl ${k === "0" ? "col-span-2" : ""} ${/[÷×−+=]/.test(k) ? "bg-[#d9d9d9]" : "bg-white"}`}
          >
            {k}
          </button>
        ))}
      </div>
    </main>
  );
}
