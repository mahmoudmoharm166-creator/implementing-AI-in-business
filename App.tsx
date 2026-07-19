import { useState, useMemo, useEffect } from "react";
import { 
  BarChart3, 
  Search, 
  FileSpreadsheet, 
  Trash2, 
  HelpCircle, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X
} from "lucide-react";
import { SupportTicket, FilterState } from "./types";
import { parseCSV } from "./utils/csvParser";
import KPICards from "./components/KPICards";
import Filters from "./components/Filters";
import DashboardCharts from "./components/DashboardCharts";
import CSVUploader from "./components/CSVUploader";
import AIInsights from "./components/AIInsights";

const INITIAL_FILTERS: FilterState = {
  products: [],
  priorities: [],
  statuses: [],
  ticketTypes: [],
  channels: [],
};

export default function App() {
  // Application dataset state
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filename, setFilename] = useState<string | null>(null);
  const [datasetError, setDatasetError] = useState<string | null>(null);

  // Filtering & Search state
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [searchQuery, setSearchQuery] = useState("");

  // Table pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected Ticket state for detailed side-panel drawer
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  const loadBundledDataset = async () => {
    try {
      setDatasetError(null);
      const response = await fetch("/customer_support_tickets.csv");
      if (!response.ok) throw new Error("Bundled dataset could not be loaded.");
      const parsed = parseCSV(await response.text());
      setTickets(parsed);
      setFilename("customer_support_tickets.csv");
      setFilters(INITIAL_FILTERS);
      setSearchQuery("");
      setCurrentPage(1);
      setSelectedTicket(null);
    } catch (error: any) { setDatasetError(error.message || "Failed to load dataset."); }
  };

  useEffect(() => { loadBundledDataset(); }, []);

  const handleLoadSample = () => { void loadBundledDataset(); };

  // Uploaded dataset callback
  const handleTicketsLoaded = (loadedTickets: SupportTicket[], loadedFilename: string) => {
    setTickets(loadedTickets);
    setFilename(loadedFilename);
    setFilters(INITIAL_FILTERS); // reset filters upon loading a new file
    setSearchQuery("");
    setCurrentPage(1);
    setSelectedTicket(null);
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSearchQuery("");
    setCurrentPage(1);
  };

  // Active filters list for capsule rendering
  const activeFilterCapsules = useMemo(() => {
    const capsules: { category: keyof FilterState; value: string }[] = [];
    Object.entries(filters).forEach(([key, list]) => {
      const listArray = list as string[];
      listArray.forEach((val: string) => {
        capsules.push({ category: key as keyof FilterState, value: val });
      });
    });
    return capsules;
  }, [filters]);

  const removeSingleFilter = (category: keyof FilterState, value: string) => {
    setFilters({
      ...filters,
      [category]: (filters[category] as any[]).filter((v) => v !== value),
    });
    setCurrentPage(1);
  };

  // Core reactive tickets filtering loop
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch = 
          t.id.toLowerCase().includes(query) ||
          t.title.toLowerCase().includes(query) ||
          t.customerName.toLowerCase().includes(query) ||
          t.product.toLowerCase().includes(query);
        
        if (!matchesSearch) return false;
      }

      // 2. Statuses
      if (filters.statuses.length > 0 && !filters.statuses.includes(t.status)) {
        return false;
      }

      // 3. Priorities
      if (filters.priorities.length > 0 && !filters.priorities.includes(t.priority)) {
        return false;
      }

      // 4. Products
      if (filters.products.length > 0 && !filters.products.includes(t.product)) {
        return false;
      }

      // 5. Ticket Types
      if (filters.ticketTypes.length > 0 && !filters.ticketTypes.includes(t.ticketType)) {
        return false;
      }

      // 6. Channels
      if (filters.channels.length > 0 && !filters.channels.includes(t.channel)) {
        return false;
      }

      return true;
    });
  }, [tickets, filters, searchQuery]);

  // Derived dashboard stats
  const metrics = useMemo(() => {
    const total = filteredTickets.length;
    let open = 0;
    let closed = 0;
    let pending = 0;
    let csatSum = 0;
    let csatCount = 0;

    filteredTickets.forEach((t) => {
      if (t.status === "Open") open++;
      else if (t.status === "Closed") closed++;
      else if (t.status === "Pending") pending++;

      if (t.csat !== null) {
        csatSum += t.csat;
        csatCount++;
      }
    });

    const averageCsat = csatCount > 0 ? csatSum / csatCount : 0;

    return {
      totalTickets: total,
      openTickets: open,
      closedTickets: closed,
      pendingTickets: pending,
      averageCsat,
      csatCount,
    };
  }, [filteredTickets]);

  // Paginated Ticket list
  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTickets.slice(start, start + itemsPerPage);
  }, [filteredTickets, currentPage]);

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div id="root-dashboard-container" className="min-h-screen bg-slate-50 font-sans text-slate-700 antialiased selection:bg-indigo-500 selection:text-white pb-16">
      {/* Executive Header Banner */}
      <header id="dashboard-header" className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20 ring-1 ring-indigo-400/20">
              <BarChart3 className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-white leading-tight">
                Support Analytics Executive
              </h1>
              <p className="text-[11px] text-slate-400 font-medium">
                Customer Support Operations Dashboard & AI Diagnostic Auditor
              </p>
            </div>
          </div>

          {/* Active stats badge */}
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <div className="bg-slate-800 border border-slate-700/80 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <span className="text-slate-400 font-semibold">Active File:</span>
              <span className="text-indigo-400 font-bold max-w-40 truncate" title={filename || ""}>
                {filename || "Loading..."}
              </span>
            </div>
            <div className="bg-slate-800 border border-slate-700/80 px-3 py-1.5 rounded-lg text-slate-300 font-bold">
              Total Count: <span className="text-white">{tickets.length}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Space */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {datasetError && <div className="mb-4 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">{datasetError}</div>}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
          {/* Sidebar Filters */}
          <aside className="xl:col-span-1 xl:sticky xl:top-[84px] h-[calc(100vh-112px)] overflow-hidden">
            <Filters
              tickets={tickets}
              filters={filters}
              onFilterChange={(f) => {
                setFilters(f);
                setCurrentPage(1);
              }}
              onReset={handleResetFilters}
            />
          </aside>

          {/* Core Analytics Grid */}
          <div className="xl:col-span-3 space-y-6">
            {/* CSV File Drag & Drop Component */}
            <section id="uploader-section">
              <CSVUploader
                onTicketsLoaded={handleTicketsLoaded}
                onLoadSample={handleLoadSample}
                activeFilename={filename}
                totalLoaded={tickets.length}
                filteredTickets={filteredTickets}
              />
            </section>

            {/* Metrics cards Row */}
            <section id="metrics-cards-section">
              <KPICards metrics={metrics} />
            </section>

            {/* Active filters pill list / Search row */}
            <section id="search-and-pills" className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3.5">
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                {/* Search Bar */}
                <div className="relative w-full sm:max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="search-input"
                    type="text"
                    placeholder="Search ID, customer, keyword, or issue title..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-hidden focus:border-indigo-500 focus:bg-white transition-all font-medium"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-500 font-medium">
                  Showing <span className="font-bold text-slate-800">{filteredTickets.length}</span> of{" "}
                  <span className="font-bold text-slate-800">{tickets.length}</span> tickets
                </div>
              </div>

              {/* Badges pills container */}
              {activeFilterCapsules.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Active:</span>
                  {activeFilterCapsules.map((pill) => (
                    <div
                      key={`${pill.category}-${pill.value}`}
                      className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-[10px] font-bold border border-indigo-100"
                    >
                      <span className="opacity-65 text-[9px] uppercase tracking-wide">{pill.category}:</span>
                      <span>{pill.value}</span>
                      <button
                        onClick={() => removeSingleFilter(pill.category, pill.value)}
                        className="p-0.5 hover:bg-indigo-100 rounded text-indigo-800 cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    id="btn-pills-clear-all"
                    onClick={handleResetFilters}
                    className="text-[10px] font-bold text-rose-600 hover:text-rose-700 hover:underline ml-1 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </section>

            {/* Dashboard Charts Panel */}
            <section id="charts-dashboard-section">
              <DashboardCharts filteredTickets={filteredTickets} />
            </section>

            {/* Detailed Support Ticket Register Log (Interactive Grid) */}
            <section id="ticket-register-log" className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-800 uppercase tracking-wider">Support Ticket Register</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Explore the details of filtered records parsed locally in your browser</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-5">ID</th>
                      <th className="py-3 px-5">Issue Title</th>
                      <th className="py-3 px-5">Customer</th>
                      <th className="py-3 px-5">Product</th>
                      <th className="py-3 px-5">Priority</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5">CSAT</th>
                      <th className="py-3 px-5 text-right pr-5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                    {paginatedTickets.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-10 italic text-slate-400">
                          No tickets match your search filters or dataset.
                        </td>
                      </tr>
                    ) : (
                      paginatedTickets.map((t) => {
                        const priorityColor =
                          t.priority === "Critical" ? "bg-rose-50 text-rose-700 border-rose-100" :
                          t.priority === "High" ? "bg-amber-50 text-amber-700 border-amber-100" :
                          t.priority === "Medium" ? "bg-sky-50 text-sky-700 border-sky-100" :
                          "bg-slate-50 text-slate-600 border-slate-100";

                        const statusColor =
                          t.status === "Open" ? "bg-sky-500 text-white" :
                          t.status === "Pending" ? "bg-amber-400 text-slate-900" :
                          "bg-emerald-500 text-white";

                        return (
                          <tr
                            key={t.id}
                            onClick={() => setSelectedTicket(t)}
                            className="hover:bg-slate-50/50 cursor-pointer transition-all border-b border-slate-100"
                          >
                            <td className="py-3 px-5 font-mono font-bold text-indigo-600">{t.id}</td>
                            <td className="py-3 px-5 font-semibold text-slate-800 max-w-sm truncate" title={t.title}>
                              {t.title}
                            </td>
                            <td className="py-3 px-5 font-medium">{t.customerName}</td>
                            <td className="py-3 px-5 text-slate-500">{t.product}</td>
                            <td className="py-3 px-5">
                              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${priorityColor}`}>
                                {t.priority}
                              </span>
                            </td>
                            <td className="py-3 px-5">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${statusColor}`}>
                                {t.status}
                              </span>
                            </td>
                            <td className="py-3 px-5 font-bold text-slate-700">
                              {t.csat !== null ? (
                                <span className="flex items-center gap-0.5 text-indigo-600">
                                  {t.csat} ★
                                </span>
                              ) : (
                                <span className="text-slate-300 font-normal">—</span>
                              )}
                            </td>
                            <td className="py-3 px-5 text-right font-mono text-[10px] text-slate-400 pr-5">
                              {t.createdDate}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table pagination controller */}
              {totalPages > 1 && (
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-xs font-bold text-slate-500 font-mono">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </section>

            {/* AI Insights Panel */}
            <section id="ai-insights-section">
              <AIInsights filteredTickets={filteredTickets} metrics={metrics} />
            </section>
          </div>
        </div>
      </main>

      {/* Ticket Details Side-Drawer Dialog */}
      {selectedTicket && (
        <div id="side-drawer-backdrop" className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex justify-end transition-opacity">
          <div
            id="side-drawer"
            className="bg-white w-full max-w-lg h-screen shadow-2xl flex flex-col p-6 overflow-y-auto animate-slide-in"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="font-mono text-sm font-bold text-indigo-600">{selectedTicket.id}</div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Issue Title</span>
                <h3 className="font-display text-base font-bold text-slate-900 mt-1">{selectedTicket.title}</h3>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y border-slate-100 py-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer Name</span>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{selectedTicket.customerName}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Created Date</span>
                  <p className="text-xs font-mono font-semibold text-slate-800 mt-1">{selectedTicket.createdDate}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Affected Product</span>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{selectedTicket.product}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inbound Channel</span>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{selectedTicket.channel}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg text-center">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Priority</span>
                  <span className="text-xs font-bold text-slate-800 mt-1 block">{selectedTicket.priority}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg text-center">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Status</span>
                  <span className="text-xs font-bold text-slate-800 mt-1 block">{selectedTicket.status}</span>
                </div>
                <div className="p-3 bg-indigo-50/50 rounded-lg text-center">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-400 block">CSAT Rating</span>
                  <span className="text-xs font-bold text-indigo-700 mt-1 block">
                    {selectedTicket.csat !== null ? `${selectedTicket.csat} / 5` : "Unrated"}
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Simulated Description & Context</h5>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                  This support ticket is received regarding <strong>{selectedTicket.product}</strong> through the <strong>{selectedTicket.channel}</strong> channel. 
                  The customer (<strong>{selectedTicket.customerName}</strong>) describes the ticket issue as: <em>&ldquo;{selectedTicket.title}&rdquo;</em>. 
                  This issue has been categorized with a priority of <strong>{selectedTicket.priority}</strong> and its current lifecycle state is <strong>{selectedTicket.status}</strong>.
                  {selectedTicket.csat !== null ? ` Following resolution, the customer rated this experience with a satisfaction rating of ${selectedTicket.csat} out of 5.` : " This issue is currently awaiting resolution, after which a satisfaction survey will be sent out automatically."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
