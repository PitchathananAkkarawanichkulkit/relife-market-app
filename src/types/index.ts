// อ้างอิงจากโครงสร้างตารางผู้ใช้งาน (users_tb)[cite: 3]
export interface User {
  userId: string; // UUID
  userName: string;
  userEmail: string;
  isVerified: boolean;
  role: "user" | "admin";
  status: "Active" | "Banned";
  createdAt: string; // Timestamp
  // หมายเหตุ: เราไม่นำ userPassword มาไว้ใน Type ฝั่ง Frontend เพื่อความปลอดภัย
}

// อ้างอิงจากโครงสร้างตารางหมวดหมู่สินค้า (categories_tb)[cite: 3]
export interface Category {
  categoryId: number;
  categoryName: string;
}

// อ้างอิงจากโครงสร้างตารางจุดนัดรับสินค้า (pickup_locations_tb)[cite: 3]
export interface PickupLocation {
  locationId: number;
  locationName: string;
  description: string;
}

// อ้างอิงจากโครงสร้างตารางข้อมูลสินค้า (products_tb)[cite: 3]
export interface Product {
  productId: string; // UUID
  userId: string; // FK
  productTitle: string;
  productDescription: string;
  price: number;
  categoryId: number; // FK
  locationId: number; // FK
  imageUrl?: string;
  productStatus: "Available" | "Sold";
  createdAt: string; // Timestamp
}

// ข้อมูลสินค้าที่ถูก Join กับ categories_tb และ pickup_locations_tb
export interface ProductWithRelations extends Partial<Product> {
  productId: string;
  productTitle: string;
  productDescription?: string;
  price: number;
  imageUrl?: string;
  categories_tb?: { categoryName: string } | null;
  pickup_locations_tb?: { locationName: string } | null;
}

// อ้างอิงจากโครงสร้างตารางข้อความสนทนา (chat_messages_tb)[cite: 3]
export interface ChatMessage {
  messageId: string; // UUID
  sessionId: string; // FK
  senderId: string; // FK
  messageText: string;
  createdAt: string; // Timestamp
}