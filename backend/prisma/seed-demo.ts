import { hash } from "bcrypt-ts";
import { nanoid } from "nanoid";
import slugify from "slugify";
import { prisma } from "../src/lib/client";

const DEMO_EMAIL = "demo@settled.app";
const DEMO_PASSWORD = "Demo1234!";
const TAX = 7.5; // VAT %
const daysFromNow = (n: number) => new Date(Date.now() + n * 86_400_000);

type Spec = {
  client: number;
  title: string;
  items: [desc: string, qty: number, price: number][];
  issuedDaysAgo: number;
  dueInDays: number; // negative = overdue
  status: "PAID" | "UNPAID" | "PARTIALLY_PAID";
  split?: boolean;
};

const clientData = [
  {
    name: "Adaeze Okafor",
    email: "adaeze@brightpath.ng",
    phone: "+2348012345678",
    address: "14 Admiralty Way",
    city: "Lagos",
    country: "Nigeria",
  },
  {
    name: "Tunde Bakare",
    email: "tunde@kolastudio.com",
    phone: "+2348098765432",
    address: "5 Gwarinpa Estate",
    city: "Abuja",
    country: "Nigeria",
  },
  {
    name: "Chioma Eze",
    email: "chioma@freshcart.ng",
    phone: "+2347031112222",
    address: "22 Aba Road",
    city: "Port Harcourt",
    country: "Nigeria",
  },
  {
    name: "Daniel Foster",
    email: "daniel@northwind.io",
    phone: null,
    address: "8 Clerkenwell Rd",
    city: "London",
    country: "United Kingdom",
  },
  {
    name: "Ibrahim Musa",
    email: "ibrahim@sahellogistics.ng",
    phone: "+2348055501234",
    address: "31 Zaria Road",
    city: "Kano",
    country: "Nigeria",
  },
  {
    name: "Funke Adeyemi",
    email: "funke@stylehouse.ng",
    phone: "+2348122223333",
    address: "3 Awolowo Road",
    city: "Lagos",
    country: "Nigeria",
  },
  {
    name: "Emeka Nwosu",
    email: "emeka@nwosuandsons.com",
    phone: "+2347066667777",
    address: "17 Ogui Road",
    city: "Enugu",
    country: "Nigeria",
  },
  {
    name: "Amina Bello",
    email: "amina@greenleafagro.ng",
    phone: "+2348033334444",
    address: "9 Ahmadu Bello Way",
    city: "Kaduna",
    country: "Nigeria",
  },
  {
    name: "Segun Adebayo",
    email: "segun@techhub.ng",
    phone: null,
    address: "2 Ring Road",
    city: "Ibadan",
    country: "Nigeria",
  },
  {
    name: "Grace Thompson",
    email: "grace@accradesigns.gh",
    phone: "+233201234567",
    address: "40 Oxford Street",
    city: "Accra",
    country: "Ghana",
  },
  {
    name: "Kelechi Obi",
    email: "kelechi@obifoods.ng",
    phone: "+2348099998888",
    address: "6 Douglas Road",
    city: "Owerri",
    country: "Nigeria",
  },
  {
    name: "Yetunde Alabi",
    email: "yetunde@alabiclinic.ng",
    phone: "+2347011110000",
    address: "11 Oke-Mosan",
    city: "Abeokuta",
    country: "Nigeria",
  },
];

// all amounts in NGN so they match the business currency
const specs: Spec[] = [
  // ---- older, fully paid (fills earlier months in revenue charts)
  {
    client: 0,
    title: "Mobile App Prototype",
    items: [["Figma prototype", 1, 280000]],
    issuedDaysAgo: 170,
    dueInDays: -140,
    status: "PAID",
  },
  {
    client: 4,
    title: "Logistics Portal",
    items: [
      ["Portal UI", 1, 650000],
      ["Tracking integration", 1, 400000],
    ],
    issuedDaysAgo: 150,
    dueInDays: -120,
    status: "PAID",
    split: true,
  },
  {
    client: 5,
    title: "Fashion Lookbook Site",
    items: [
      ["Design", 1, 300000],
      ["Development", 1, 350000],
    ],
    issuedDaysAgo: 135,
    dueInDays: -105,
    status: "PAID",
  },
  {
    client: 3,
    title: "Marketing Site Revamp",
    items: [["Design + development", 1, 1800000]],
    issuedDaysAgo: 120,
    dueInDays: -90,
    status: "PAID",
  },
  {
    client: 8,
    title: "Admin Dashboard",
    items: [
      ["Dashboard UI", 1, 500000],
      ["Charts and reports", 1, 250000],
    ],
    issuedDaysAgo: 105,
    dueInDays: -75,
    status: "PAID",
  },
  {
    client: 0,
    title: "Website Redesign",
    items: [
      ["UI design", 1, 350000],
      ["Frontend development", 1, 600000],
    ],
    issuedDaysAgo: 90,
    dueInDays: -60,
    status: "PAID",
  },
  {
    client: 6,
    title: "Company Profile Website",
    items: [
      ["Design", 1, 200000],
      ["Development", 1, 280000],
      ["Copywriting", 1, 70000],
    ],
    issuedDaysAgo: 80,
    dueInDays: -50,
    status: "PAID",
  },
  {
    client: 9,
    title: "Brand Identity",
    items: [
      ["Logo design", 1, 180000],
      ["Brand guidelines", 1, 120000],
    ],
    issuedDaysAgo: 65,
    dueInDays: -35,
    status: "PAID",
  },
  {
    client: 1,
    title: "Brand Identity",
    items: [
      ["Logo design", 1, 150000],
      ["Brand guidelines", 1, 100000],
    ],
    issuedDaysAgo: 45,
    dueInDays: -20,
    status: "PAID",
  },
  {
    client: 10,
    title: "Food Ordering Page",
    items: [
      ["Landing page", 1, 220000],
      ["Order form integration", 1, 90000],
    ],
    issuedDaysAgo: 40,
    dueInDays: -10,
    status: "PAID",
  },

  // ---- partially paid installment plans
  {
    client: 2,
    title: "E-commerce Store Build",
    items: [
      ["Shopify setup", 1, 400000],
      ["Custom theme", 1, 500000],
    ],
    issuedDaysAgo: 30,
    dueInDays: 15,
    status: "PARTIALLY_PAID",
    split: true,
  },
  {
    client: 7,
    title: "Farm Produce Marketplace",
    items: [
      ["Marketplace frontend", 1, 900000],
      ["Payment integration", 1, 350000],
    ],
    issuedDaysAgo: 25,
    dueInDays: 20,
    status: "PARTIALLY_PAID",
    split: true,
  },
  {
    client: 11,
    title: "Clinic Booking System",
    items: [
      ["Booking UI", 1, 480000],
      ["Reminders setup", 1, 160000],
    ],
    issuedDaysAgo: 50,
    dueInDays: -5,
    status: "PARTIALLY_PAID",
    split: true,
  },

  // ---- overdue (unpaid, past due date)
  {
    client: 3,
    title: "Landing Page",
    items: [["Design + development", 1, 950000]],
    issuedDaysAgo: 35,
    dueInDays: -12,
    status: "UNPAID",
  },
  {
    client: 5,
    title: "Instagram Shop Setup",
    items: [["Store setup", 1, 150000]],
    issuedDaysAgo: 28,
    dueInDays: -8,
    status: "UNPAID",
  },
  {
    client: 6,
    title: "Website Maintenance Q3",
    items: [["Maintenance retainer", 3, 60000]],
    issuedDaysAgo: 22,
    dueInDays: -3,
    status: "UNPAID",
  },
  {
    client: 9,
    title: "Social Media Kit",
    items: [
      ["Templates", 12, 8000],
      ["Brand assets", 1, 40000],
    ],
    issuedDaysAgo: 18,
    dueInDays: -2,
    status: "UNPAID",
  },

  // ---- current unpaid
  {
    client: 0,
    title: "Monthly Maintenance",
    items: [["Maintenance retainer", 1, 120000]],
    issuedDaysAgo: 10,
    dueInDays: 5,
    status: "UNPAID",
  },
  {
    client: 1,
    title: "Dashboard App",
    items: [
      ["Dashboard UI", 1, 700000],
      ["API integration", 1, 450000],
    ],
    issuedDaysAgo: 7,
    dueInDays: 23,
    status: "UNPAID",
    split: true,
  },
  {
    client: 2,
    title: "SEO Audit",
    items: [["Audit and report", 1, 85000]],
    issuedDaysAgo: 3,
    dueInDays: 11,
    status: "UNPAID",
  },
  {
    client: 4,
    title: "Fleet Tracking Mobile App",
    items: [
      ["App UI", 1, 800000],
      ["Maps integration", 1, 300000],
    ],
    issuedDaysAgo: 5,
    dueInDays: 25,
    status: "UNPAID",
    split: true,
  },
  {
    client: 8,
    title: "Bug Fixes and Support",
    items: [["Support hours", 10, 15000]],
    issuedDaysAgo: 4,
    dueInDays: 10,
    status: "UNPAID",
  },
  {
    client: 10,
    title: "Menu Redesign",
    items: [
      ["Menu design", 1, 60000],
      ["Print-ready files", 1, 25000],
    ],
    issuedDaysAgo: 2,
    dueInDays: 12,
    status: "UNPAID",
  },
  {
    client: 7,
    title: "Product Photography Page",
    items: [["Gallery page", 1, 130000]],
    issuedDaysAgo: 1,
    dueInDays: 14,
    status: "UNPAID",
  },
  {
    client: 11,
    title: "Patient Portal Design",
    items: [["Portal UI design", 1, 420000]],
    issuedDaysAgo: 1,
    dueInDays: 29,
    status: "UNPAID",
  },
];

async function main() {
  // wipe the previous demo user (children first, because of restrict FKs)
  const old = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (old) {
    await prisma.payment.deleteMany({ where: { userId: old.id } });
    await prisma.invoice.deleteMany({ where: { userId: old.id } });
    await prisma.user.delete({ where: { id: old.id } });
  }

  const user = await prisma.user.create({
    data: {
      name: "Don Demo",
      email: DEMO_EMAIL,
      password: await hash(DEMO_PASSWORD, 12),
      userSettings: {
        create: {
          businessName: "Don Creative Studio",
          businessEmail: "hello@doncreative.com",
          businessPhone: "+2348000000000",
          businessAddress: "12 Allen Avenue, Ikeja, Lagos",
          bankName: "GTBank",
          accountName: "Don Creative Studio",
          accountNumber: "0123456789",
          defaultTaxRate: TAX,
          invoiceNumber: 1000 + specs.length,
        },
      },
    },
    include: { userSettings: true },
  });
  const s = user.userSettings!;

  await prisma.client.createMany({
    data: clientData.map((c) => ({ ...c, userId: user.id })),
  });
  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
  });
  // createMany can share a timestamp, so map back by email
  const clientByIdx = clientData.map(
    (d) => clients.find((c) => c.email === d.email)!,
  );

  const payments: any[] = [];
  const activities: any[] = [];
  const notifications: any[] = [];

  for (const [i, spec] of specs.entries()) {
    const client = clientByIdx[spec.client];
    const subtotal = spec.items.reduce((a, [, q, p]) => a + q * p, 0);
    const taxTotal = +((subtotal * TAX) / 100).toFixed(2);
    const total = subtotal + taxTotal;
    const number = String(1000 + i);
    const issueDate = daysFromNow(-spec.issuedDaysAgo);
    const label = `${s.invoicePrefix}${number}`;

    const scheduleStatuses =
      spec.status === "PAID"
        ? ["PAID", "PAID"]
        : spec.status === "PARTIALLY_PAID"
          ? ["PAID", "PENDING"]
          : ["PENDING", "ON_HOLD"];

    const inv = await prisma.invoice.create({
      data: {
        userId: user.id,
        clientId: client.id,
        number,
        title: spec.title,
        status: spec.status,
        subtotal,
        taxRate: TAX,
        taxTotal,
        total,
        notes: s.defaultNotes,
        slug: slugify(`${spec.title}-${nanoid(10)}`, { lower: true }),
        issueDate,
        dueDate: daysFromNow(spec.dueInDays),
        splitPayment: !!spec.split,
        paidAt:
          spec.status === "PAID" ? daysFromNow(-spec.issuedDaysAgo + 4) : null,
        terms: [
          "Payment due by the due date",
          "Late payments may attract a fee",
        ],
        items: {
          create: spec.items.map(([description, quantity, unitPrice]) => ({
            description,
            quantity,
            unitPrice,
            amount: quantity * unitPrice,
          })),
        },
        ...(spec.split && {
          paymentSchedule: {
            create: [
              {
                order: 1,
                percentage: 50,
                amount: total * 0.5,
                description: "Upfront Deposit",
                dueDate: issueDate,
                status: scheduleStatuses[0] as any,
              },
              {
                order: 2,
                percentage: 50,
                amount: total * 0.5,
                description: "Final Balance",
                dueDate: daysFromNow(spec.dueInDays),
                status: scheduleStatuses[1] as any,
              },
            ],
          },
        }),
        businessSnapshot: {
          businessName: s.businessName,
          businessEmail: s.businessEmail,
          businessPhone: s.businessPhone,
          businessAddress: s.businessAddress,
          currency: s.currency,
          invoicePrefix: s.invoicePrefix,
          invoiceNumber: number,
          defaultTaxRate: s.defaultTaxRate,
          bankName: s.bankName,
          accountName: s.accountName,
          accountNumber: s.accountNumber,
          paymentInstructions: s.paymentInstructions,
        },
        clientSnapshot: {
          name: client.name,
          email: client.email,
          phone: client.phone,
          address: client.address,
          city: client.city,
          country: client.country,
        },
      },
      include: { paymentSchedule: true },
    });

    activities.push({
      userId: user.id,
      type: "INVOICE_CREATED",
      createdAt: issueDate,
      description: `Created invoice ${label}`,
      metadata: {
        invoiceId: inv.id,
        invoiceNumber: number,
        invoicePrefix: s.invoicePrefix,
      },
    });
    notifications.push({
      userId: user.id,
      type: "INVOICE_CREATED",
      title: "Invoice created",
      message: `Created invoice ${label}`,
      actionUrl: `/invoices/${inv.id}`,
      referenceId: inv.id,
      isRead: true,
      createdAt: issueDate,
    });

    // payments
    if (spec.split) {
      for (const sch of inv.paymentSchedule.filter(
        (x) => x.status === "PAID",
      )) {
        const at = daysFromNow(-spec.issuedDaysAgo + sch.order * 5);
        payments.push({
          invoiceId: inv.id,
          userId: user.id,
          paymentScheduleId: sch.id,
          reference: `DEMO-${nanoid(10)}`,
          amount: sch.amount,
          status: "SUCCESS",
          paymentMethod: "BANK_TRANSFER",
          createdAt: at,
        });
        activities.push({
          userId: user.id,
          type: "PAYMENT_RECEIVED",
          createdAt: at,
          description: `Received payment for ${sch.description} on invoice ${label}`,
        });
        notifications.push({
          userId: user.id,
          type: "PAYMENT_RECEIVED",
          title: "Payment received",
          message: `Received payment for ${sch.description} on invoice ${label}`,
          actionUrl: `/invoices/${inv.id}`,
          referenceId: inv.id,
          isRead: false,
          createdAt: at,
        });
      }
    } else if (spec.status === "PAID") {
      const at = inv.paidAt!;
      payments.push({
        invoiceId: inv.id,
        userId: user.id,
        reference: `DEMO-${nanoid(10)}`,
        amount: total,
        status: "SUCCESS",
        paymentMethod: "BANK_TRANSFER",
        createdAt: at,
      });
      activities.push({
        userId: user.id,
        type: "PAYMENT_RECEIVED",
        createdAt: at,
        description: `Received payment for invoice ${label}`,
      });
    }

    if (spec.status === "PAID") {
      const at = inv.paidAt ?? new Date();
      notifications.push({
        userId: user.id,
        type: "PAYMENT_PAID",
        title: "Invoice fully paid",
        message: `Invoice ${label} has been fully paid.`,
        actionUrl: `/invoices/${inv.id}`,
        referenceId: inv.id,
        isRead: i % 2 === 0,
        createdAt: at,
      });
    }
    if (spec.status === "UNPAID" && spec.dueInDays < 0) {
      notifications.push({
        userId: user.id,
        type: "INVOICE_OVERDUE",
        title: "Invoice overdue",
        message: `Invoice ${label} is overdue.`,
        actionUrl: `/invoices/${inv.id}`,
        referenceId: inv.id,
        isRead: false,
        createdAt: daysFromNow(spec.dueInDays),
      });
    }
  }

  await prisma.payment.createMany({ data: payments });
  await prisma.activity.createMany({ data: activities });
  await prisma.notification.createMany({ data: notifications });

  console.log(`Seeded. Login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
