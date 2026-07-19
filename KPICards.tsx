import { motion } from "motion/react";
import { Ticket, DoorOpen, CheckCircle, Clock, Star } from "lucide-react";
import { DashboardMetrics } from "../types";

interface KPICardsProps {
  metrics: DashboardMetrics;
}

export default function KPICards({ metrics }: KPICardsProps) {
  const { totalTickets, openTickets, closedTickets, pendingTickets, averageCsat, csatCount } = metrics;

  const openPercentage = totalTickets > 0 ? Math.round((openTickets / totalTickets) * 100) : 0;
  const closedPercentage = totalTickets > 0 ? Math.round((closedTickets / totalTickets) * 100) : 0;
  const pendingPercentage = totalTickets > 0 ? Math.round((pendingTickets / totalTickets) * 100) : 0;

  const cardVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <div id="kpi-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* Total Tickets */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        id="kpi-card-total"
        className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tickets</p>
            <h3 className="font-display text-2xl font-bold text-slate-800 mt-1.5 font-mono">
              {totalTickets}
            </h3>
          </div>
          <div className="p-2.5 bg-slate-100 text-slate-600 rounded-lg">
            <Ticket className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse"></span>
          100% of imported dataset
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-200"></div>
      </motion.div>

      {/* Open Tickets */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        id="kpi-card-open"
        className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Open Tickets</p>
            <h3 className="font-display text-2xl font-bold text-slate-800 mt-1.5 font-mono">
              {openTickets}
            </h3>
          </div>
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-lg">
            <DoorOpen className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 text-[11px] text-sky-600 font-medium flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
            Active attention
          </div>
          <span className="font-mono bg-sky-50 px-1.5 py-0.5 rounded font-bold">{openPercentage}%</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-sky-400" style={{ width: `${openPercentage}%` }}></div>
      </motion.div>

      {/* Closed Tickets */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        id="kpi-card-closed"
        className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Closed Tickets</p>
            <h3 className="font-display text-2xl font-bold text-slate-800 mt-1.5 font-mono">
              {closedTickets}
            </h3>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 text-[11px] text-emerald-600 font-medium flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Resolved tickets
          </div>
          <span className="font-mono bg-emerald-50 px-1.5 py-0.5 rounded font-bold">{closedPercentage}%</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-400" style={{ width: `${closedPercentage}%` }}></div>
      </motion.div>

      {/* Pending Tickets */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        id="kpi-card-pending"
        className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Tickets</p>
            <h3 className="font-display text-2xl font-bold text-slate-800 mt-1.5 font-mono">
              {pendingTickets}
            </h3>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 text-[11px] text-amber-600 font-medium flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Awaiting information
          </div>
          <span className="font-mono bg-amber-50 px-1.5 py-0.5 rounded font-bold">{pendingPercentage}%</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-400" style={{ width: `${pendingPercentage}%` }}></div>
      </motion.div>

      {/* Average Satisfaction */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        id="kpi-card-csat"
        className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average CSAT</p>
            <h3 className="font-display text-2xl font-bold text-slate-800 mt-1.5 font-mono flex items-baseline gap-1">
              {averageCsat.toFixed(1)}
              <span className="text-xs text-slate-400 font-normal">/5.0</span>
            </h3>
          </div>
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Star className="w-5 h-5 fill-indigo-100" />
          </div>
        </div>
        <div className="mt-4 text-[11px] text-indigo-600 font-medium flex items-center justify-between">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => {
              const starIndex = i + 1;
              return (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    starIndex <= Math.round(averageCsat)
                      ? "fill-indigo-500 text-indigo-500"
                      : "text-slate-200"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[10px] text-slate-400 font-semibold font-mono">
            {csatCount} rated
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500" style={{ width: `${(averageCsat / 5) * 100}%` }}></div>
      </motion.div>
    </div>
  );
}
