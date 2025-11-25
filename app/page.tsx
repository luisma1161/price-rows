'use client';

import { useState, useEffect, useRef } from "react";

type BoxType = "cooler" | "freezer";

type Wall = { id: string; lengthFt: number; lengthIn: number; heightFt: number; heightIn: number };
type Ceiling = { id: string; widthFt: number; widthIn: number; lengthFt: number; lengthIn: number };
type Floor = { id: string; widthFt: number; widthIn: number; lengthFt: number; lengthIn: number };
type AddOn = { id: string; label: string; qty: number; unit: number };

type PriceSettings = {
  cooler: { wall: number; ceiling: number; floor: number };
  freezer: { wall: number; ceiling: number; floor: number };
  doorCooler: number;
  doorFreezer: number;
  profitPct: number;
  freight: number;
};

type SalesRep = "Alex" | "Luis" | null;
type Meta = { customer: string; project: string; quoteNo: string; salesRep: SalesRep };

const DEFAULTS: PriceSettings = {
  cooler: { wall: 9.72, ceiling: 9.72, floor: 11.92 },
  freezer: { wall: 12.46, ceiling: 12.46, floor: 14.49 },
  doorCooler: 981.0,
  doorFreezer: 1125.0,
  profitPct: 0,
  freight: 0,
};

function clampNonNeg(n: number) {
  const v = Number.isFinite(n) ? n : 0;
  return v < 0 ? 0 : v;
}

function ftInToFeet(ft: number, inch: number) {
  return clampNonNeg(Number(ft) || 0) + clampNonNeg(Number(inch) || 0) / 12;
}

function currency(n: number) {
  return (Number.isFinite(n) ? n : 0).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function NumberField(props: { 
  label?: string; 
  value: number; 
  onChange: (n: number) => void; 
  suffix?: string;
  className?: string;
  tabIndex?: number;
}) {
  const { label, value, onChange, suffix, className = "", tabIndex } = props;
  const [inputValue, setInputValue] = useState(value === 0 ? "" : String(value));

  useEffect(() => {
    setInputValue(value === 0 ? "" : String(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setInputValue(raw);
    if (raw === "") {
      onChange(0);
    } else {
      const parsed = parseFloat(raw);
      if (!isNaN(parsed)) onChange(clampNonNeg(parsed));
    }
  };

  if (!label) {
    return (
      <input 
        type="text" 
        inputMode="decimal"
        className={`border rounded px-3 py-2 ${className}`}
        value={inputValue} 
        onChange={handleChange}
        tabIndex={tabIndex}
      />
    );
  }

  return (
    <div className="grid gap-1">
      <label className="text-sm font-medium">{label}</label>
      <div className="flex items-center gap-2">
        <input 
          type="text" 
          inputMode="decimal"
          className={`border rounded px-3 py-2 ${className}`}
          value={inputValue} 
          onChange={handleChange}
          tabIndex={tabIndex}
        />
        {suffix && <span className="text-sm">{suffix}</span>}
      </div>
    </div>
  );
}

export default function Home() {
  const [showSettings, setShowSettings] = useState(true);
  const [includeBox2, setIncludeBox2] = useState(false);
  
  const [prices, setPrices] = useState<PriceSettings>(DEFAULTS);
  const [meta, setMeta] = useState<Meta>({ customer: "", project: "", quoteNo: "", salesRep: null });

  // Box 1
  const [box1Type, setBox1Type] = useState<BoxType>("cooler");
  const [box1Walls, setBox1Walls] = useState<Wall[]>([
    { id: '1', lengthFt: 0, lengthIn: 0, heightFt: 7, heightIn: 6 }
  ]);
  const [box1Ceilings, setBox1Ceilings] = useState<Ceiling[]>([
    { id: '1', widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }
  ]);
  const [box1Floors, setBox1Floors] = useState<Floor[]>([
    { id: '1', widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }
  ]);
  const [box1Doors, setBox1Doors] = useState(0);
  const [box1AddOns, setBox1AddOns] = useState<AddOn[]>([]);
  const lastWallInputRef = useRef<HTMLInputElement>(null);
  const lastCeilingInputRef = useRef<HTMLInputElement>(null);
  const lastFloorInputRef = useRef<HTMLInputElement>(null);
  const lastAddonInputRef = useRef<HTMLInputElement>(null);

  // Box 2
  const [box2Type, setBox2Type] = useState<BoxType>("freezer");
  const [box2Walls, setBox2Walls] = useState<Wall[]>([
    { id: '1', lengthFt: 0, lengthIn: 0, heightFt: 7, heightIn: 6 }
  ]);
  const [box2Ceilings, setBox2Ceilings] = useState<Ceiling[]>([
    { id: '1', widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }
  ]);
  const [box2Floors, setBox2Floors] = useState<Floor[]>([
    { id: '1', widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }
  ]);
  const [box2Doors, setBox2Doors] = useState(0);
  const [box2AddOns, setBox2AddOns] = useState<AddOn[]>([]);
  
  const lastBox2WallInputRef = useRef<HTMLInputElement>(null);
  const lastBox2CeilingInputRef = useRef<HTMLInputElement>(null);
  const lastBox2FloorInputRef = useRef<HTMLInputElement>(null);
  const lastBox2AddonInputRef = useRef<HTMLInputElement>(null);

  // Calculate totals for Box 1
  const box1Calcs = (() => {
    const unitPrices = prices[box1Type];
    const doorPrice = box1Type === "cooler" ? prices.doorCooler : prices.doorFreezer;

    const wallsArea = box1Walls.reduce((sum, w) => {
      const area = ftInToFeet(w.lengthFt, w.lengthIn) * ftInToFeet(w.heightFt, w.heightIn);
      return sum + area;
    }, 0);

    const ceilingsArea = box1Ceilings.reduce((sum, c) => {
      const area = ftInToFeet(c.widthFt, c.widthIn) * ftInToFeet(c.lengthFt, c.lengthIn);
      return sum + area;
    }, 0);

    const floorsArea = box1Floors.reduce((sum, f) => {
      const area = ftInToFeet(f.widthFt, f.widthIn) * ftInToFeet(f.lengthFt, f.lengthIn);
      return sum + area;
    }, 0);

    const wallsCost = wallsArea * unitPrices.wall;
    const ceilingsCost = ceilingsArea * unitPrices.ceiling;
    const floorsCost = floorsArea * unitPrices.floor;
    const doorsCost = box1Doors * doorPrice;
    const addOnsCost = box1AddOns.reduce((sum, a) => sum + (a.qty * a.unit), 0);

    const total = wallsCost + ceilingsCost + floorsCost + doorsCost + addOnsCost;

    return { wallsArea, ceilingsArea, floorsArea, wallsCost, ceilingsCost, floorsCost, doorsCost, addOnsCost, total };
  })();

  // Calculate totals for Box 2
  const box2Calcs = (() => {
    if (!includeBox2) return { wallsArea: 0, ceilingsArea: 0, floorsArea: 0, wallsCost: 0, ceilingsCost: 0, floorsCost: 0, doorsCost: 0, addOnsCost: 0, total: 0 };

    const unitPrices = prices[box2Type];
    const doorPrice = box2Type === "cooler" ? prices.doorCooler : prices.doorFreezer;

    const wallsArea = box2Walls.reduce((sum, w) => {
      const area = ftInToFeet(w.lengthFt, w.lengthIn) * ftInToFeet(w.heightFt, w.heightIn);
      return sum + area;
    }, 0);

    const ceilingsArea = box2Ceilings.reduce((sum, c) => {
      const area = ftInToFeet(c.widthFt, c.widthIn) * ftInToFeet(c.lengthFt, c.lengthIn);
      return sum + area;
    }, 0);

    const floorsArea = box2Floors.reduce((sum, f) => {
      const area = ftInToFeet(f.widthFt, f.widthIn) * ftInToFeet(f.lengthFt, f.lengthIn);
      return sum + area;
    }, 0);

    const wallsCost = wallsArea * unitPrices.wall;
    const ceilingsCost = ceilingsArea * unitPrices.ceiling;
    const floorsCost = floorsArea * unitPrices.floor;
    const doorsCost = box2Doors * doorPrice;
    const addOnsCost = box2AddOns.reduce((sum, a) => sum + (a.qty * a.unit), 0);

    const total = wallsCost + ceilingsCost + floorsCost + doorsCost + addOnsCost;

    return { wallsArea, ceilingsArea, floorsArea, wallsCost, ceilingsCost, floorsCost, doorsCost, addOnsCost, total };
  })();

  const subTotal = box1Calcs.total + box2Calcs.total;
  const profit = subTotal * (prices.profitPct / 100);
  const grandTotal = subTotal + profit + prices.freight;

  // Handler functions
  async function handlePrintAndSave() {
    const dateStr = new Date().toISOString().split('T')[0];
    const baseFilename = meta.quoteNo ? `cost-${meta.quoteNo}-${dateStr}` : `cost-${dateStr}`;
    
    const quoteData = {
      meta,
      prices,
      box1Type,
      box1Walls,
      box1Ceilings,
      box1Floors,
      box1Doors,
      box1AddOns,
      box2Type,
      box2Walls,
      box2Ceilings,
      box2Floors,
      box2Doors,
      box2AddOns,
      includeBox2,
      savedDate: new Date().toISOString()
    };
    
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      try {
        const result = await (window as any).electronAPI.saveAndPrint({
          quoteData,
          filename: baseFilename
        });
        
        if (result.success) {
          setTimeout(() => {
            const oldTitle = document.title;
            document.title = baseFilename;
            window.print();
            document.title = oldTitle;
          }, 500);
        } else if (!result.cancelled) {
          alert('Failed to save quote: ' + (result.error || 'Unknown error'));
        }
      } catch (error) {
        console.error('Error in saveAndPrint:', error);
        alert('Failed to save quote');
      }
    } else {
      // Browser fallback - download JSON then print
      const blob = new Blob([JSON.stringify(quoteData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseFilename}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setTimeout(() => {
        const oldTitle = document.title;
        document.title = baseFilename;
        window.print();
        document.title = oldTitle;
      }, 500);
    }
  }

  async function handleLoadQuote() {
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      try {
        const result = await (window as any).electronAPI.loadQuote();
        
        if (result.success && result.data) {
          const loadedData = result.data;
          
          if (loadedData.meta) setMeta(loadedData.meta);
          if (loadedData.prices) setPrices(loadedData.prices);
          if (loadedData.box1Type) setBox1Type(loadedData.box1Type);
          if (loadedData.box1Walls) setBox1Walls(loadedData.box1Walls);
          if (loadedData.box1Ceilings) setBox1Ceilings(loadedData.box1Ceilings);
          if (loadedData.box1Floors) setBox1Floors(loadedData.box1Floors);
          if (loadedData.box1Doors !== undefined) setBox1Doors(loadedData.box1Doors);
          if (loadedData.box1AddOns) setBox1AddOns(loadedData.box1AddOns);
          if (loadedData.box2Type) setBox2Type(loadedData.box2Type);
          if (loadedData.box2Walls) setBox2Walls(loadedData.box2Walls);
          if (loadedData.box2Ceilings) setBox2Ceilings(loadedData.box2Ceilings);
          if (loadedData.box2Floors) setBox2Floors(loadedData.box2Floors);
          if (loadedData.box2Doors !== undefined) setBox2Doors(loadedData.box2Doors);
          if (loadedData.box2AddOns) setBox2AddOns(loadedData.box2AddOns);
          if (loadedData.includeBox2 !== undefined) setIncludeBox2(loadedData.includeBox2);
          
          alert('Quote loaded successfully!');
        } else if (!result.cancelled) {
          alert('Error loading quote: ' + (result.error || 'Unknown error'));
        }
      } catch (error) {
        console.error('Error in loadQuote:', error);
        alert('Failed to load quote');
      }
    } else {
      // Browser fallback - file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const loadedData = JSON.parse(event.target?.result as string);
            
            if (loadedData.meta) setMeta(loadedData.meta);
            if (loadedData.prices) setPrices(loadedData.prices);
            if (loadedData.box1Type) setBox1Type(loadedData.box1Type);
            if (loadedData.box1Walls) setBox1Walls(loadedData.box1Walls);
            if (loadedData.box1Ceilings) setBox1Ceilings(loadedData.box1Ceilings);
            if (loadedData.box1Floors) setBox1Floors(loadedData.box1Floors);
            if (loadedData.box1Doors !== undefined) setBox1Doors(loadedData.box1Doors);
            if (loadedData.box1AddOns) setBox1AddOns(loadedData.box1AddOns);
            if (loadedData.box2Type) setBox2Type(loadedData.box2Type);
            if (loadedData.box2Walls) setBox2Walls(loadedData.box2Walls);
            if (loadedData.box2Ceilings) setBox2Ceilings(loadedData.box2Ceilings);
            if (loadedData.box2Floors) setBox2Floors(loadedData.box2Floors);
            if (loadedData.box2Doors !== undefined) setBox2Doors(loadedData.box2Doors);
            if (loadedData.box2AddOns) setBox2AddOns(loadedData.box2AddOns);
            if (loadedData.includeBox2 !== undefined) setIncludeBox2(loadedData.includeBox2);
            
            alert('Quote loaded successfully!');
          } catch (error) {
            console.error('Error parsing quote file:', error);
            alert('Failed to load quote - invalid file format');
          }
        };
        reader.readAsText(file);
      };
      input.click();
    }
  }

  return (
    <>
      <style jsx global>{`
        .half-input { width: 50%; }
        .big-check { width: 20px; height: 20px; transform: scale(1.6); cursor: pointer; accent-color: #2563eb; }
        input[type="radio"] { accent-color: #0066ff; }
        .btn:hover {
          filter: brightness(1.4);
        }
        .btn:focus {
          outline: none;
          box-shadow: 0 0 0 4px rgb(255, 0, 0);
        }
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; padding: 20px; }
          .print-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            font-weight: bold;
          }
          .print-box {
            width: 48%;
          }
          .print-section {
            margin-bottom: 10px;
            font-size: 12px;
          }
          .print-row {
            display: flex;
            justify-content: space-between;
            padding: 2px 0;
          }
          .print-total {
            font-weight: bold;
            border-top: 2px solid black;
            padding-top: 5px;
            margin-top: 5px;
          }
        }
      `}</style>

      <main className="mx-auto max-w-7xl p-6 grid gap-2">
        {/* Title */}
        <h1 className="text-3xl font-bold mb-1 no-print">Cooler / Freezer Pricing</h1>

        {/* Top Meta Info Row - Quote #, Customer, Project */}
        <div className="grid grid-cols-3 gap-4 no-print">
          <div>
            <label className="text-sm font-medium block mb-1">Quote #</label>
            <input 
              type="text" 
              className="border rounded px-3 py-2 w-full" 
              tabIndex={1}
              value={meta.quoteNo} 
              onChange={(e) => setMeta({...meta, quoteNo: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Customer</label>
            <input 
              type="text" 
              className="border rounded px-3 py-2 w-full" 
              value={meta.customer} 
              onChange={(e) => setMeta({...meta, customer: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Project</label>
            <input 
              type="text" 
              className="border rounded px-3 py-2 w-full" 
              value={meta.project} 
              onChange={(e) => setMeta({...meta, project: e.target.value})}
            />
          </div>
        </div>

        {/* Buttons Section */}
        <div className="flex flex-wrap items-center gap-3 no-print mb-2 -mt-1">
          <span className="text-sm font-medium text-gray-700">Sales Rep:</span>
          
          <button 
            onClick={() => setMeta({...meta, salesRep: "Alex"})}
            className="btn"
            tabIndex={2}
            style={meta.salesRep === "Alex" ? { 
              backgroundColor: '#FCD34D', 
              color: '#16325C',
              fontWeight: 'bold',
              borderColor: '#FCD34D'
            } : {}}
          >
            Alex
          </button>
          
          <button 
            onClick={() => setMeta({...meta, salesRep: "Luis"})}
            className="btn"
            tabIndex={3}
            style={meta.salesRep === "Luis" ? { 
              backgroundColor: '#FCD34D', 
              color: '#16325C',
              fontWeight: 'bold',
              borderColor: '#FCD34D'
            } : {}}
          >
            Luis
          </button>
          
          <button 
            onClick={() => window.location.reload()}
            className="btn"
            tabIndex={501}
          >
            Reset All
          </button>
          
          <button 
            onClick={() => window.print()}
            className="btn"
          >
            Print to PDF
          </button>
          
          <button 
            onClick={handleLoadQuote}
            className="btn"
          >
            Open Quote
          </button>
          
          <button 
            onClick={handlePrintAndSave}
            className="btn"
            tabIndex={500}
          >
            Print and Save
          </button>
        </div>

        {/* Price Settings - Side by Side */}
        <div className="grid md:grid-cols-2 gap-3 no-print">
          {/* Cooler Price Settings */}
          <section className="rounded-2xl border-2 border-black p-3">
            <h2 className="text-xl font-bold mb-2">Cooler Price Settings</h2>
            <div>
              <h3 className="font-semibold mb-2">Cooler ($/sq ft)</h3>
              <div className="grid grid-cols-3 gap-3 mb-1">
                <div>
                  <label className="text-sm font-medium block mb-1">Walls</label>
                  <NumberField tabIndex={-1} value={prices.cooler.wall} onChange={(n) => setPrices({...prices, cooler: {...prices.cooler, wall: n}})} className="w-24 h-9" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Ceiling</label>
                  <NumberField tabIndex={-1} value={prices.cooler.ceiling} onChange={(n) => setPrices({...prices, cooler: {...prices.cooler, ceiling: n}})} className="w-24 h-9" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Floor</label>
                  <NumberField tabIndex={-1} value={prices.cooler.floor} onChange={(n) => setPrices({...prices, cooler: {...prices.cooler, floor: n}})} className="w-24 h-9" />
                </div>
              </div>
              <div className="mb-2">
                <label className="text-sm font-medium block mb-1">Cooler Door Price</label>
                <NumberField tabIndex={-1} value={prices.doorCooler} onChange={(n) => setPrices({...prices, doorCooler: n})} className="w-32 h-9" />
              </div>
            </div>
          </section>

          {/* Freezer Price Settings */}
          <section className="rounded-2xl border-2 border-black p-3">
            <h2 className="text-xl font-bold mb-2">Freezer Price Settings</h2>
            <div>
              <h3 className="font-semibold mb-2">Freezer ($/sq ft)</h3>
              <div className="grid grid-cols-3 gap-3 mb-1">
                <div>
                  <label className="text-sm font-medium block mb-1">Walls</label>
                  <NumberField tabIndex={-1} value={prices.freezer.wall} onChange={(n) => setPrices({...prices, freezer: {...prices.freezer, wall: n}})} className="w-24 h-9" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Ceiling</label>
                  <NumberField tabIndex={-1} value={prices.freezer.ceiling} onChange={(n) => setPrices({...prices, freezer: {...prices.freezer, ceiling: n}})} className="w-24 h-9" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Floor</label>
                  <NumberField tabIndex={-1} value={prices.freezer.floor} onChange={(n) => setPrices({...prices, freezer: {...prices.freezer, floor: n}})} className="w-24 h-9" />
                </div>
              </div>
              <div className="mb-2">
                <label className="text-sm font-medium block mb-1">Freezer Door Price</label>
                <NumberField tabIndex={-1} value={prices.doorFreezer} onChange={(n) => setPrices({...prices, doorFreezer: n})} className="w-32 h-9" />
              </div>
            </div>
          </section>
        </div>

        {/* Box 1 Rows */}
        <section className="rounded-2xl border-2 border-black p-4 no-print">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-xl font-bold">Box 1 Rows</h2>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-3 border-2 border-black rounded-full px-4 py-2 cursor-pointer hover:bg-gray-50 focus-within:outline-none focus-within:ring-4 focus-within:ring-red-600" tabIndex={4} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBox1Type("cooler"); } }}>
                <input 
                  type="radio" 
                  name="box1Type"
                  className="w-10 h-10 cursor-pointer"
                  tabIndex={-1}
                  checked={box1Type === "cooler"} 
                  onChange={() => setBox1Type("cooler")}
                />
                <span className="text-lg font-medium">Cooler</span>
              </label>
              <label className="flex items-center gap-3 border-2 border-black rounded-full px-4 py-2 cursor-pointer hover:bg-gray-50 focus-within:outline-none focus-within:ring-4 focus-within:ring-red-600" tabIndex={5} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBox1Type("freezer"); } }}>
                <input 
                  type="radio" 
                  name="box1Type"
                  className="w-10 h-10 cursor-pointer"
                  tabIndex={-1}
                  checked={box1Type === "freezer"} 
                  onChange={() => setBox1Type("freezer")}
                />
                <span className="text-lg font-medium">Freezer</span>
              </label>
            </div>
          </div>

          {/* Walls */}
          <div className="mb-2">
            <div className="mb-2">Walls</div>
            {box1Walls.map((wall, idx) => (
              <div key={wall.id} className="border-2 border-gray-800 rounded-2xl p-3 mb-3 bg-gray-50">
                <div className="flex items-end gap-16">
                  {/* Left side: Wall # and Length inputs */}
                  <div className="flex items-end gap-12">
                    <div className="font-semibold self-end pb-2">Wall {idx + 1}</div>
                    
                    <div>
                      <label className="text-sm block mb-2">Length Feet</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={6 + idx * 6}
                        ref={idx === box1Walls.length - 1 ? lastWallInputRef : null}
                        value={wall.lengthFt === 0 ? "" : String(wall.lengthFt)} 
                        onChange={(e) => {
                          const updated = [...box1Walls];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].lengthFt = isNaN(val) ? 0 : val;
                          setBox1Walls(updated);
                        }}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm block mb-2">Inches</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={7 + idx * 6}
                        value={wall.lengthIn === 0 ? "" : String(wall.lengthIn)} 
                        onChange={(e) => {
                          const updated = [...box1Walls];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].lengthIn = isNaN(val) ? 0 : val;
                          setBox1Walls(updated);
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* Right side: Height inputs and Delete button */}
                  <div className="flex items-end gap-4">
                    <div>
                      <label className="text-sm block mb-2">Height Feet</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={8 + idx * 6}
                        value={wall.heightFt === 0 ? "" : String(wall.heightFt)} 
                        onChange={(e) => {
                          const updated = [...box1Walls];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].heightFt = isNaN(val) ? 0 : val;
                          setBox1Walls(updated);
                        }}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm block mb-2">Inches</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={9 + idx * 6}
                        value={wall.heightIn === 0 ? "" : String(wall.heightIn)} 
                        onChange={(e) => {
                          const updated = [...box1Walls];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].heightIn = isNaN(val) ? 0 : val;
                          setBox1Walls(updated);
                        }}
                      />
                    </div>
                    
                    <button 
                      onClick={() => setBox1Walls(box1Walls.filter(w => w.id !== wall.id))}
                      tabIndex={10 + idx * 6}
                      className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:outline-none focus:ring-4 focus:ring-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="mt-2 text-sm">
                  Area (Length × Height): <strong>{(ftInToFeet(wall.lengthFt, wall.lengthIn) * ftInToFeet(wall.heightFt, wall.heightIn)).toFixed(2)} sq ft</strong>
                </div>
              </div>
            ))}
            <button 
              onClick={() => {
                const wall1Height = box1Walls[0] || { heightFt: 7, heightIn: 6 };
                setBox1Walls([...box1Walls, { 
                  id: Date.now().toString(), 
                  lengthFt: 0, 
                  lengthIn: 0, 
                  heightFt: wall1Height.heightFt, 
                  heightIn: wall1Height.heightIn 
                }]);
                setTimeout(() => lastWallInputRef.current?.focus(), 50);
              }}
              className="btn"
              tabIndex={5 + box1Walls.length * 6}
            >
              + Add Wall
            </button>
          </div>

          {/* Doors */}
          <div className="mb-4 flex items-center gap-4">
            <span>Doors</span>
            <NumberField 
              value={box1Doors} 
              onChange={setBox1Doors}
              className="w-40 h-10"
              tabIndex={6 + box1Walls.length * 6}
            />
            <div className="border rounded px-4 py-2 bg-gray-50 font-semibold">
              {currency(box1Doors * (box1Type === "cooler" ? prices.doorCooler : prices.doorFreezer))}
            </div>
            <span>
              Door price: <strong>{currency(box1Type === "cooler" ? prices.doorCooler : prices.doorFreezer)}</strong>
            </span>
          </div>

          {/* Ceilings */}
          <div className="mb-2">
            <div className="mb-2">Ceilings</div>
            {box1Ceilings.map((ceiling, idx) => (
              <div key={ceiling.id} className="border-2 border-gray-800 rounded-2xl p-3 mb-3 bg-gray-50">
                <div className="flex items-end gap-16">
                  {/* Left side: Ceiling # and Width inputs */}
                  <div className="flex items-end gap-12">
                    <div className="font-semibold self-end pb-2">Ceiling {idx + 1}</div>
                    
                    <div>
                      <label className="text-sm block mb-2">Width Feet</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={7 + box1Walls.length * 6 + idx * 5}
                        ref={idx === box1Ceilings.length - 1 ? lastCeilingInputRef : null}
                        value={ceiling.widthFt === 0 ? "" : String(ceiling.widthFt)} 
                        onChange={(e) => {
                          const updated = [...box1Ceilings];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].widthFt = isNaN(val) ? 0 : val;
                          setBox1Ceilings(updated);
                        }}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm block mb-2">Inches</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={8 + box1Walls.length * 6 + idx * 5}
                        value={ceiling.widthIn === 0 ? "" : String(ceiling.widthIn)} 
                        onChange={(e) => {
                          const updated = [...box1Ceilings];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].widthIn = isNaN(val) ? 0 : val;
                          setBox1Ceilings(updated);
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* Right side: Length inputs and Delete button */}
                  <div className="flex items-end gap-4">
                    <div>
                      <label className="text-sm block mb-2">Length Feet</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={9 + box1Walls.length * 6 + idx * 5}
                        value={ceiling.lengthFt === 0 ? "" : String(ceiling.lengthFt)} 
                        onChange={(e) => {
                          const updated = [...box1Ceilings];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].lengthFt = isNaN(val) ? 0 : val;
                          setBox1Ceilings(updated);
                        }}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm block mb-2">Inches</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={10 + box1Walls.length * 6 + idx * 5}
                        value={ceiling.lengthIn === 0 ? "" : String(ceiling.lengthIn)} 
                        onChange={(e) => {
                          const updated = [...box1Ceilings];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].lengthIn = isNaN(val) ? 0 : val;
                          setBox1Ceilings(updated);
                        }}
                      />
                    </div>
                    
                    <button 
                      onClick={() => setBox1Ceilings(box1Ceilings.filter(c => c.id !== ceiling.id))}
                      tabIndex={11 + box1Walls.length * 6 + idx * 5}
                      className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:outline-none focus:ring-4 focus:ring-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="mt-2 text-sm">
                  Area: <strong>{(ftInToFeet(ceiling.widthFt, ceiling.widthIn) * ftInToFeet(ceiling.lengthFt, ceiling.lengthIn)).toFixed(2)} sq ft</strong>
                </div>
              </div>
            ))}
            <button 
              onClick={() => {
                setBox1Ceilings([...box1Ceilings, { id: Date.now().toString(), widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }]);
                setTimeout(() => lastCeilingInputRef.current?.focus(), 50);
              }}
              className="btn"
              tabIndex={12 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5}
            >
              + Add Ceiling
            </button>
          </div>

          {/* Floors */}
          <div className="mb-2">
            <div className="mb-2">Floors</div>
            {box1Floors.map((floor, idx) => (
              <div key={floor.id} className="border-2 border-gray-800 rounded-2xl p-3 mb-3 bg-gray-50">
                <div className="flex items-end gap-16">
                  {/* Left side: Floor # and Width inputs */}
                  <div className="flex items-end gap-12">
                    <div className="font-semibold self-end pb-2">Floor {idx + 1}</div>
                    
                    <div>
                      <label className="text-sm block mb-2">Width Feet</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={13 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + idx * 5}
                        ref={idx === box1Floors.length - 1 ? lastFloorInputRef : null}
                        value={floor.widthFt === 0 ? "" : String(floor.widthFt)} 
                        onChange={(e) => {
                          const updated = [...box1Floors];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].widthFt = isNaN(val) ? 0 : val;
                          setBox1Floors(updated);
                        }}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm block mb-2">Inches</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={14 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + idx * 5}
                        value={floor.widthIn === 0 ? "" : String(floor.widthIn)} 
                        onChange={(e) => {
                          const updated = [...box1Floors];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].widthIn = isNaN(val) ? 0 : val;
                          setBox1Floors(updated);
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* Right side: Length inputs and Delete button */}
                  <div className="flex items-end gap-4">
                    <div>
                      <label className="text-sm block mb-2">Length Feet</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={15 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + idx * 5}
                        value={floor.lengthFt === 0 ? "" : String(floor.lengthFt)} 
                        onChange={(e) => {
                          const updated = [...box1Floors];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].lengthFt = isNaN(val) ? 0 : val;
                          setBox1Floors(updated);
                        }}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm block mb-2">Inches</label>
                      <input 
                        type="text" 
                        inputMode="decimal"
                        className="border rounded px-2 py-1" 
                        style={{ width: '140px' }}
                        tabIndex={16 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + idx * 5}
                        value={floor.lengthIn === 0 ? "" : String(floor.lengthIn)} 
                        onChange={(e) => {
                          const updated = [...box1Floors];
                          const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                          updated[idx].lengthIn = isNaN(val) ? 0 : val;
                          setBox1Floors(updated);
                        }}
                      />
                    </div>
                    
                    <button 
                      onClick={() => setBox1Floors(box1Floors.filter(f => f.id !== floor.id))}
                      tabIndex={17 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + idx * 5}
                      className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:outline-none focus:ring-4 focus:ring-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="mt-2 text-sm">
                  Area: <strong>{(ftInToFeet(floor.widthFt, floor.widthIn) * ftInToFeet(floor.lengthFt, floor.lengthIn)).toFixed(2)} sq ft</strong>
                </div>
              </div>
            ))}
            <button 
              onClick={() => {
                setBox1Floors([...box1Floors, { id: Date.now().toString(), widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }]);
                setTimeout(() => lastFloorInputRef.current?.focus(), 50);
              }}
              className="btn"
              tabIndex={18 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + (box1Floors.length - 1) * 5}
            >
              + Add Floor
            </button>
          </div>

          {/* Add-ons */}
          <div className="mb-2">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xl font-bold">Add-ons</span>
              <button 
                onClick={() => {
                  const newAddon: AddOn = {
                    id: Date.now().toString(),
                    label: "",
                    qty: 0,
                    unit: 0
                  };
                  setBox1AddOns([...box1AddOns, newAddon]);
                  setTimeout(() => lastAddonInputRef.current?.focus(), 50);
                }}
                className="btn"
                tabIndex={23 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + (box1Floors.length - 1) * 5 + (box1AddOns.length - 1) * 4}
              >
                + Add Row
              </button>
            </div>
            
            {box1AddOns.map((addon, idx) => (
              <div key={addon.id} className="flex items-center gap-2 mb-2">
                <div className="flex flex-col gap-1 w-80">
                  <span className="text-sm opacity-80">Addon {idx + 1}</span>
                  <input 
                    type="text" 
                    className="border rounded px-2 py-2 w-full"
                    tabIndex={19 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + (box1Floors.length - 1) * 5 + idx * 4}
                    ref={idx === box1AddOns.length - 1 ? lastAddonInputRef : null}
                    value={addon.label}
                    onChange={(e) => {
                      const updated = box1AddOns.map(a => a.id === addon.id ? { ...a, label: e.target.value } : a);
                      setBox1AddOns(updated);
                    }}
                  />
                </div>
                
                <div className="flex flex-col gap-1 w-24">
                  <span className="text-sm opacity-80">Qty</span>
                  <NumberField 
                    label=""
                    value={addon.qty}
                    tabIndex={20 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + (box1Floors.length - 1) * 5 + idx * 4}
                    onChange={(n) => {
                      const updated = box1AddOns.map(a => a.id === addon.id ? { ...a, qty: n } : a);
                      setBox1AddOns(updated);
                    }}
                  />
                </div>
                
                <div className="flex flex-col gap-1 w-32">
                  <span className="text-sm opacity-80">Unit $</span>
                  <NumberField 
                    label=""
                    value={addon.unit}
                    tabIndex={21 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + (box1Floors.length - 1) * 5 + idx * 4}
                    onChange={(n) => {
                      const updated = box1AddOns.map(a => a.id === addon.id ? { ...a, unit: n } : a);
                      setBox1AddOns(updated);
                    }}
                  />
                </div>
                
                <div className="flex items-center font-bold text-lg h-full pt-6">
                  {currency(addon.qty * addon.unit)}
                </div>
                
                <button 
                  onClick={() => setBox1AddOns(box1AddOns.filter(a => a.id !== addon.id))}
                  tabIndex={22 + box1Walls.length * 6 + (box1Ceilings.length - 1) * 5 + (box1Floors.length - 1) * 5 + idx * 4}
                  className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium mt-6 focus:outline-none focus:ring-4 focus:ring-red-600"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          {/* Box 1 Summary */}
          <div className="bg-gray-50 rounded-lg p-3 mt-2">
            <div className="grid md:grid-cols-2 gap-x-12 gap-y-1 text-base">
              <div>Walls area: <strong>{box1Calcs.wallsArea.toFixed(2)} sq ft</strong></div>
              <div>Ceilings area: <strong>{box1Calcs.ceilingsArea.toFixed(2)} sq ft</strong></div>
              <div>Floors area: <strong>{box1Calcs.floorsArea.toFixed(2)} sq ft</strong></div>
              <div>Walls cost: <strong>{currency(box1Calcs.wallsCost)}</strong></div>
              <div>Ceilings cost: <strong>{currency(box1Calcs.ceilingsCost)}</strong></div>
              <div>Floors cost: <strong>{currency(box1Calcs.floorsCost)}</strong></div>
              <div>Doors: <strong>{currency(box1Calcs.doorsCost)}</strong></div>
              <div>Add-ons: <strong>{currency(box1Calcs.addOnsCost)}</strong></div>
            </div>
            <div className="text-xl font-bold mt-2">
              Box 1 Total: {currency(box1Calcs.total)}
            </div>
          </div>
        </section>

        {/* Box 2 Rows */}
        <section className="rounded-2xl border-2 border-black p-4 no-print">
          <label className="flex items-center gap-2">
            <input 
              type="checkbox" 
              checked={includeBox2} 
              onChange={() => {
                if (!includeBox2 && box1Walls[0]) {
                  // Copy Box 1 Wall 1 height to Box 2 Wall 1 when checking
                  const updated = [...box2Walls];
                  updated[0] = {
                    ...updated[0],
                    heightFt: box1Walls[0].heightFt,
                    heightIn: box1Walls[0].heightIn
                  };
                  setBox2Walls(updated);
                }
                setIncludeBox2(!includeBox2);
              }}
              className="w-5 h-5"
              tabIndex={100}
            />
            <span>Include Box 2 Rows</span>
          </label>
          
          {includeBox2 && (
            <>
              <div className="flex justify-between items-center mb-4 mt-6">
                <h2 className="text-xl font-bold">Box 2 Rows</h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-3 border-2 border-black rounded-full px-4 py-2 cursor-pointer hover:bg-gray-50 focus-within:outline-none focus-within:ring-4 focus-within:ring-red-600" tabIndex={101} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBox2Type("cooler"); } }}>
                    <input 
                      type="radio" 
                      name="box2Type"
                      className="w-10 h-10 cursor-pointer"
                      tabIndex={-1}
                      checked={box2Type === "cooler"} 
                      onChange={() => setBox2Type("cooler")}
                    />
                    <span className="text-lg font-medium">Cooler</span>
                  </label>
                  <label className="flex items-center gap-3 border-2 border-black rounded-full px-4 py-2 cursor-pointer hover:bg-gray-50 focus-within:outline-none focus-within:ring-4 focus-within:ring-red-600" tabIndex={102} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBox2Type("freezer"); } }}>
                    <input 
                      type="radio" 
                      name="box2Type"
                      className="w-10 h-10 cursor-pointer"
                      tabIndex={-1}
                      checked={box2Type === "freezer"} 
                      onChange={() => setBox2Type("freezer")}
                    />
                    <span className="text-lg font-medium">Freezer</span>
                  </label>
                </div>
              </div>

              {/* Walls */}
              <div className="mb-2">
                <div className="mb-2">Walls</div>
                {box2Walls.map((wall, idx) => (
                  <div key={wall.id} className="border-2 border-gray-800 rounded-2xl p-3 mb-3 bg-gray-50">
                    <div className="flex items-end gap-16">
                      <div className="flex items-end gap-12">
                        <div className="font-semibold self-end pb-2">Wall {idx + 1}</div>
                        <div>
                          <label className="text-sm block mb-2">Length Feet</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }}
                            tabIndex={103 + idx * 6}
                            ref={idx === box2Walls.length - 1 ? lastBox2WallInputRef : null}
                            value={wall.lengthFt === 0 ? "" : String(wall.lengthFt)} 
                            onChange={(e) => {
                              const updated = [...box2Walls];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].lengthFt = isNaN(val) ? 0 : val;
                              setBox2Walls(updated);
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-sm block mb-2">Inches</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={104 + idx * 6}
                            value={wall.lengthIn === 0 ? "" : String(wall.lengthIn)} 
                            onChange={(e) => {
                              const updated = [...box2Walls];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].lengthIn = isNaN(val) ? 0 : val;
                              setBox2Walls(updated);
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-end gap-4">
                        <div>
                          <label className="text-sm block mb-2">Height Feet</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={105 + idx * 6}
                            value={wall.heightFt === 0 ? "" : String(wall.heightFt)} 
                            onChange={(e) => {
                              const updated = [...box2Walls];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].heightFt = isNaN(val) ? 0 : val;
                              setBox2Walls(updated);
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-sm block mb-2">Inches</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={106 + idx * 6}
                            value={wall.heightIn === 0 ? "" : String(wall.heightIn)} 
                            onChange={(e) => {
                              const updated = [...box2Walls];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].heightIn = isNaN(val) ? 0 : val;
                              setBox2Walls(updated);
                            }}
                          />
                        </div>
                        <button onClick={() => setBox2Walls(box2Walls.filter(w => w.id !== wall.id))}
                          tabIndex={107 + idx * 6} className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:outline-none focus:ring-4 focus:ring-red-600">
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 text-sm">
                      Area (Length × Height): <strong>{(ftInToFeet(wall.lengthFt, wall.lengthIn) * ftInToFeet(wall.heightFt, wall.heightIn)).toFixed(2)} sq ft</strong>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    const wall1Height = box2Walls[0] || { heightFt: 7, heightIn: 6 };
                    setBox2Walls([...box2Walls, { 
                      id: Date.now().toString(), 
                      lengthFt: 0, 
                      lengthIn: 0, 
                      heightFt: wall1Height.heightFt, 
                      heightIn: wall1Height.heightIn 
                    }]);
                    setTimeout(() => lastBox2WallInputRef.current?.focus(), 50);
                  }}
                  className="btn"
                  tabIndex={102 + box2Walls.length * 6}
                >
                  + Add Wall
                </button>
              </div>

              {/* Doors */}
              <div className="mb-4 flex items-center gap-4">
                <span>Doors</span>
                <NumberField 
                  value={box2Doors} 
                  onChange={setBox2Doors}
                  className="w-40 h-10"
                  tabIndex={103 + box2Walls.length * 6}
                />
                <div className="border rounded px-4 py-2 bg-gray-50 font-semibold">
                  {currency(box2Doors * (box2Type === "cooler" ? prices.doorCooler : prices.doorFreezer))}
                </div>
                <span>
                  Door price: <strong>{currency(box2Type === "cooler" ? prices.doorCooler : prices.doorFreezer)}</strong>
                </span>
              </div>

              {/* Ceilings */}
              <div className="mb-2">
                <div className="mb-2">Ceilings</div>
                {box2Ceilings.map((ceiling, idx) => (
                  <div key={ceiling.id} className="border-2 border-gray-800 rounded-2xl p-3 mb-3 bg-gray-50">
                    <div className="flex items-end gap-16">
                      <div className="flex items-end gap-12">
                        <div className="font-semibold self-end pb-2">Ceiling {idx + 1}</div>
                        <div>
                          <label className="text-sm block mb-2">Width Feet</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={104 + box2Walls.length * 6 + idx * 5} ref={idx === box2Ceilings.length - 1 ? lastBox2CeilingInputRef : null}
                            value={ceiling.widthFt === 0 ? "" : String(ceiling.widthFt)} 
                            onChange={(e) => {
                              const updated = [...box2Ceilings];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].widthFt = isNaN(val) ? 0 : val;
                              setBox2Ceilings(updated);
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-sm block mb-2">Inches</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={105 + box2Walls.length * 6 + idx * 5}
                            value={ceiling.widthIn === 0 ? "" : String(ceiling.widthIn)} 
                            onChange={(e) => {
                              const updated = [...box2Ceilings];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].widthIn = isNaN(val) ? 0 : val;
                              setBox2Ceilings(updated);
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-end gap-4">
                        <div>
                          <label className="text-sm block mb-2">Length Feet</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={106 + box2Walls.length * 6 + idx * 5}
                            value={ceiling.lengthFt === 0 ? "" : String(ceiling.lengthFt)} 
                            onChange={(e) => {
                              const updated = [...box2Ceilings];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].lengthFt = isNaN(val) ? 0 : val;
                              setBox2Ceilings(updated);
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-sm block mb-2">Inches</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={107 + box2Walls.length * 6 + idx * 5}
                            value={ceiling.lengthIn === 0 ? "" : String(ceiling.lengthIn)} 
                            onChange={(e) => {
                              const updated = [...box2Ceilings];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].lengthIn = isNaN(val) ? 0 : val;
                              setBox2Ceilings(updated);
                            }}
                          />
                        </div>
                        <button onClick={() => setBox2Ceilings(box2Ceilings.filter(c => c.id !== ceiling.id))}
                          tabIndex={108 + box2Walls.length * 6 + idx * 5} className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:outline-none focus:ring-4 focus:ring-red-600">
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 text-sm">
                      Area: <strong>{(ftInToFeet(ceiling.widthFt, ceiling.widthIn) * ftInToFeet(ceiling.lengthFt, ceiling.lengthIn)).toFixed(2)} sq ft</strong>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    setBox2Ceilings([...box2Ceilings, { id: Date.now().toString(), widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }]);
                    setTimeout(() => lastBox2CeilingInputRef.current?.focus(), 50);
                  }}
                  className="btn"
                  tabIndex={109 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5}
                >
                  + Add Ceiling
                </button>
              </div>

              {/* Floors */}
              <div className="mb-2">
                <div className="mb-2">Floors</div>
                {box2Floors.map((floor, idx) => (
                  <div key={floor.id} className="border-2 border-gray-800 rounded-2xl p-3 mb-3 bg-gray-50">
                    <div className="flex items-end gap-16">
                      <div className="flex items-end gap-12">
                        <div className="font-semibold self-end pb-2">Floor {idx + 1}</div>
                        <div>
                          <label className="text-sm block mb-2">Width Feet</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={110 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + idx * 5} ref={idx === box2Floors.length - 1 ? lastBox2FloorInputRef : null}
                            value={floor.widthFt === 0 ? "" : String(floor.widthFt)} 
                            onChange={(e) => {
                              const updated = [...box2Floors];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].widthFt = isNaN(val) ? 0 : val;
                              setBox2Floors(updated);
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-sm block mb-2">Inches</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={111 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + idx * 5}
                            value={floor.widthIn === 0 ? "" : String(floor.widthIn)} 
                            onChange={(e) => {
                              const updated = [...box2Floors];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].widthIn = isNaN(val) ? 0 : val;
                              setBox2Floors(updated);
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-end gap-4">
                        <div>
                          <label className="text-sm block mb-2">Length Feet</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={112 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + idx * 5}
                            value={floor.lengthFt === 0 ? "" : String(floor.lengthFt)} 
                            onChange={(e) => {
                              const updated = [...box2Floors];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].lengthFt = isNaN(val) ? 0 : val;
                              setBox2Floors(updated);
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-sm block mb-2">Inches</label>
                          <input type="text" inputMode="decimal" className="border rounded px-2 py-1" style={{ width: '140px' }} tabIndex={113 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + idx * 5}
                            value={floor.lengthIn === 0 ? "" : String(floor.lengthIn)} 
                            onChange={(e) => {
                              const updated = [...box2Floors];
                              const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              updated[idx].lengthIn = isNaN(val) ? 0 : val;
                              setBox2Floors(updated);
                            }}
                          />
                        </div>
                        <button onClick={() => setBox2Floors(box2Floors.filter(f => f.id !== floor.id))}
                          tabIndex={114 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + idx * 5} className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium focus:outline-none focus:outline-none focus:ring-4 focus:ring-red-600">
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 text-sm">
                      Area: <strong>{(ftInToFeet(floor.widthFt, floor.widthIn) * ftInToFeet(floor.lengthFt, floor.lengthIn)).toFixed(2)} sq ft</strong>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    setBox2Floors([...box2Floors, { id: Date.now().toString(), widthFt: 0, widthIn: 0, lengthFt: 0, lengthIn: 0 }]);
                    setTimeout(() => lastBox2FloorInputRef.current?.focus(), 50);
                  }}
                  className="btn"
                  tabIndex={115 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + (box2Floors.length - 1) * 5}
                >
                  + Add Floor
                </button>
              </div>

              {/* Add-ons */}
              <div className="mb-2">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xl font-bold">Add-ons</span>
                  <button 
                    onClick={() => {
                      const newAddon: AddOn = {
                        id: Date.now().toString(),
                        label: "",
                        qty: 0,
                        unit: 0
                      };
                      setBox2AddOns([...box2AddOns, newAddon]);
                      setTimeout(() => lastBox2AddonInputRef.current?.focus(), 50);
                    }}
                    className="btn"
                    tabIndex={121 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + (box2Floors.length - 1) * 5 + (box2AddOns.length - 1) * 4}
                  >
                    + Add Row
                  </button>
                </div>
                
                {box2AddOns.map((addon, idx) => (
                  <div key={addon.id} className="flex items-center gap-2 mb-2">
                    <div className="flex flex-col gap-1 w-80">
                      <span className="text-sm opacity-80">Addon {idx + 1}</span>
                      <input 
                        type="text" 
                        className="border rounded px-2 py-2 w-full"
                        tabIndex={117 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + (box2Floors.length - 1) * 5 + idx * 4}
                        ref={idx === box2AddOns.length - 1 ? lastBox2AddonInputRef : null}
                        value={addon.label}
                        onChange={(e) => {
                          const updated = box2AddOns.map(a => a.id === addon.id ? { ...a, label: e.target.value } : a);
                          setBox2AddOns(updated);
                        }}
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1 w-24">
                      <span className="text-sm opacity-80">Qty</span>
                      <NumberField 
                        label=""
                        value={addon.qty}
                        tabIndex={118 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + (box2Floors.length - 1) * 5 + idx * 4}
                        onChange={(n) => {
                          const updated = box2AddOns.map(a => a.id === addon.id ? { ...a, qty: n } : a);
                          setBox2AddOns(updated);
                        }}
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1 w-32">
                      <span className="text-sm opacity-80">Unit $</span>
                      <NumberField 
                        label=""
                        value={addon.unit}
                        tabIndex={119 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + (box2Floors.length - 1) * 5 + idx * 4}
                        onChange={(n) => {
                          const updated = box2AddOns.map(a => a.id === addon.id ? { ...a, unit: n } : a);
                          setBox2AddOns(updated);
                        }}
                      />
                    </div>
                    
                    <div className="flex items-center font-bold text-lg h-full pt-6">
                      {currency(addon.qty * addon.unit)}
                    </div>
                    
                    <button 
                      onClick={() => setBox2AddOns(box2AddOns.filter(a => a.id !== addon.id))}
                      tabIndex={120 + box2Walls.length * 6 + (box2Ceilings.length - 1) * 5 + (box2Floors.length - 1) * 5 + idx * 4}
                      className="px-4 py-2 bg-gray-300 hover:brightness-150 text-gray-700 rounded-lg text-sm font-medium mt-6 focus:outline-none focus:ring-4 focus:ring-red-600"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>

              {/* Box 2 Summary */}
              <div className="bg-gray-50 rounded-lg p-3 mt-2">
                <div className="grid md:grid-cols-2 gap-x-12 gap-y-1 text-base">
                  <div>Walls area: <strong>{box2Calcs.wallsArea.toFixed(2)} sq ft</strong></div>
                  <div>Ceilings area: <strong>{box2Calcs.ceilingsArea.toFixed(2)} sq ft</strong></div>
                  <div>Floors area: <strong>{box2Calcs.floorsArea.toFixed(2)} sq ft</strong></div>
                  <div>Walls cost: <strong>{currency(box2Calcs.wallsCost)}</strong></div>
                  <div>Ceilings cost: <strong>{currency(box2Calcs.ceilingsCost)}</strong></div>
                  <div>Floors cost: <strong>{currency(box2Calcs.floorsCost)}</strong></div>
                  <div>Doors: <strong>{currency(box2Calcs.doorsCost)}</strong></div>
                  <div>Add-ons: <strong>{currency(box2Calcs.addOnsCost)}</strong></div>
                </div>
                <div className="text-xl font-bold mt-2">
                  Box 2 Total: {currency(box2Calcs.total)}
                </div>
              </div>
            </>
          )}
        </section>

        {/* Grand Total */}
        <section className="rounded-xl bg-gray-200 p-6 border-2 border-gray-400 no-print">
          <div className="grid md:grid-cols-5 gap-4 text-xl">
            <div><strong>Box 1 Total:</strong> {currency(box1Calcs.total)}</div>
            <div><strong>Box 2 Total:</strong> {currency(box2Calcs.total)}</div>
            <div><strong>Subtotal:</strong> {currency(subTotal)}</div>
            <div><strong>Profit:</strong> {currency(profit)}</div>
            <div><strong>Grand Total:</strong> <span className="text-2xl font-bold">{currency(grandTotal)}</span></div>
          </div>
        </section>

        {/* Print-Only Layout */}
        <div style={{ display: 'none' }} className="print-only">
          <style>{`
            @media print {
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                font-family: Arial, sans-serif; 
                font-size: 10px; 
                padding: 15px;
                line-height: 1.3;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              }
              .no-print { display: none !important; }
              .print-only { display: block !important; }
              
              .print-main { 
                display: flex; 
                gap: 30px; 
                margin-bottom: 20px;
              }
              .print-column { 
                flex: 1;
                min-width: 0;
                background: white;
                padding: 15px;
                border-radius: 10px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              }
              .print-box-header { 
                font-weight: bold; 
                font-size: 13px; 
                margin-bottom: 3px;
                text-align: center;
                text-transform: uppercase;
                letter-spacing: 1px;
              }
              .print-column.cooler-box .print-box-header {
                color: #1e3a8a;
              }
              .print-column.freezer-box .print-box-header {
                color: #7c3aed;
              }
              .print-box-type { 
                font-weight: bold; 
                font-size: 11px; 
                text-align: center;
                margin-bottom: 10px;
                padding: 5px;
                border-radius: 5px;
              }
              .print-box-type.cooler {
                background: #dbeafe;
                color: #1e3a8a;
              }
              .print-box-type.freezer {
                background: #ede9fe;
                color: #6b21a8;
              }
              .print-box-type-inline {
                font-size: 13px;
                padding: 2px 8px;
                border-radius: 5px;
                margin-left: 8px;
              }
              .print-box-type-inline.cooler {
                background: #dbeafe;
                color: #1e3a8a;
              }
              .print-box-type-inline.freezer {
                background: #ede9fe;
                color: #6b21a8;
              }
              .print-section { 
                margin-bottom: 10px;
                padding-left: 8px;
              }
              .print-column.cooler-box .print-section {
                border-left: 3px solid #10b981;
              }
              .print-column.freezer-box .print-section {
                border-left: 3px solid #8b5cf6;
              }
              .print-section-label { 
                font-weight: bold; 
                margin-bottom: 3px;
                font-size: 14px;
              }
              .print-column.cooler-box .print-section-label {
                color: #059669;
              }
              .print-column.freezer-box .print-section-label {
                color: #7c3aed;
              }
              .print-item { 
                display: flex; 
                justify-content: space-between;
                padding: 2px 0;
                font-size: 14px;
                font-weight: bold;
              }
              .print-total { 
                display: flex; 
                justify-content: space-between;
                border-top: 2px solid;
                padding-top: 5px;
                margin-top: 5px;
                font-weight: bold;
                padding: 5px;
                border-radius: 3px;
                font-size: 14px;
              }
              .print-column.cooler-box .print-total {
                border-color: #10b981;
                color: #047857;
                background: #d1fae5;
              }
              .print-column.freezer-box .print-total {
                border-color: #8b5cf6;
                color: #6b21a8;
                background: #ede9fe;
              }
              .print-grand-total { 
                margin-top: 5px;
                background: white;
                padding: 5px 15px;
                border-radius: 10px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              }
              .print-grand-line { 
                display: flex; 
                justify-content: space-between;
                padding: 3px 0;
                font-size: 10px;
              }
              .print-grand-line.final { 
                font-weight: bold; 
                font-size: 14px;
                border-top: 2px solid #f59e0b;
                padding-top: 8px;
                margin-top: 8px;
                background: #fef3c7;
                padding: 10px;
                border-radius: 5px;
                color: #b45309;
              }
              .print-page-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 5px;
                padding: 20px 20px 5px 20px;
                background: white;
                border-radius: 10px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              }
              .print-page-header-left h1 {
                font-size: 18px;
                font-weight: bold;
                margin: 0 0 5px 0;
                color: #1e3a8a;
              }
              .print-page-header-left p {
                font-size: 20px;
                margin: 0;
                color: #6b7280;
                font-weight: 600;
              }
              .print-page-header-right {
                text-align: right;
                font-size: 16px;
                line-height: 1.8;
                color: #374151;
              }
              .print-page-header-right div {
                margin: 2px 0;
              }
              .print-page-header-right strong {
                color: #1f2937;
              }
            }
          `}</style>
          
          {/* Print Page Header */}
          <div className="print-page-header">
            <div className="print-page-header-left">
              <h1>Cooler / Freezer Pricing</h1>
              <p>Detailed Breakdown</p>
            </div>
            <div className="print-page-header-right">
              <div><strong>Date:</strong> {new Date().toLocaleDateString('en-US')}</div>
              <div><strong>Quote #:</strong> {meta.quoteNo}</div>
              <div><strong>Sales Rep:</strong> {meta.salesRep || 'N/A'}</div>
            </div>
          </div>
          
          <div className="print-main">
            {/* Box 1 Column */}
            <div className={`print-column ${box1Type === 'cooler' ? 'cooler-box' : 'freezer-box'}`}>
              <div className="print-box-header">Box 1 Rows <span className={`print-box-type-inline ${box1Type}`}>{box1Type.toUpperCase()}</span></div>
              
              {/* Walls */}
              <div className="print-section">
                <div className="print-section-label">Walls:</div>
                {box1Walls.map((w, i) => (
                  <div key={w.id} className="print-item">
                    <span>Wall {i+1}: {w.lengthFt}'{w.lengthIn}" × {w.heightFt}'{w.heightIn}"</span>
                    <span>{(ftInToFeet(w.lengthFt, w.lengthIn) * ftInToFeet(w.heightFt, w.heightIn)).toFixed(2)} sq ft</span>
                  </div>
                ))}
                <div className="print-item" style={{ fontStyle: 'italic', marginTop: '5px', opacity: '0.8', fontSize: '12px' }}>
                  <span>{box1Calcs.wallsArea.toFixed(2)} sq ft @ {currency(box1Type === 'cooler' ? prices.cooler.wall : prices.freezer.wall)}/sq ft</span>
                  <span></span>
                </div>
                <div className="print-total">
                  <span>Walls Total:</span>
                  <span>{currency(box1Calcs.wallsCost)}</span>
                </div>
              </div>

              {/* Ceilings */}
              <div className="print-section">
                <div className="print-section-label">Ceilings:</div>
                {box1Ceilings.map((c, i) => (
                  <div key={c.id} className="print-item">
                    <span>Ceiling {i+1}: {c.widthFt}'{c.widthIn}" × {c.lengthFt}'{c.lengthIn}"</span>
                    <span>{(ftInToFeet(c.widthFt, c.widthIn) * ftInToFeet(c.lengthFt, c.lengthIn)).toFixed(2)} sq ft</span>
                  </div>
                ))}
                <div className="print-item" style={{ fontStyle: 'italic', marginTop: '5px', opacity: '0.8', fontSize: '12px' }}>
                  <span>{box1Calcs.ceilingsArea.toFixed(2)} sq ft @ {currency(box1Type === 'cooler' ? prices.cooler.ceiling : prices.freezer.ceiling)}/sq ft</span>
                  <span></span>
                </div>
                <div className="print-total">
                  <span>Ceilings Total:</span>
                  <span>{currency(box1Calcs.ceilingsCost)}</span>
                </div>
              </div>

              {/* Floors */}
              <div className="print-section">
                <div className="print-section-label">Floors:</div>
                {box1Floors.map((f, i) => (
                  <div key={f.id} className="print-item">
                    <span>Floor {i+1}: {f.widthFt}'{f.widthIn}" × {f.lengthFt}'{f.lengthIn}"</span>
                    <span>{(ftInToFeet(f.widthFt, f.widthIn) * ftInToFeet(f.lengthFt, f.lengthIn)).toFixed(2)} sq ft</span>
                  </div>
                ))}
                <div className="print-item" style={{ fontStyle: 'italic', marginTop: '5px', opacity: '0.8', fontSize: '12px' }}>
                  <span>{box1Calcs.floorsArea.toFixed(2)} sq ft @ {currency(box1Type === 'cooler' ? prices.cooler.floor : prices.freezer.floor)}/sq ft</span>
                  <span></span>
                </div>
                <div className="print-total">
                  <span>Floors Total:</span>
                  <span>{currency(box1Calcs.floorsCost)}</span>
                </div>
              </div>

              {/* Doors */}
              <div className="print-section">
                <div className="print-section-label">Doors:</div>
                <div className="print-item">
                  <span>Qty: {box1Doors}</span>
                  <span>{currency(box1Calcs.doorsCost)}</span>
                </div>
              </div>

              {/* Add-ons */}
              {box1AddOns.length > 0 && (
                <div className="print-section">
                  <div className="print-section-label">Add-ons:</div>
                  {box1AddOns.map((a) => (
                    <div key={a.id} className="print-item">
                      <span>{a.label} (Qty: {a.qty})</span>
                      <span>{currency(a.qty * a.unit)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Box 1 Total */}
              <div className="print-total" style={{ marginTop: '10px' }}>
                <span>BOX 1 TOTAL:</span>
                <span>{currency(box1Calcs.total)}</span>
              </div>
            </div>

            {/* Box 2 Column */}
            {includeBox2 && (
              <div className={`print-column ${box2Type === 'cooler' ? 'cooler-box' : 'freezer-box'}`}>
                <div className="print-box-header">Box 2 Rows <span className={`print-box-type-inline ${box2Type}`}>{box2Type.toUpperCase()}</span></div>
                
                {/* Walls */}
                <div className="print-section">
                  <div className="print-section-label">Walls:</div>
                  {box2Walls.map((w, i) => (
                    <div key={w.id} className="print-item">
                      <span>Wall {i+1}: {w.lengthFt}'{w.lengthIn}" × {w.heightFt}'{w.heightIn}"</span>
                      <span>{(ftInToFeet(w.lengthFt, w.lengthIn) * ftInToFeet(w.heightFt, w.heightIn)).toFixed(2)} sq ft</span>
                    </div>
                  ))}
                  <div className="print-item" style={{ fontStyle: 'italic', marginTop: '5px', opacity: '0.8', fontSize: '12px' }}>
                    <span>{box2Calcs.wallsArea.toFixed(2)} sq ft @ {currency(box2Type === 'cooler' ? prices.cooler.wall : prices.freezer.wall)}/sq ft</span>
                    <span></span>
                  </div>
                  <div className="print-total">
                    <span>Walls Total:</span>
                    <span>{currency(box2Calcs.wallsCost)}</span>
                  </div>
                </div>

                {/* Ceilings */}
                <div className="print-section">
                  <div className="print-section-label">Ceilings:</div>
                  {box2Ceilings.map((c, i) => (
                    <div key={c.id} className="print-item">
                      <span>Ceiling {i+1}: {c.widthFt}'{c.widthIn}" × {c.lengthFt}'{c.lengthIn}"</span>
                      <span>{(ftInToFeet(c.widthFt, c.widthIn) * ftInToFeet(c.lengthFt, c.lengthIn)).toFixed(2)} sq ft</span>
                    </div>
                  ))}
                  <div className="print-item" style={{ fontStyle: 'italic', marginTop: '5px', opacity: '0.8', fontSize: '12px' }}>
                    <span>{box2Calcs.ceilingsArea.toFixed(2)} sq ft @ {currency(box2Type === 'cooler' ? prices.cooler.ceiling : prices.freezer.ceiling)}/sq ft</span>
                    <span></span>
                  </div>
                  <div className="print-total">
                    <span>Ceilings Total:</span>
                    <span>{currency(box2Calcs.ceilingsCost)}</span>
                  </div>
                </div>

                {/* Floors */}
                <div className="print-section">
                  <div className="print-section-label">Floors:</div>
                  {box2Floors.map((f, i) => (
                    <div key={f.id} className="print-item">
                      <span>Floor {i+1}: {f.widthFt}'{f.widthIn}" × {f.lengthFt}'{f.lengthIn}"</span>
                      <span>{(ftInToFeet(f.widthFt, f.widthIn) * ftInToFeet(f.lengthFt, f.lengthIn)).toFixed(2)} sq ft</span>
                    </div>
                  ))}
                  <div className="print-item" style={{ fontStyle: 'italic', marginTop: '5px', opacity: '0.8', fontSize: '12px' }}>
                    <span>{box2Calcs.floorsArea.toFixed(2)} sq ft @ {currency(box2Type === 'cooler' ? prices.cooler.floor : prices.freezer.floor)}/sq ft</span>
                    <span></span>
                  </div>
                  <div className="print-total">
                    <span>Floors Total:</span>
                    <span>{currency(box2Calcs.floorsCost)}</span>
                  </div>
                </div>

                {/* Doors */}
                <div className="print-section">
                  <div className="print-section-label">Doors:</div>
                  <div className="print-item">
                    <span>Qty: {box2Doors}</span>
                    <span>{currency(box2Calcs.doorsCost)}</span>
                  </div>
                </div>

                {/* Add-ons */}
                {box2AddOns.length > 0 && (
                  <div className="print-section">
                    <div className="print-section-label">Add-ons:</div>
                    {box2AddOns.map((a) => (
                      <div key={a.id} className="print-item">
                        <span>{a.label} (Qty: {a.qty})</span>
                        <span>{currency(a.qty * a.unit)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Box 2 Total */}
                <div className="print-total" style={{ marginTop: '10px' }}>
                  <span>BOX 2 TOTAL:</span>
                  <span>{currency(box2Calcs.total)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Grand Total Section */}
          <div className="print-grand-total">
            <div className="print-grand-line final">
              <span>GRAND TOTAL:</span>
              <span>{currency(grandTotal)}</span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
