import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { helpFaqs } from "../seed/seedData";

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
}

const TICKETS_COLLECTION = "support-tickets";

export const helpRouter = Router();

/** GET /help/faqs */
helpRouter.get(
  "/faqs",
  asyncHandler(async (_req, res) => {
    res.json(helpFaqs);
  }),
);

/** POST /help/contact  Body: { subject, message } */
helpRouter.post(
  "/contact",
  asyncHandler(async (req, res) => {
    const { subject, message } = req.body ?? {};
    const tickets = getCollection<SupportTicket[]>(TICKETS_COLLECTION, []);
    const ticket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      subject: subject ?? "",
      message: message ?? "",
      createdAt: new Date().toISOString(),
    };
    setCollection(TICKETS_COLLECTION, [ticket, ...tickets]);
    res.json({ success: true });
  }),
);
