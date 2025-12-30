import { defineConfig } from "drizzle-kit";
import 'dotenv/config'; 

if (!process.env.DATABASE_URL) {
 
  console.warn("⚠️ Cảnh báo: Chưa có DATABASE_URL trong môi trường.");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.js",
  dialect: "mysql", 
  dbCredentials: {
    url: process.env.DATABASE_URL || "mysql://root:@localhost:3306/24smart_hotel_db", 
  },
});