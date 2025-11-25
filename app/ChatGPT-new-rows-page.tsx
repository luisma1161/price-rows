"use client";

import { useEffect, useMemo, useState } from "react";

/** ---------- Types ---------- */
type BoxType = "cooler" | "freezer";

type PriceSettings = {
  cooler: { wall: number; ceiling: number; floor: number };
  freezer: { wall: number; ceiling: number; floor: number };
  doorCooler: number;
  doorFreezer: number;
  profitPct: number;
  freight: number;
};

type AddOn = { id: string; label: string; qty: number; unit: number };

type Meta = { customer: string; project: string; quoteNo: string };

type Wall = {
  id: string;
  wFt: number;
  wIn: number;
  lFt: number;
  lIn: number;
  hFt: number;
  hIn: number;
};

type Slab = {
  id: string;
  wFt: number;
  wIn: number;
  lFt: number;
  lIn: number;
};

type BoxConfig = {
  type: BoxType;
  walls: Wall[];
  ceilings: Slab[];
  floors: Slab[];
  doors: number;
  addOns: AddOn[];
};

/** ---------- Constants ---------- */

const STORE_KEY = "cf_pricer_newrows_v1";

const DEFAULTS_PRICES: PriceSettings = {
  cooler: { wall: 9.72, ceiling: 9.72, floor: 11.92 },
  freezer: { wall: 12.46, ceiling: 12.46, floor: 14.49 },
  doorCooler: 981.0,
  doorFreezer: 1125.0,
  profitPct: 0,
  freight: 0,
};

const DEFAULT_WALL: Omit<Wall, "id"> = {
  wFt: 8,
  wIn: 0,
  lFt: 10,
  lIn: 0,
  hFt: 7,
  hIn: 6,
};

const DEFAULT_SLAB: Omit<Slab, "id"> = {
  wFt: 8,
  wIn: 0,
  lFt: 10,
  lIn: 0,
};

function newId() {
  return Math.random().toString(36).slice(2);
}

function makeDefaultBox(type: BoxType): BoxConfig {
  return {
    type,
    walls: [{ id: newId(), ...DEFAULT_WALL }],
    ceilings: [{ id: newId(), ...DEFAULT_SLAB }],
    floors: [{ id: newId(), ...DEFAULT_SLAB }],
    doors: 0,
    addOns: [],
  };
}

/** ---------- Helpers ---------- */

function clampNonNeg(n: number) {
  const v = Number.isFinite(n) ? n : Number(n);
  if (!Number.isFinite(v) || isNaN(v) || v < 0) return 0;
  return v;
}

function ftInToFeet(ft: number, inch: number) {
  return clampNonNeg(ft) + clampNonNeg(inch) / 12;
}

function feetInToText(ft: number, inch: number) {
  const f = clampNonNeg(ft);
  const i = clampNonNeg(inch);
  return `${f}′ ${i}″`;
}

function currency(n: number) {
  return (Number.isFinite(n) ? n : 0).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

/** ---------- Small UI Components ---------- */

function NumberField(props: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  suffix?: string;
}) {
  const { label, value, onChange, step = 1, suffix } = props;
  return (
    <label className="grid gap-1">
      <span className="text-sm opacity-80">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(clampNonNeg(parseFloat(e.target.value)))}
          className="border rounded px-2 py-1 half-input"
        />
        {suffix ? <span className="text-xs opacity-70 w-8">{suffix}</span> : null}
      </div>
    </label>
  );
}

function FtInFields(props: {
  label: string;
  ft: number;
  inch: number;
  onFt: (n: number) => void;
  onIn: (n: number) => void;
}) {
  const { label, ft, inch, onFt, onIn } = props;
  return (
    <div className="grid gap-1">
      <span className="text-sm opacity-80">{label}</span>
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label="Feet"
          value={ft}
          onChange={(n) => onFt(clampNonNeg(n))}
        />
        <NumberField
          label="Inches"
          value={inch}
          onChange={(n) => onIn(clampNonNeg(n))}
        />
      </div>
    </div>
  );
}

/** ---------- Add-ons Editor ---------- */

function AddOnsEditor({
  addOns,
  setAddOns,
}: {
  addOns: AddOn[];
  setAddOns: (x: AddOn[]) => void;
}) {
  const update = (id: string, patch: Partial<AddOn>) =>
    setAddOns(addOns.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const addRow = () =>
    setAddOns([
      ...addOns,
      { id: newId(), label: "Other", qty: 0, unit: 0 },
    ]);
  const del = (id: string) =>
    setAddOns(addOns.filter((a) => a.id !== id));

  return (
    <div className="grid gap-2">
      <div className="flex justify-between items-center">
        <h4 className="font-semibold">Add-ons</h4>
        <button
          type="button"
          onClick={addRow}
          className="border rounded px-2 py-1 text-sm no-print"
        >
          + Add Row
        </button>
      </div>
      {addOns.map((a) => (
        <div key={a.id} className="grid grid-cols-12 gap-2 items-end">
          <label className="col-span-5 grid gap-1">
            <span className="text-sm opacity-80">Label</span>
            <input
              className="border rounded px-2 py-1 half-input"
              value={a.label}
              onChange={(e) => update(a.id, { label: e.target.value })}
            />
          </label>
          <label className="col-span-2 grid gap-1">
            <span className="text-sm opacity-80">Qty</span>
            <input
              type="number"
              className="border rounded px-2 py-1 half-input"
              value={a.qty}
              onChange={(e) =>
                update(a.id, {
                  qty: clampNonNeg(parseFloat(e.target.value)),
                })
              }
            />
          </label>
          <label className="col-span-3 grid gap-1">
            <span className="text-sm opacity-80">Unit $</span>
            <input
              type="number"
              step={0.01}
              className="border rounded px-2 py-1 half-input"
              value={a.unit}
              onChange={(e) =>
                update(a.id, {
                  unit: clampNonNeg(parseFloat(e.target.value)),
                })
              }
            />
          </label>
          <div className="col-span-1 self-center text-right text-sm">
            {currency((a.qty || 0) * (a.unit || 0))}
          </div>
          <button
            type="button"
            onClick={() => del(a.id)}
            className="col-span-1 border rounded px-2 py-1 text-sm no-print"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

/** ---------- Type Chooser ---------- */

function TypeChooser({
  value,
  onChange,
}: {
  value: BoxType;
  onChange: (t: BoxType) => void;
}) {
  return (
    <div className="flex items-center gap-4">
      <label className="flex items-center gap-3 border rounded-xl px-4 py-2 cursor-pointer hover:bg-gray-50">
        <input
          type="checkbox"
          className="big-check"
          checked={value === "cooler"}
          onChange={() => onChange("cooler")}
          aria-label="Set type to Cooler"
        />
        <span className="text-base font-medium">Cooler</span>
      </label>
      <label className="flex items-center gap-3 border rounded-xl px-4 py-2 cursor-pointer hover:bg-gray-50">
        <input
          type="checkbox"
          className="big-check"
          checked={value === "freezer"}
          onChange={() => onChange("freezer")}
          aria-label="Set type to Freezer"
        />
        <span className="text-base font-medium">Freezer</span>
      </label>
    </div>
  );
}

/** ---------- Box Calculations ---------- */

type BoxCalc = {
  wallsArea: number;
  ceilingsArea: number;
  floorsArea: number;
  doorsTotal: number;
  addOnsTotal: number;
  wallsCost: number;
  ceilingsCost: number;
  floorsCost: number;
  subtotal: number;
};

function useBoxCalc(box: BoxConfig, prices: PriceSettings): BoxCalc {
  return useMemo(() => {
    const p = prices[box.type];

    let wallsArea = 0;
    for (const w of box.walls) {
      const lenFt = ftInToFeet(w.lFt, w.lIn);
      const htFt = ftInToFeet(w.hFt, w.hIn);
      wallsArea += lenFt * htFt;
    }

    let ceilingsArea = 0;
    for (const c of box.ceilings) {
      const wFt = ftInToFeet(c.wFt, c.wIn);
      const lFt = ftInToFeet(c.lFt, c.lIn);
      ceilingsArea += wFt * lFt;
    }

    let floorsArea = 0;
    for (const f of box.floors) {
      const wFt = ftInToFeet(f.wFt, f.wIn);
      const lFt = ftInToFeet(f.lFt, f.lIn);
      floorsArea += wFt * lFt;
    }

    const wallsCost = wallsArea * (p.wall || 0);
    const ceilingsCost = ceilingsArea * (p.ceiling || 0);
    const floorsCost = floorsArea * (p.floor || 0);

    const doorPrice =
      box.type === "cooler" ? prices.doorCooler : prices.doorFreezer;
    const doorsTotal = clampNonNeg(box.doors || 0) * (doorPrice || 0);

    const addOnsTotal = box.addOns.reduce(
      (acc, a) => acc + (Number(a.qty) || 0) * (Number(a.unit) || 0),
      0
    );

    const subtotal =
      wallsCost + ceilingsCost + floorsCost + doorsTotal + addOnsTotal;

    return {
      wallsArea,
      ceilingsArea,
      floorsArea,
      doorsTotal,
      addOnsTotal,
      wallsCost,
      ceilingsCost,
      floorsCost,
      subtotal,
    };
  }, [box, prices]);
}

/** ---------- Box Editor ---------- */

function BoxEditor({
  title,
  box,
  setBox,
}: {
  title: string;
  box: BoxConfig;
  setBox: (b: BoxConfig) => void;
}) {
  const calc = useBoxCalc(box, DEFAULTS_PRICES); // for display only; real totals computed at top

  const doorPrice =
    box.type === "cooler"
      ? DEFAULTS_PRICES.doorCooler
      : DEFAULTS_PRICES.doorFreezer;

  function updateWall(id: string, patch: Partial<Wall>) {
    setBox({
      ...box,
      walls: box.walls.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    });
  }

  function addWall() {
    const first = box.walls[0];
    const hFt = first ? first.hFt : DEFAULT_WALL.hFt;
    const hIn = first ? first.hIn : DEFAULT_WALL.hIn;
    const newWall: Wall = {
      id: newId(),
      wFt: 0,
      wIn: 0,
      lFt: 0,
      lIn: 0,
      hFt,
      hIn,
    };
    setBox({ ...box, walls: [...box.walls, newWall] });
  }

  function deleteWall(id: string) {
    if (box.walls.length <= 1) return;
    setBox({ ...box, walls: box.walls.filter((w) => w.id !== id) });
  }

  function updateSlab(
    kind: "ceilings" | "floors",
    id: string,
    patch: Partial<Slab>
  ) {
    setBox({
      ...box,
      [kind]: (box as any)[kind].map((s: Slab) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    });
  }

  function addSlab(kind: "ceilings" | "floors") {
    const newSlab: Slab = { id: newId(), ...DEFAULT_SLAB };
    setBox({
      ...box,
      [kind]: [...(box as any)[kind], newSlab],
    });
  }

  function deleteSlab(kind: "ceilings" | "floors", id: string) {
    const arr: Slab[] = (box as any)[kind];
    if (arr.length <= 1) return;
    setBox({
      ...box,
      [kind]: arr.filter((s) => s.id !== id),
    });
  }

  return (
    <section className="border rounded-2xl p-4 grid gap-4 no-print">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <TypeChooser
          value={box.type}
          onChange={(t) => setBox({ ...box, type: t })}
        />
      </div>

      {/* Walls */}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Walls</h3>
          <button
            type="button"
            onClick={addWall}
            className="border rounded px-2 py-1 text-sm no-print"
          >
            + Add Wall
          </button>
        </div>
        <div className="grid gap-3">
          {box.walls.map((w, idx) => {
            const lenFt = ftInToFeet(w.lFt, w.lIn);
            const hFt = ftInToFeet(w.hFt, w.hIn);
            const area = lenFt * hFt;
            return (
              <div
                key={w.id}
                className="border rounded-xl p-3 grid gap-3 bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Wall {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => deleteWall(w.id)}
                    disabled={box.walls.length <= 1}
                    className="border rounded px-2 py-1 text-xs no-print disabled:opacity-40"
                  >
                    Delete
                  </button>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <FtInFields
                    label="Width"
                    ft={w.wFt}
                    inch={w.wIn}
                    onFt={(n) => updateWall(w.id, { wFt: n })}
                    onIn={(n) => updateWall(w.id, { wIn: n })}
                  />
                  <FtInFields
                    label="Length"
                    ft={w.lFt}
                    inch={w.lIn}
                    onFt={(n) => updateWall(w.id, { lFt: n })}
                    onIn={(n) => updateWall(w.id, { lIn: n })}
                  />
                  <FtInFields
                    label="Height"
                    ft={w.hFt}
                    inch={w.hIn}
                    onFt={(n) => updateWall(w.id, { hFt: n })}
                    onIn={(n) => updateWall(w.id, { hIn: n })}
                  />
                </div>
                <div className="text-sm opacity-80">
                  Area (Length × Height):{" "}
                  <strong>{area.toFixed(2)} sq ft</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Doors */}
      <div className="grid md:grid-cols-3 gap-3 items-end">
        <label className="flex items-center gap-2">
          <span>Doors</span>
          <input
            type="number"
            className="border rounded px-2 py-1 half-input"
            value={box.doors}
            onChange={(e) =>
              setBox({
                ...box,
                doors: clampNonNeg(parseFloat(e.target.value)),
              })
            }
          />
        </label>
        <div className="text-sm">
          Door price: <strong>{currency(doorPrice)}</strong>
        </div>
      </div>

      {/* Ceilings */}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Ceilings</h3>
          <button
            type="button"
            onClick={() => addSlab("ceilings")}
            className="border rounded px-2 py-1 text-sm no-print"
          >
            + Add Ceiling
          </button>
        </div>
        <div className="grid gap-3">
          {box.ceilings.map((c, idx) => {
            const area =
              ftInToFeet(c.wFt, c.wIn) * ftInToFeet(c.lFt, c.lIn);
            return (
              <div
                key={c.id}
                className="border rounded-xl p-3 grid gap-3 bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Ceiling {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => deleteSlab("ceilings", c.id)}
                    disabled={box.ceilings.length <= 1}
                    className="border rounded px-2 py-1 text-xs no-print disabled:opacity-40"
                  >
                    Delete
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <FtInFields
                    label="Width"
                    ft={c.wFt}
                    inch={c.wIn}
                    onFt={(n) => updateSlab("ceilings", c.id, { wFt: n })}
                    onIn={(n) => updateSlab("ceilings", c.id, { wIn: n })}
                  />
                  <FtInFields
                    label="Length"
                    ft={c.lFt}
                    inch={c.lIn}
                    onFt={(n) => updateSlab("ceilings", c.id, { lFt: n })}
                    onIn={(n) => updateSlab("ceilings", c.id, { lIn: n })}
                  />
                </div>
                <div className="text-sm opacity-80">
                  Area: <strong>{area.toFixed(2)} sq ft</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floors */}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Floors</h3>
          <button
            type="button"
            onClick={() => addSlab("floors")}
            className="border rounded px-2 py-1 text-sm no-print"
          >
            + Add Floor
          </button>
        </div>
        <div className="grid gap-3">
          {box.floors.map((f, idx) => {
            const area =
              ftInToFeet(f.wFt, f.wIn) * ftInToFeet(f.lFt, f.lIn);
            return (
              <div
                key={f.id}
                className="border rounded-xl p-3 grid gap-3 bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Floor {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => deleteSlab("floors", f.id)}
                    disabled={box.floors.length <= 1}
                    className="border rounded px-2 py-1 text-xs no-print disabled:opacity-40"
                  >
                    Delete
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <FtInFields
                    label="Width"
                    ft={f.wFt}
                    inch={f.wIn}
                    onFt={(n) => updateSlab("floors", f.id, { wFt: n })}
                    onIn={(n) => updateSlab("floors", f.id, { wIn: n })}
                  />
                  <FtInFields
                    label="Length"
                    ft={f.lFt}
                    inch={f.lIn}
                    onFt={(n) => updateSlab("floors", f.id, { lFt: n })}
                    onIn={(n) => updateSlab("floors", f.id, { lIn: n })}
                  />
                </div>
                <div className="text-sm opacity-80">
                  Area: <strong>{area.toFixed(2)} sq ft</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add-ons */}
      <AddOnsEditor
        addOns={box.addOns}
        setAddOns={(x) => setBox({ ...box, addOns: x })}
      />

      {/* Summary for this box */}
      <div className="grid sm:grid-cols-2 gap-3 bg-gray-50 rounded-xl p-3">
        <div>
          Walls area: <strong>{calc.wallsArea.toFixed(2)}</strong> sq ft
        </div>
        <div>
          Ceilings area: <strong>{calc.ceilingsArea.toFixed(2)}</strong> sq ft
        </div>
        <div>
          Floors area: <strong>{calc.floorsArea.toFixed(2)}</strong> sq ft
        </div>
        <div>
          Walls cost: <strong>{currency(calc.wallsCost)}</strong>
        </div>
        <div>
          Ceilings cost: <strong>{currency(calc.ceilingsCost)}</strong>
        </div>
        <div>
          Floors cost: <strong>{currency(calc.floorsCost)}</strong>
        </div>
        <div>
          Doors: <strong>{currency(calc.doorsTotal)}</strong>
        </div>
        <div>
          Add-ons: <strong>{currency(calc.addOnsTotal)}</strong>
        </div>
        <div className="text-lg sm:col-span-2">
          {title} Total: <strong>{currency(calc.subtotal)}</strong>
        </div>
      </div>
    </section>
  );
}

/** ---------- Main Page ---------- */

export default function Page() {
  // Meta fields
  const [meta, setMeta] = useState<Meta>({
    customer: "",
    project: "",
    quoteNo: "",
  });

  // Pricing
  const [prices, setPrices] = useState<PriceSettings>({ ...DEFAULTS_PRICES });

  // Boxes
  const [box1, setBox1] = useState<BoxConfig>(makeDefaultBox("cooler"));
  const [box2, setBox2] = useState<BoxConfig>(makeDefaultBox("freezer"));
  const [includeBox2, setIncludeBox2] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.meta) setMeta(parsed.meta);
      if (parsed.prices) setPrices(parsed.prices);
      if (parsed.box1) setBox1(parsed.box1);
      if (parsed.box2) setBox2(parsed.box2);
      if (typeof parsed.includeBox2 === "boolean")
        setIncludeBox2(parsed.includeBox2);
    } catch {
      // ignore
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    const payload = {
      meta,
      prices,
      box1,
      box2,
      includeBox2,
    };
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [meta, prices, box1, box2, includeBox2]);

  // Calculations
  const calc1 = useBoxCalc(box1, prices);
  const calc2 = useBoxCalc(box2, prices);

  const subTotal = calc1.subtotal + (includeBox2 ? calc2.subtotal : 0);
  const profit = subTotal * (clampNonNeg(prices.profitPct) / 100);
  const grand = subTotal + profit + clampNonNeg(prices.freight || 0);

  const today = new Date().toLocaleDateString();

  function handleResetSizes() {
    setBox1(makeDefaultBox("cooler"));
    setBox2(makeDefaultBox("freezer"));
    setIncludeBox2(false);
  }

  function handleResetAll() {
    try {
      window.localStorage.removeItem(STORE_KEY);
    } catch {
      // ignore
    }
    setMeta({ customer: "", project: "", quoteNo: "" });
    setPrices({ ...DEFAULTS_PRICES });
    setBox1(makeDefaultBox("cooler"));
    setBox2(makeDefaultBox("freezer"));
    setIncludeBox2(false);
  }

  function handlePrint() {
    if (typeof document !== "undefined" && typeof window !== "undefined") {
      let q = "";
      try {
        q = String(meta.quoteNo ?? "").trim();
      } catch {
        q = "";
      }
      const suggested = q ? `cost ${q}` : "cost";
      const prevTitle = document.title;
      document.title = suggested;

      const restore = () => {
        document.title = prevTitle;
        window.removeEventListener("afterprint", restore);
      };
      window.addEventListener("afterprint", restore);

      window.print();
    } else {
      window.print();
    }
  }

  function copyQuote() {
    const lines: string[] = [];
    lines.push(`QUOTE SUMMARY — ${today}`);
    if (meta.customer || meta.project || meta.quoteNo) {
      lines.push(`Customer: ${meta.customer || "-"}`);
      lines.push(`Project:  ${meta.project || "-"}`);
      lines.push(`Quote #:  ${meta.quoteNo || "-"}`);
    }
    lines.push("");

    const pushBoxSummary = (label: string, box: BoxConfig, calc: BoxCalc) => {
      lines.push(
        `${label} (${box.type.toUpperCase()}) — Walls area ${calc.wallsArea.toFixed(
          2
        )} ft², Ceilings ${calc.ceilingsArea.toFixed(
          2
        )} ft², Floors ${calc.floorsArea.toFixed(2)} ft²`
      );
      lines.push(
        `  Doors: ${box.doors}  Add-ons: ${currency(calc.addOnsTotal)}`
      );
      lines.push(`  Box Total: ${currency(calc.subtotal)}`);
    };

    pushBoxSummary("Box 1", box1, calc1);
    if (includeBox2) {
      lines.push("");
      pushBoxSummary("Box 2", box2, calc2);
    }

    lines.push("");
    lines.push(`Subtotal: ${currency(subTotal)}`);
    lines.push(`Profit (${prices.profitPct}%): ${currency(profit)}`);
    lines.push(`Freight: ${currency(prices.freight)}`);
    lines.push(`Grand Total: ${currency(grand)}`);

    const text = lines.join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert("Quote summary copied to clipboard.");
    }
  }

  return (
    <>
      <style jsx global>{`
        .half-input {
          width: 50%;
        }
        @media (max-width: 640px) {
          .half-input {
            width: 100%;
          }
        }
        .big-check {
          width: 20px;
          height: 20px;
          transform: scale(1.6);
        }
        @media print {
          .half-input {
            width: 100% !important;
          }
        }

        @media print {
          @page {
            size: Letter portrait;
            margin: 0.25in;
          }
          body {
            zoom: 0.72;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          section,
          header,
          footer {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          header,
          section {
            margin: 6px 0 !important;
            padding: 6px 8px !important;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
          }
          th,
          td {
            border: 1px solid #bbb;
            padding: 2px 3px;
          }
          h2,
          h3 {
            margin: 0 0 4px 0;
          }
          .tight {
            margin: 0;
            padding: 0;
          }
          .muted {
            opacity: 0.85;
          }
          .right {
            text-align: right;
          }
          .center {
            text-align: center;
          }
        }
        @-moz-document url-prefix() {
          @media print {
            body {
              zoom: 1;
            }
            .print-scale {
              transform: scale(0.72);
              transform-origin: top left;
              width: calc(100% / 0.72);
            }
          }
        }
        .print-only {
          display: none;
        }

        .sticky-totals {
          position: sticky;
          bottom: 0;
          background: #d4d4d4;
          border-top: 2px solid #c5c5c5;
          padding: 20px 16px;
          box-shadow: 0 -6px 16px rgba(0, 0, 0, 0.08);
          z-index: 20;
        }
      `}</style>

      <main className="mx-auto max-w-7xl p-6 grid gap-6 print-scale">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">Cooler / Freezer Pricing</h1>
          <p className="opacity-70">
            Defaults — Cooler: walls/ceilings 9.72, floor 11.92, door $981.
            Freezer: walls/ceilings 12.46, floor 14.49, door $1125. Box 2
            default type: Freezer.
          </p>

          {/* Meta */}
          <div className="grid md:grid-cols-3 gap-3 no-print">
            <label className="grid gap-1">
              <span className="text-sm opacity-80">Customer</span>
              <input
                className="border rounded px-2 py-1"
                value={meta.customer}
                onChange={(e) =>
                  setMeta({ ...meta, customer: e.target.value })
                }
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm opacity-80">Project</span>
              <input
                className="border rounded px-2 py-1"
                value={meta.project}
                onChange={(e) =>
                  setMeta({ ...meta, project: e.target.value })
                }
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm opacity-80">Quote #</span>
              <input
                className="border rounded px-2 py-1"
                value={meta.quoteNo}
                onChange={(e) =>
                  setMeta({ ...meta, quoteNo: e.target.value })
                }
              />
            </label>
          </div>

          <div className="flex gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={handleResetSizes}
              className="border rounded px-3 py-1 text-sm"
            >
              Reset Sizes
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="border rounded px-3 py-1 text-sm"
            >
              Reset All
            </button>
            <button
              type="button"
              onClick={copyQuote}
              className="border rounded px-3 py-1 text-sm"
            >
              Copy Quote Summary
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="border rounded px-3 py-1 text-sm"
            >
              Print to PDF
            </button>
          </div>
        </header>

        {/* Price Settings */}
        <section className="border rounded-2xl p-4 grid gap-3 no-print">
          <h2 className="text-lg font-semibold">Price Settings</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="grid gap-2">
              <h3 className="font-medium">Cooler ($/sq ft)</h3>
              <div className="grid grid-cols-3 gap-2">
                <NumberField
                  label="Walls"
                  value={prices.cooler.wall}
                  onChange={(n) =>
                    setPrices({
                      ...prices,
                      cooler: { ...prices.cooler, wall: n },
                    })
                  }
                  step={0.01}
                />
                <NumberField
                  label="Ceiling"
                  value={prices.cooler.ceiling}
                  onChange={(n) =>
                    setPrices({
                      ...prices,
                      cooler: { ...prices.cooler, ceiling: n },
                    })
                  }
                  step={0.01}
                />
                <NumberField
                  label="Floor"
                  value={prices.cooler.floor}
                  onChange={(n) =>
                    setPrices({
                      ...prices,
                      cooler: { ...prices.cooler, floor: n },
                    })
                  }
                  step={0.01}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <h3 className="font-medium">Freezer ($/sq ft)</h3>
              <div className="grid grid-cols-3 gap-2">
                <NumberField
                  label="Walls"
                  value={prices.freezer.wall}
                  onChange={(n) =>
                    setPrices({
                      ...prices,
                      freezer: { ...prices.freezer, wall: n },
                    })
                  }
                  step={0.01}
                />
                <NumberField
                  label="Ceiling"
                  value={prices.freezer.ceiling}
                  onChange={(n) =>
                    setPrices({
                      ...prices,
                      freezer: { ...prices.freezer, ceiling: n },
                    })
                  }
                  step={0.01}
                />
                <NumberField
                  label="Floor"
                  value={prices.freezer.floor}
                  onChange={(n) =>
                    setPrices({
                      ...prices,
                      freezer: { ...prices.freezer, floor: n },
                    })
                  }
                  step={0.01}
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            <NumberField
              label="Cooler Door Price"
              value={prices.doorCooler}
              onChange={(n) => setPrices({ ...prices, doorCooler: n })}
            />
            <NumberField
              label="Freezer Door Price"
              value={prices.doorFreezer}
              onChange={(n) => setPrices({ ...prices, doorFreezer: n })}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-2">
            <NumberField
              label="Profit %"
              value={prices.profitPct}
              onChange={(n) => setPrices({ ...prices, profitPct: n })}
              step={0.1}
              suffix="%"
            />
            <NumberField
              label="Freight ($)"
              value={prices.freight}
              onChange={(n) => setPrices({ ...prices, freight: n })}
              step={1}
            />
          </div>
        </section>

        {/* Box 1 */}
        <BoxEditor title="Box 1" box={box1} setBox={setBox1} />

        {/* Box 2 */}
        <section className="border rounded-2xl p-4 grid gap-4 no-print">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Box 2</h2>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeBox2}
                onChange={(e) => setIncludeBox2(e.target.checked)}
              />
              <span>Include Box 2</span>
            </label>
          </div>

          {includeBox2 && (
            <BoxEditor title="Box 2" box={box2} setBox={setBox2} />
          )}
        </section>

        {/* Sticky totals bar */}
        <div className="sticky-totals no-print">
          <div className="grid md:grid-cols-5 gap-4 items-center text-lg">
            <div>
              <strong>Box 1 Total:</strong> {currency(calc1.subtotal)}
            </div>
            <div>
              <strong>Box 2 Total:</strong>{" "}
              {includeBox2 ? currency(calc2.subtotal) : "$0.00"}
            </div>
            <div>
              <strong>Subtotal:</strong> {currency(subTotal)}
            </div>
            <div>
              <strong>Profit:</strong> {currency(profit)}
            </div>
            <div>
              <strong>Grand Total:</strong>{" "}
              <span style={{ fontWeight: 800 }}>{currency(grand)}</span>
            </div>
          </div>
        </div>

        {/* Simple print-only summary */}
        <section className="print-only border rounded p-2">
          <div className="flex justify-between items-start mb-1">
            <div>
              <h2 className="font-semibold text-sm">
                Cooler / Freezer Pricing — Summary
              </h2>
              <div className="text-xs opacity-70">Date: {today}</div>
              {(meta.customer || meta.project || meta.quoteNo) && (
                <div className="text-xs opacity-80">
                  <div>
                    <strong>Customer:</strong> {meta.customer || "-"}
                  </div>
                  <div>
                    <strong>Project:</strong> {meta.project || "-"}
                  </div>
                  <div>
                    <strong>Quote #:</strong> {meta.quoteNo || "-"}
                  </div>
                </div>
              )}
            </div>
            <div className="text-xs right">
              <div>
                <strong>Profit %:</strong> {prices.profitPct}%
              </div>
              <div>
                <strong>Freight:</strong> {currency(prices.freight)}
              </div>
            </div>
          </div>

          <h3 className="text-xs tight">Box 1</h3>
          <table>
            <tbody>
              <tr>
                <td className="muted">Type</td>
                <td>{box1.type.toUpperCase()}</td>
                <td className="muted">Doors</td>
                <td>{box1.doors}</td>
              </tr>
              <tr>
                <td className="muted">Areas (ft²)</td>
                <td colSpan={3}>
                  Walls {calc1.wallsArea.toFixed(2)} · Ceilings{" "}
                  {calc1.ceilingsArea.toFixed(2)} · Floors{" "}
                  {calc1.floorsArea.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="muted">Totals</td>
                <td colSpan={3}>{currency(calc1.subtotal)}</td>
              </tr>
            </tbody>
          </table>

          {includeBox2 && (
            <>
              <h3 className="text-xs tight" style={{ marginTop: 6 }}>
                Box 2
              </h3>
              <table>
                <tbody>
                  <tr>
                    <td className="muted">Type</td>
                    <td>{box2.type.toUpperCase()}</td>
                    <td className="muted">Doors</td>
                    <td>{box2.doors}</td>
                  </tr>
                  <tr>
                    <td className="muted">Areas (ft²)</td>
                    <td colSpan={3}>
                      Walls {calc2.wallsArea.toFixed(2)} · Ceilings{" "}
                      {calc2.ceilingsArea.toFixed(2)} · Floors{" "}
                      {calc2.floorsArea.toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="muted">Totals</td>
                    <td colSpan={3}>{currency(calc2.subtotal)}</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          <table className="mt-2">
            <tbody>
              <tr>
                <td className="right">
                  <strong>Subtotal (Boxes)</strong>
                </td>
                <td className="right">{currency(subTotal)}</td>
              </tr>
              <tr>
                <td className="right">
                  <strong>Profit ({prices.profitPct}%)</strong>
                </td>
                <td className="right">{currency(profit)}</td>
              </tr>
              <tr>
                <td className="right">
                  <strong>Freight</strong>
                </td>
                <td className="right">{currency(prices.freight)}</td>
              </tr>
              <tr>
                <td className="right">
                  <strong>Grand Total</strong>
                </td>
                <td className="right">
                  <strong>{currency(grand)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
