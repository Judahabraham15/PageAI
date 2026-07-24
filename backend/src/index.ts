import "dotenv/config";
import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";

import { userRouter } from "./routes/user.routes";
import { dashboardRouter } from "./routes/dashboard.routes";
import { subjectsRouter } from "./routes/subjects.routes";
import { resourcesRouter } from "./routes/resources.routes";
import { practiceRouter } from "./routes/practice.routes";
import { cbtRouter } from "./routes/cbt.routes";
import { mistakesRouter } from "./routes/mistakes.routes";
import { streaksRouter } from "./routes/streaks.routes";
import { settingsRouter } from "./routes/settings.routes";
import { downloadsRouter } from "./routes/downloads.routes";
import { helpRouter } from "./routes/help.routes";
import { studyGuidesRouter } from "./routes/studyguides.routes";
import { chatRouter } from "./routes/chat.routes";
import { tutorRouter } from "./routes/tutor.routes";
import { aiRouter } from "./routes/ai.routes";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header (Electron's file:// build, curl, server-to-server)
      // is allowed through; browser requests are checked against the list.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin "${origin}" is not allowed by CORS_ORIGINS`));
      }
    },
  }),
);
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", aiProvider: process.env.AI_PROVIDER ?? "template" });
});

app.use("/users", userRouter);
app.use("/dashboard", dashboardRouter);
app.use("/subjects", subjectsRouter);
app.use("/resources", resourcesRouter);
app.use("/practice", practiceRouter);
app.use("/cbt", cbtRouter);
app.use("/mistakes", mistakesRouter);
app.use("/streaks", streaksRouter);
app.use("/settings", settingsRouter);
app.use("/downloads", downloadsRouter);
app.use("/help", helpRouter);
app.use("/study-guides", studyGuidesRouter);
app.use("/chat", chatRouter);
app.use("/ai/tutor", tutorRouter);
app.use("/ai", aiRouter);

app.use((req, res) => {
  res.status(404).json({ error: { message: `No route for ${req.method} ${req.path}`, code: "NOT_FOUND" } });
});

app.use(errorHandler);

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`Page.AI backend listening on http://localhost:${PORT}`);
  console.log(`AI provider: ${process.env.AI_PROVIDER ?? "template"}`);
});
