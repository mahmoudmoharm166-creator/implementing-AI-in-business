import { useMemo, useState } from "react";
import { Sparkles, MessageCircle, Send, Lightbulb, ShieldAlert } from "lucide-react";
import { SupportTicket, DashboardMetrics } from "../types";

interface Props { filteredTickets: SupportTicket[]; metrics: DashboardMetrics; }
const topEntry = (items: SupportTicket[], key: keyof SupportTicket) => {
  const counts = new Map<string, number>(); items.forEach(t => { const v=String(t[key] ?? "Unknown"); counts.set(v,(counts.get(v)||0)+1); });
  return [...counts.entries()].sort((a,b)=>b[1]-a[1])[0] || ["N/A",0];
};
const avgBy = (items: SupportTicket[], key: keyof SupportTicket) => {
  const groups = new Map<string,{sum:number,n:number}>(); items.forEach(t=>{if(t.csat===null)return; const v=String(t[key]); const g=groups.get(v)||{sum:0,n:0}; g.sum+=t.csat;g.n++;groups.set(v,g)});
  return [...groups.entries()].map(([name,g])=>[name,g.sum/g.n] as [string,number]).sort((a,b)=>b[1]-a[1]);
};
export default function AIInsights({ filteredTickets, metrics }: Props) {
  const [question,setQuestion]=useState(""); const [answer,setAnswer]=useState("");
  const analysis = useMemo(()=>{
    const [product, productCount]=topEntry(filteredTickets,"product"); const [type,typeCount]=topEntry(filteredTickets,"ticketType");
    const channelCsat=avgBy(filteredTickets,"channel"); const priorityCsat=avgBy(filteredTickets,"priority");
    const bestChannel=channelCsat[0]; const worstPriority=priorityCsat.at(-1); const closure=metrics.totalTickets?metrics.closedTickets/metrics.totalTickets*100:0;
    return {product,productCount,type,typeCount,bestChannel,worstPriority,closure};
  },[filteredTickets,metrics]);
  const ask = () => {
    const q=question.toLowerCase(); let a="Use the filters to narrow the dataset, then ask about products, ticket types, channels, status, priority, or satisfaction.";
    if(q.includes("product")) a=`${analysis.product} has the highest ticket volume with ${analysis.productCount.toLocaleString()} tickets in the current view.`;
    else if(q.includes("type")||q.includes("complaint")) a=`${analysis.type} is the most frequent ticket type with ${analysis.typeCount.toLocaleString()} tickets.`;
    else if(q.includes("channel")||q.includes("satisfaction")) a=analysis.bestChannel?`${analysis.bestChannel[0]} has the highest average CSAT at ${analysis.bestChannel[1].toFixed(2)}/5.`:"No rated tickets are available.";
    else if(q.includes("closed")||q.includes("resolution")) a=`The current closure rate is ${analysis.closure.toFixed(1)}%, with ${metrics.closedTickets.toLocaleString()} closed tickets.`;
    else if(q.includes("priority")) a=analysis.worstPriority?`${analysis.worstPriority[0]} priority has the lowest average CSAT at ${analysis.worstPriority[1].toFixed(2)}/5.`:"No rated tickets are available.";
    setAnswer(a);
  };
  return <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
    <div className="p-5 border-b border-slate-100 bg-slate-50/50"><div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-indigo-600"/><div><h3 className="font-display text-base font-semibold text-slate-800">AI-Style Executive Decision Support</h3><p className="text-xs text-slate-500">Dynamic insights recalculated from the current filtered view.</p></div></div></div>
    <div className="p-5 grid md:grid-cols-2 gap-5">
      <div className="space-y-3">
        <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100"><div className="flex gap-2"><Lightbulb className="w-4 h-4 text-indigo-600 mt-0.5"/><p className="text-xs leading-relaxed"><b>{analysis.product}</b> is the highest-volume product with <b>{analysis.productCount.toLocaleString()}</b> tickets. The dominant issue category is <b>{analysis.type}</b>.</p></div></div>
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100"><p className="text-xs leading-relaxed">Closure rate is <b>{analysis.closure.toFixed(1)}%</b>. {analysis.bestChannel ? <><b>{analysis.bestChannel[0]}</b> leads channel satisfaction at <b>{analysis.bestChannel[1].toFixed(2)}/5</b>.</>:"No channel CSAT is available."}</p></div>
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-100"><div className="flex gap-2"><ShieldAlert className="w-4 h-4 text-amber-600 mt-0.5"/><p className="text-xs leading-relaxed">Recommended actions: investigate recurring issues for {analysis.product}, streamline {analysis.type.toLowerCase()} workflows, and replicate practices from the highest-CSAT channel.</p></div></div>
      </div>
      <div className="rounded-xl border border-slate-200 p-4"><div className="flex items-center gap-2 mb-3"><MessageCircle className="w-4 h-4 text-indigo-600"/><h4 className="text-sm font-semibold">Ask the Dashboard</h4></div><textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Example: Which product has the most complaints?" className="w-full min-h-24 text-xs border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-200"/><button onClick={ask} className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg"><Send className="w-3.5 h-3.5"/>Ask</button>{answer&&<div className="mt-3 p-3 bg-slate-50 rounded-lg text-xs leading-relaxed text-slate-700">{answer}</div>}</div>
    </div>
  </div>;
}
