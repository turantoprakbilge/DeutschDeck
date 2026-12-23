import { createApp } from "./app.ts";

const HOST = process.env.HOST ?? (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const PORT = Number.parseInt(process.env.PORT ?? "3847", 10);

const { app, db } = createApp();

const server = app.listen(PORT, HOST, () => {
  console.log(`DeutschDeck server listening on http://${HOST}:${PORT}`);
});

function shutdown(): void {
  server.close(() => {
    try {
      db.close();
    } catch {
      // ignore
    }
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
