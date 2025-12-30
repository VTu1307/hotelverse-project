import { mysqlTable, varchar, text, int, decimal, boolean, date, timestamp } from "drizzle-orm/mysql-core";

import { createInsertSchema} from "drizzle-zod"
// --- 1. BẢNG USERS (ID là UUID - Varchar 36) ---
// Khớp với: id varchar(36), username, email, password, role
export const users = mysqlTable("users", {
  id: varchar("id", {lenght: 36}).primaryKey(), // Giữ nguyên UUID (varchar 36)
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).default("user"),
});


// --- 2. BẢNG ROOMS (ID là Số tự tăng - Int) ---
// Khớp với: id int(11), room_number, type, price_per_night...
export const rooms = mysqlTable("rooms", {
  id: int("id").primaryKey().autoincrement(), // SỬA LẠI: Dùng số tự tăng
  
  // Map tên cột trong code (name) sang tên trong DB (room_number) để dễ code
  name: varchar("room_number", { length: 50 }).notNull().unique(), 
  
  type: varchar("type", { length: 100 }).notNull(),
  
  // Map price -> price_per_night
  price: decimal("price_per_night", { precision: 10, scale: 2 }).notNull(),
  
  description: text("description"),
  imageUrl: varchar("image_url", { length: 255 }),
  
  guests: int("guests"),
  beds: int("beds"),
  size: int("size_sqft"),
  
  // Trong SQL dump là tinyint(1), Drizzle dùng boolean sẽ tự map sang tinyint
  active: boolean("is_active").notNull().default(true),
});

// --- 3. BẢNG BOOKINGS (ID là Số tự tăng) ---
export const bookings = mysqlTable("bookings", {
  id: int("id").primaryKey().autoincrement(), // SỬA LẠI: Dùng số tự tăng
  
  userId: varchar("user_id", { length: 36 }), // Khóa ngoại trỏ về users (varchar)
  roomId: int("room_id"), // Khóa ngoại trỏ về rooms (int)
  
  // SQL là 'date', không phải 'timestamp'
  checkIn: date("check_in_date", { mode: "string" }).notNull(), 
  checkOut: date("check_out_date", { mode: "string" }).notNull(),
  
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }),
  status: varchar("status", { length: 20 }).default("confirmed"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- 4. BẢNG SMART DEVICES (ID là Số tự tăng) ---
export const smart_devices = mysqlTable("smart_devices", {
  id: int("id").primaryKey().autoincrement, // SỬA LẠI: Dùng số tự tăng
  
  roomId: int("room_id"),
  
  // Map name -> device_type (để code thống nhất, hoặc giữ deviceType tùy bạn)
  name: varchar("device_type", { length: 50 }).notNull(), 
  
  // status trong SQL dump là int (0/1), không phải boolean chuẩn
  isOn: int("status").default(0), 
  
  value: int("value").default(0),
});

// --- 5. BẢNG EXPENSES (ID là Số tự tăng) ---
export const expenses = mysqlTable("expenses", {
  id: int("id").primaryKey().autoincrement(), // SỬA LẠI: Dùng số tự tăng
  
  category: varchar("category", { length: 50 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  
  date: date("date", { mode: "string" }).notNull(),
  
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- ZOD SCHEMAS ---
export const insertUserSchema = createInsertSchema(users);
export const insertRoomSchema = createInsertSchema(rooms);
export const insertBookingSchema = createInsertSchema(bookings);
export const insertDeviceSchema = createInsertSchema(smart_devices);
export const insertExpenseSchema = createInsertSchema(expenses);