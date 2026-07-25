import fs from "fs";
import { prisma } from "../src/lib/client.ts";
import path from "path";

const invoices = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), "data", "simple-invoice.json"),
    "utf-8",
  ),
);

async function importData() {
  try {
    await prisma.invoice.createMany({ data: invoices });
    console.log("Data imported Succesfully");
  } catch (err) {
    console.log(err);
  } finally {
    await prisma.$disconnect();
    process.exit();
  }
}

async function deleteData() {
  try {
    await prisma.invoice.deleteMany();
    console.log("Data imported Succesfully");
  } catch (err) {
    console.log("Failed to Delete Data");
  } finally {
    await prisma.$disconnect();
    process.exit();
  }
}

if (process.argv[2] === "--import") {
  importData();
} else if (process.argv[2] === "--delete") {
  deleteData();
}
