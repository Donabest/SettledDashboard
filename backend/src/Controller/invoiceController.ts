import type { Request, Response } from "express";
import { prisma } from "../lib/client.ts";
import type { InvoiceParams } from "../lib/type.ts";

export async function createInvoice(req: Request, res: Response) {
  try {
    const invoice = await prisma.invoice.create({
      data: { ...req.body },
    });

    res.status(200).json({
      status: "success",
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function getAllInvoice(req: Request, res: Response) {
  try {
    const invoice = await prisma.invoice.findMany();
    res.status(200).json({
      status: "success",
      length: invoice.length,
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function getInvoice(req: Request<InvoiceParams>, res: Response) {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });
    res.status(200).json({
      status: "success",
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function updateInvoice(
  req: Request<InvoiceParams>,
  res: Response,
) {
  try {
    const id = req.params.id;
    const invoice = await prisma.invoice.update({
      where: { id },
      data: req.body,
    });
    res.status(200).json({
      status: "success",
      data: invoice,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}

export async function deleteInvoice(
  req: Request<InvoiceParams>,
  res: Response,
) {
  try {
    const id = req.params.id;
    await prisma.invoice.delete({
      where: { id },
    });
    res.status(204).json({
      message: "success",
      data: null,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
}
