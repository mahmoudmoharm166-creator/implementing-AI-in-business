import { SupportTicket } from "../types";

function normalizeHeader(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * RFC-4180-style CSV parser.
 * It preserves commas and line breaks inside quoted fields, which is essential
 * for the Kaggle ticket descriptions used by this project.
 */
function parseCSVTable(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (ch === '"') {
      if (quoted && next === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }
      continue;
    }

    if (ch === "," && !quoted) {
      row.push(field);
      field = "";
      continue;
    }

    if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && next === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      continue;
    }

    field += ch;
  }

  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

function normalizeStatus(rawStatus: string): string {
  const normalized = rawStatus.trim().toLowerCase();
  if (normalized === "open") return "Open";
  if (normalized === "closed") return "Closed";
  if (normalized.startsWith("pending")) return "Pending";
  return rawStatus.trim() || "Unspecified";
}

export function parseCSV(csvText: string): SupportTicket[] {
  const table = parseCSVTable(csvText);
  if (table.length < 2) {
    throw new Error("CSV must contain a header row and at least one data row.");
  }

  const headers = table[0].map(normalizeHeader);
  const indexOf = (...names: string[]): number => {
    for (const name of names) {
      const index = headers.indexOf(normalizeHeader(name));
      if (index !== -1) return index;
    }
    return -1;
  };

  const idx = {
    id: indexOf("Ticket ID", "ID"),
    customer: indexOf("Customer Name", "Customer"),
    email: indexOf("Customer Email", "Email"),
    product: indexOf("Product Purchased", "Product"),
    type: indexOf("Ticket Type", "Type"),
    subject: indexOf("Ticket Subject", "Title", "Subject"),
    description: indexOf("Ticket Description", "Description"),
    status: indexOf("Ticket Status", "Status"),
    priority: indexOf("Ticket Priority", "Priority"),
    channel: indexOf("Ticket Channel", "Channel"),
    csat: indexOf("Customer Satisfaction Rating", "CSAT", "Satisfaction"),
    date: indexOf("Date of Purchase", "Created Date", "Date"),
    firstResponse: indexOf("First Response Time"),
    resolution: indexOf("Time to Resolution"),
  };

  const required: Array<[number, string]> = [
    [idx.product, "Product Purchased"],
    [idx.type, "Ticket Type"],
    [idx.status, "Ticket Status"],
    [idx.priority, "Ticket Priority"],
    [idx.channel, "Ticket Channel"],
  ];
  const missing = required.filter(([index]) => index === -1).map(([, name]) => name);
  if (missing.length) {
    throw new Error(`Missing required columns: ${missing.join(", ")}`);
  }

  const value = (cells: string[], index: number, fallback = ""): string => {
    if (index < 0) return fallback;
    const result = (cells[index] ?? "").trim();
    return result || fallback;
  };

  return table
    .slice(1)
    .map((cells, rowIndex): SupportTicket | null => {
      if (!cells.some((cell) => cell.trim() !== "")) return null;

      const rawCsatText = value(cells, idx.csat);
      const rawCsat = rawCsatText === "" ? Number.NaN : Number(rawCsatText);

      return {
        id: value(cells, idx.id, String(rowIndex + 1)),
        title: value(cells, idx.subject, "Untitled Ticket"),
        description: value(cells, idx.description),
        customerName: value(cells, idx.customer, "Anonymous Customer"),
        customerEmail: value(cells, idx.email),
        product: value(cells, idx.product, "Unknown Product"),
        priority: value(cells, idx.priority, "Unspecified"),
        status: normalizeStatus(value(cells, idx.status, "Unspecified")),
        channel: value(cells, idx.channel, "Unspecified"),
        ticketType: value(cells, idx.type, "General"),
        csat: Number.isFinite(rawCsat) && rawCsat >= 1 && rawCsat <= 5 ? rawCsat : null,
        createdDate: value(cells, idx.date),
        firstResponseTime: value(cells, idx.firstResponse),
        resolutionTime: value(cells, idx.resolution),
      } satisfies SupportTicket;
    })
    .filter((ticket): ticket is SupportTicket => ticket !== null);
}

export function ticketsToCSV(tickets: SupportTicket[]): string {
  const headers = [
    "Ticket ID",
    "Customer Name",
    "Customer Email",
    "Product Purchased",
    "Ticket Type",
    "Ticket Subject",
    "Ticket Description",
    "Ticket Status",
    "Ticket Priority",
    "Ticket Channel",
    "Customer Satisfaction Rating",
    "Date",
  ];
  const escape = (value: unknown): string => `"${String(value ?? "").replace(/"/g, '""')}"`;

  return [
    headers.join(","),
    ...tickets.map((ticket) =>
      [
        ticket.id,
        ticket.customerName,
        ticket.customerEmail,
        ticket.product,
        ticket.ticketType,
        ticket.title,
        ticket.description,
        ticket.status,
        ticket.priority,
        ticket.channel,
        ticket.csat ?? "",
        ticket.createdDate,
      ]
        .map(escape)
        .join(","),
    ),
  ].join("\n");
}
