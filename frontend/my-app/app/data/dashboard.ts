export const revenueData = [
  { month: "Mar", paid: 4800, pending: 2800 },
  { month: "Apr", paid: 7800, pending: 1800 },
  { month: "May", paid: 5100, pending: 3900 },
  { month: "Jun", paid: 9200, pending: 2200 },
  { month: "Jul", paid: 6600, pending: 4100 },
  { month: "Aug", paid: 10400, pending: 2600 },
];

export const invoiceStatus = [
  { label: "Paid", count: 24, amount: "$32,840", color: "bg-primary" },
  { label: "Awaiting", count: 8, amount: "$9,700", color: "bg-amber-400" },
  { label: "Overdue", count: 3, amount: "$4,885", color: "bg-red-500" },
];

export const recentActivity = [
  { initials: "AO", name: "Ava Okafor", action: "paid invoice #INV-1048", time: "12 min ago", color: "bg-sky-500" },
  { initials: "JM", name: "James Miller", action: "viewed invoice #INV-1051", time: "1 hr ago", color: "bg-violet-500" },
  { initials: "NK", name: "Nora Kim", action: "has an invoice due today", time: "3 hrs ago", color: "bg-amber-500" },
];

export const recentInvoices = [
  {
    id: "INV-1052",
    client: "Ava Okafor",
    initials: "AO",
    amount: "$2,450.00",
    dueDate: "Aug 28, 2026",
    status: "Awaiting",
    statusClass: "bg-amber-400/10 text-amber-400 ring-amber-400/20",
  },
  {
    id: "INV-1051",
    client: "James Miller",
    initials: "JM",
    amount: "$1,800.00",
    dueDate: "Aug 25, 2026",
    status: "Paid",
    statusClass: "bg-primary/10 text-primary ring-primary/20",
  },
  {
    id: "INV-1050",
    client: "Nora Kim",
    initials: "NK",
    amount: "$3,125.50",
    dueDate: "Aug 20, 2026",
    status: "Overdue",
    statusClass: "bg-red-500/10 text-red-400 ring-red-500/20",
  },
  {
    id: "INV-1049",
    client: "Theo Williams",
    initials: "TW",
    amount: "$980.00",
    dueDate: "Sep 02, 2026",
    status: "Awaiting",
    statusClass: "bg-amber-400/10 text-amber-400 ring-amber-400/20",
  },
  {
    id: "INV-1048",
    client: "Liam Adeyemi",
    initials: "LA",
    amount: "$1,250.00",
    dueDate: "Sep 05, 2026",
    status: "Paid",
    statusClass: "bg-primary/10 text-primary ring-primary/20",
  },
];
