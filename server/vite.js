import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer, createLogger } from "vite";
// Đã xóa import { type Server } from "http" vì JS không dùng type import
import viteConfig from "../vite.config.js"; // ⚠️ Thêm đuôi .js
import { nanoid } from "nanoid";

const viteLogger = createLogger();

export function log(message, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

export async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true, // Đã xóa 'as const'
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      // Luôn reload file index.html từ ổ cứng để cập nhật thay đổi
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      
      // ⚠️ LƯU Ý: Đổi .tsx thành .jsx vì bạn đang chuyển sang JS
      // Hãy đảm bảo trong file client/index.html của bạn thẻ script đang trỏ tới /src/main.jsx
      template = template.replace(
        `src="/src/main.jsx"`, 
        `src="/src/main.jsx?v=${nanoid()}"`,
      );
      
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e); // Đã xóa 'as Error'
      next(e);
    }
  });
}

export function serveStatic(app) {
  const distPath = path.resolve(import.meta.dirname, "public");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // Fallback về index.html nếu không tìm thấy file
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}