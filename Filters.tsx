import { FilterState, SupportTicket } from "../types";
import { X, Filter, Sparkles, Check, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

interface FiltersProps {
  tickets: SupportTicket[];
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onReset: () => void;
}

export default function Filters({ tickets, filters, onFilterChange, onReset }: FiltersProps) {
  const [isProductExpanded, setIsProductExpanded] = useState(true);
  const [isPriorityExpanded, setIsPriorityExpanded] = useState(true);
  const [isStatusExpanded, setIsStatusExpanded] = useState(true);
  const [isTypeExpanded, setIsTypeExpanded] = useState(true);
  const [isChannelExpanded, setIsChannelExpanded] = useState(true);

  // Extract unique products dynamically
  const uniqueProducts = Array.from(new Set(tickets.map(t => t.product))).sort();
  const priorities = Array.from(new Set(tickets.map(t => t.priority))).sort((a,b) => ["Critical","High","Medium","Low"].indexOf(a) - ["Critical","High","Medium","Low"].indexOf(b));
  const statuses = Array.from(new Set(tickets.map(t => t.status))).sort((a,b) => ["Open","Pending","Closed"].indexOf(a) - ["Open","Pending","Closed"].indexOf(b));
  const ticketTypes = Array.from(new Set(tickets.map(t => t.ticketType))).sort();
  const channels = Array.from(new Set(tickets.map(t => t.channel))).sort();

  // Helper to calculate counts
  const getProductCount = (product: string) => tickets.filter(t => t.product === product).length;
  const getPriorityCount = (p: SupportTicket["priority"]) => tickets.filter(t => t.priority === p).length;
  const getStatusCount = (s: SupportTicket["status"]) => tickets.filter(t => t.status === s).length;
  const getTypeCount = (type: SupportTicket["ticketType"]) => tickets.filter(t => t.ticketType === type).length;
  const getChannelCount = (ch: SupportTicket["channel"]) => tickets.filter(t => t.channel === ch).length;

  const toggleFilter = <K extends keyof FilterState>(key: K, value: any) => {
    const current = filters[key] as any[];
    let updated: any[];

    if (current.includes(value)) {
      updated = current.filter(item => item !== value);
    } else {
      updated = [...current, value];
    }

    onFilterChange({
      ...filters,
      [key]: updated,
    });
  };

  const isFilterActive = (key: keyof FilterState) => filters[key].length > 0;
  const hasAnyFilter = Object.keys(filters).some(k => isFilterActive(k as keyof FilterState));

  return (
    <div id="dashboard-filters-panel" className="bg-white rounded-xl border border-slate-200/80 shadow-xs h-full flex flex-col">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
        <div className="flex items-center gap-2 text-slate-800 font-semibold font-display text-sm">
          <Filter className="w-4 h-4 text-slate-600" />
          Analytics Filters
        </div>
        {hasAnyFilter && (
          <button
            id="btn-clear-all-filters"
            onClick={onReset}
            className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-0.5 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-5 divide-y divide-slate-100">
        {/* Statuses Filter */}
        <div className="space-y-2.5">
          <button
            onClick={() => setIsStatusExpanded(!isStatusExpanded)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors py-1 cursor-pointer"
          >
            <span className="uppercase tracking-wider">Ticket Status</span>
            {isStatusExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {isStatusExpanded && (
            <div className="space-y-1.5 transition-all">
              {statuses.map(st => {
                const count = getStatusCount(st);
                const isChecked = filters.statuses.includes(st);
                return (
                  <label
                    key={st}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                      isChecked
                        ? "bg-indigo-50/70 text-indigo-900 font-medium"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleFilter("statuses", st)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{st}</span>
                    </div>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isChecked ? "bg-indigo-100/80 text-indigo-700" : "bg-slate-100 text-slate-500"
                    }`}>{count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Priorities Filter */}
        <div className="space-y-2.5 pt-4">
          <button
            onClick={() => setIsPriorityExpanded(!isPriorityExpanded)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors py-1 cursor-pointer"
          >
            <span className="uppercase tracking-wider">Priority</span>
            {isPriorityExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {isPriorityExpanded && (
            <div className="space-y-1.5">
              {priorities.map(pr => {
                const count = getPriorityCount(pr);
                const isChecked = filters.priorities.includes(pr);
                
                // Priority badges
                const dotColor = 
                  pr === "Critical" ? "bg-rose-500" :
                  pr === "High" ? "bg-amber-500" :
                  pr === "Medium" ? "bg-sky-500" : "bg-slate-400";

                return (
                  <label
                    key={pr}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                      isChecked
                        ? "bg-indigo-50/70 text-indigo-900 font-medium"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleFilter("priorities", pr)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></span>
                        {pr}
                      </span>
                    </div>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isChecked ? "bg-indigo-100/80 text-indigo-700" : "bg-slate-100 text-slate-500"
                    }`}>{count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Filter */}
        <div className="space-y-2.5 pt-4">
          <button
            onClick={() => setIsProductExpanded(!isProductExpanded)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors py-1 cursor-pointer"
          >
            <span className="uppercase tracking-wider">Product</span>
            {isProductExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {isProductExpanded && (
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {uniqueProducts.length === 0 ? (
                <div className="text-[10px] text-slate-400 italic p-2 text-center">No products found</div>
              ) : (
                uniqueProducts.map(prod => {
                  const count = getProductCount(prod);
                  const isChecked = filters.products.includes(prod);
                  return (
                    <label
                      key={prod}
                      className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                        isChecked
                          ? "bg-indigo-50/70 text-indigo-900 font-medium"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleFilter("products", prod)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer shrink-0"
                        />
                        <span className="truncate" title={prod}>{prod}</span>
                      </div>
                      <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                        isChecked ? "bg-indigo-100/80 text-indigo-700" : "bg-slate-100 text-slate-500"
                      }`}>{count}</span>
                    </label>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Ticket Type Filter */}
        <div className="space-y-2.5 pt-4">
          <button
            onClick={() => setIsTypeExpanded(!isTypeExpanded)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors py-1 cursor-pointer"
          >
            <span className="uppercase tracking-wider">Ticket Type</span>
            {isTypeExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {isTypeExpanded && (
            <div className="space-y-1.5">
              {ticketTypes.map(typ => {
                const count = getTypeCount(typ);
                const isChecked = filters.ticketTypes.includes(typ);
                return (
                  <label
                    key={typ}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                      isChecked
                        ? "bg-indigo-50/70 text-indigo-900 font-medium"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleFilter("ticketTypes", typ)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{typ}</span>
                    </div>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isChecked ? "bg-indigo-100/80 text-indigo-700" : "bg-slate-100 text-slate-500"
                    }`}>{count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Channel Filter */}
        <div className="space-y-2.5 pt-4">
          <button
            onClick={() => setIsChannelExpanded(!isChannelExpanded)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors py-1 cursor-pointer"
          >
            <span className="uppercase tracking-wider">Channel</span>
            {isChannelExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {isChannelExpanded && (
            <div className="space-y-1.5">
              {channels.map(ch => {
                const count = getChannelCount(ch);
                const isChecked = filters.channels.includes(ch);
                return (
                  <label
                    key={ch}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer transition-all ${
                      isChecked
                        ? "bg-indigo-50/70 text-indigo-900 font-medium"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleFilter("channels", ch)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{ch}</span>
                    </div>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isChecked ? "bg-indigo-100/80 text-indigo-700" : "bg-slate-100 text-slate-500"
                    }`}>{count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
