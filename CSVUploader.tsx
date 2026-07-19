import React, { useRef, useState } from "react";
import { Upload, CheckCircle2, AlertCircle, RefreshCw, Download, Printer } from "lucide-react";
import { SupportTicket } from "../types";
import { parseCSV, ticketsToCSV } from "../utils/csvParser";

interface Props {
  onTicketsLoaded: (tickets: SupportTicket[], filename: string) => void;
  onLoadSample: () => void;
  activeFilename: string | null;
  totalLoaded: number;
  filteredTickets: SupportTicket[];
}
export default function CSVUploader({ onTicketsLoaded, onLoadSample, activeFilename, totalLoaded, filteredTickets }: Props) {
  const [drag, setDrag] = useState(false); const [error, setError] = useState<string | null>(null); const input = useRef<HTMLInputElement>(null);
  const processFile = (file: File) => {
    setError(null);
    if (!file.name.toLowerCase().endsWith(".csv")) return setError("Please select a valid .csv file.");
    const reader = new FileReader();
    reader.onload = e => { try { const parsed = parseCSV(String(e.target?.result ?? "")); if (!parsed.length) throw new Error("No valid records found."); onTicketsLoaded(parsed, file.name); } catch (err: any) { setError(err.message); } };
    reader.onerror = () => setError("Could not read the file."); reader.readAsText(file);
  };
  const downloadFiltered = () => {
    const blob = new Blob([ticketsToCSV(filteredTickets)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "filtered_customer_support_tickets.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden no-print">
    <div className="p-5 border-b border-slate-100 flex flex-wrap gap-3 items-center justify-between">
      <div><h2 className="font-display text-lg font-semibold text-slate-800">Dataset Control Center</h2><p className="text-xs text-slate-500 mt-0.5">The Kaggle dataset is preloaded; upload another compatible CSV at any time.</p></div>
      <div className="flex flex-wrap gap-2">
        <button onClick={downloadFiltered} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border rounded-lg hover:bg-slate-50"><Download className="w-3.5 h-3.5"/>Export filtered CSV</button>
        <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border rounded-lg hover:bg-slate-50"><Printer className="w-3.5 h-3.5"/>Export PDF / Print</button>
        <button onClick={onLoadSample} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg"><RefreshCw className="w-3.5 h-3.5"/>Reload original dataset</button>
      </div>
    </div>
    <div className="p-5">
      <div onDragEnter={e=>{e.preventDefault();setDrag(true)}} onDragOver={e=>e.preventDefault()} onDragLeave={e=>{e.preventDefault();setDrag(false)}} onDrop={e=>{e.preventDefault();setDrag(false); if(e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0])}} onClick={()=>input.current?.click()} className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer ${drag ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-400"}`}>
        <input ref={input} type="file" accept=".csv,text/csv" className="hidden" onChange={e=>e.target.files?.[0]&&processFile(e.target.files[0])}/>
        <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-2"/><p className="text-sm font-semibold text-slate-800">Drop a CSV here or browse files</p><p className="text-xs text-slate-400 mt-1">Supports the original Kaggle customer support ticket columns.</p>
      </div>
      {error && <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex gap-2"><AlertCircle className="w-4 h-4"/>{error}</div>}
      {activeFilename && <div className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center justify-between"><div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600"/><div><div className="text-xs font-semibold">{activeFilename}</div><div className="text-[11px] text-emerald-700">{totalLoaded.toLocaleString()} records loaded</div></div></div></div>}
    </div>
  </div>;
}
