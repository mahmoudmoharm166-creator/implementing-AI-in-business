export interface SupportTicket {
  id: string;
  title: string;
  description: string;
  customerName: string;
  customerEmail: string;
  product: string;
  priority: string;
  status: string;
  channel: string;
  ticketType: string;
  csat: number | null;
  createdDate: string;
  firstResponseTime?: string;
  resolutionTime?: string;
}

export interface FilterState {
  products: string[];
  priorities: string[];
  statuses: string[];
  ticketTypes: string[];
  channels: string[];
}

export interface DashboardMetrics {
  totalTickets: number;
  openTickets: number;
  closedTickets: number;
  pendingTickets: number;
  averageCsat: number;
  csatCount: number;
}
