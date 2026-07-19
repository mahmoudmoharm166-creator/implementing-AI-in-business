import { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { SupportTicket } from "../types";

interface DashboardChartsProps {
  filteredTickets: SupportTicket[];
}

export default function DashboardCharts({ filteredTickets }: DashboardChartsProps) {
  // Chart 1: Ticket Status (Pie/Donut)
  const statusData = useMemo(() => {
    const statusCounts: Record<string, number> = { Open: 0, Pending: 0, Closed: 0 };
    filteredTickets.forEach((t) => {
      if (statusCounts[t.status] !== undefined) {
        statusCounts[t.status]++;
      }
    });

    return Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [filteredTickets]);

  const STATUS_COLORS: Record<string, string> = {
    Open: "#38bdf8", // Sky 400
    Pending: "#fbbf24", // Amber 400
    Closed: "#34d399", // Emerald 400
  };

  // Chart 2: Ticket Priority (Bar)
  const priorityData = useMemo(() => {
    const priorityCounts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    filteredTickets.forEach((t) => {
      if (priorityCounts[t.priority] !== undefined) {
        priorityCounts[t.priority]++;
      }
    });

    return Object.entries(priorityCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [filteredTickets]);

  const PRIORITY_COLORS: Record<string, string> = {
    Critical: "#f43f5e", // Rose 500
    High: "#f59e0b", // Amber 500
    Medium: "#0ea5e9", // Sky 500
    Low: "#64748b", // Slate 500
  };

  // Chart 3: Ticket Channel (Pie/Donut)
  const channelData = useMemo(() => {
    const channelCounts: Record<string, number> = {};
    filteredTickets.forEach((t) => {
      channelCounts[t.channel] = (channelCounts[t.channel] || 0) + 1;
    });

    return Object.entries(channelCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTickets]);

  const CHANNEL_COLORS = ["#6366f1", "#a855f7", "#ec4899", "#14b8a6", "#f43f5e"]; // Indigo, Purple, Pink, Teal, Rose

  // Chart 4: Ticket Type (Bar)
  const typeData = useMemo(() => {
    const typeCounts: Record<string, number> = {};
    filteredTickets.forEach((t) => {
      typeCounts[t.ticketType] = (typeCounts[t.ticketType] || 0) + 1;
    });

    return Object.entries(typeCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTickets]);

  // Chart 5: Top Products (Horizontal Bar)
  const productData = useMemo(() => {
    const productCounts: Record<string, number> = {};
    filteredTickets.forEach((t) => {
      productCounts[t.product] = (productCounts[t.product] || 0) + 1;
    });

    return Object.entries(productCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // top 5 products
  }, [filteredTickets]);

  // Chart 6: Customer Satisfaction Distribution (Column/Bar)
  const csatData = useMemo(() => {
    const csatCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    filteredTickets.forEach((t) => {
      if (t.csat !== null && csatCounts[t.csat] !== undefined) {
        csatCounts[t.csat]++;
      }
    });

    return Object.entries(csatCounts).map(([stars, count]) => ({
      rating: `${stars} ★`,
      count,
    }));
  }, [filteredTickets]);

  // Custom premium executive tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-800 shadow-xl text-xs font-sans">
          <div className="font-semibold text-slate-300">{payload[0].name || payload[0].payload.rating || payload[0].payload.name}</div>
          <div className="mt-1 font-mono text-indigo-400 font-bold">
            Tickets: {payload[0].value}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="dashboard-charts-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Chart 1: Ticket Status */}
      <div id="chart-status" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-80">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display text-sm font-semibold text-slate-800 uppercase tracking-wider">Ticket Status Breakdown</h4>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || "#cbd5e1"} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" className="text-xs" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Ticket Priority */}
      <div id="chart-priority" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-80">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display text-sm font-semibold text-slate-800 uppercase tracking-wider">Priority Distribution</h4>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name] || "#4f46e5"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3: Ticket Channel */}
      <div id="chart-channel" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-80">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display text-sm font-semibold text-slate-800 uppercase tracking-wider">Inbound Channels</h4>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={channelData}
                cx="50%"
                cy="45%"
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {channelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHANNEL_COLORS[index % CHANNEL_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" className="text-xs" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 4: Ticket Type */}
      <div id="chart-type" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-80">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display text-sm font-semibold text-slate-800 uppercase tracking-wider">Tickets by Category</h4>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={typeData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 5: Top Products */}
      <div id="chart-product" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-80">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display text-sm font-semibold text-slate-800 uppercase tracking-wider">Top 5 Products Affected</h4>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={productData}
              margin={{ top: 10, right: 20, left: 15, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fill: "#475569", fontSize: 10, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                width={80}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#14b8a6" radius={[0, 4, 4, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 6: CSAT Distribution */}
      <div id="chart-csat" className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-80">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display text-sm font-semibold text-slate-800 uppercase tracking-wider">CSAT Rating Distribution</h4>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={csatData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="rating" tick={{ fill: "#64748b", fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white px-3 py-2 rounded-lg border border-slate-800 shadow-xl text-xs font-sans">
                        <div className="font-semibold text-slate-300">CSAT Score: {payload[0].payload.rating}</div>
                        <div className="mt-1 font-mono text-indigo-400 font-bold">
                          Responses: {payload[0].value}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
