import { createClient } from "@supabase/supabase-js";

// ตรวจสอบว่า Environment Variables ถูกตั้งค่าไว้ครบถ้วนหรือไม่
// (Security & Debugging: ป้องกันระบบพังแบบเงียบๆ หากลืมตั้งค่า)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables. Please check your .env.local file.");
}

// Initialize Supabase Client
// ตัวเลือก auth.persistSession ช่วยให้ล็อกอินค้างไว้ได้เมื่อผู้ใช้รีเฟรชหน้าเว็บ
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});