-- ============================================================================
-- ReLife Market — Full Supabase Database Schema (PostgreSQL)
-- วิธีใช้: เปิด Supabase Dashboard > SQL Editor > New query > วางโค้ดทั้งหมดแล้วกด Run
-- ============================================================================

-- 0. เปิดใช้งาน Extension สำหรับสร้าง UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ตารางผู้ใช้งาน (users_tb)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.users_tb (
  "userId" uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  "userName" text NOT NULL,
  "userEmail" text NOT NULL,
  "userPassword" text NOT NULL DEFAULT 'managed_by_supabase_auth',
  "isVerified" boolean NOT NULL DEFAULT false,
  "role" text NOT NULL DEFAULT 'user' CHECK ("role" IN ('user', 'admin')),
  "status" text NOT NULL DEFAULT 'Active' CHECK ("status" IN ('Active', 'Banned')),
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_tb_email ON public.users_tb ("userEmail");
CREATE INDEX IF NOT EXISTS idx_users_tb_role ON public.users_tb ("role");

-- ============================================================================
-- 2. ตารางหมวดหมู่สินค้า (categories_tb)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories_tb (
  "categoryId" serial PRIMARY KEY,
  "categoryName" text NOT NULL UNIQUE
);

-- ============================================================================
-- 3. ตารางจุดนัดรับสินค้าภายในมหาวิทยาลัย (pickup_locations_tb)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.pickup_locations_tb (
  "locationId" serial PRIMARY KEY,
  "locationName" text NOT NULL UNIQUE,
  "description" text NOT NULL DEFAULT ''
);

-- ============================================================================
-- 4. ตารางประกาศสินค้า (products_tb)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products_tb (
  "productId" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL REFERENCES public.users_tb("userId") ON DELETE CASCADE,
  "productTitle" text NOT NULL,
  "productDescription" text NOT NULL DEFAULT '',
  "price" numeric(10, 2) NOT NULL CHECK ("price" >= 0),
  "categoryId" integer NOT NULL REFERENCES public.categories_tb("categoryId") ON DELETE RESTRICT,
  "locationId" integer NOT NULL REFERENCES public.pickup_locations_tb("locationId") ON DELETE RESTRICT,
  "imageUrl" text,
  "productStatus" text NOT NULL DEFAULT 'Available' CHECK ("productStatus" IN ('Available', 'Sold')),
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_tb_user ON public.products_tb ("userId");
CREATE INDEX IF NOT EXISTS idx_products_tb_category ON public.products_tb ("categoryId");
CREATE INDEX IF NOT EXISTS idx_products_tb_location ON public.products_tb ("locationId");
CREATE INDEX IF NOT EXISTS idx_products_tb_status_created
  ON public.products_tb ("productStatus", "createdAt" DESC);

-- ============================================================================
-- 5. ตารางข้อความแชท (chat_messages_tb)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.chat_messages_tb (
  "messageId" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "sessionId" uuid NOT NULL REFERENCES public.products_tb("productId") ON DELETE CASCADE,
  "senderId" uuid NOT NULL REFERENCES public.users_tb("userId") ON DELETE CASCADE,
  "messageText" text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_created
  ON public.chat_messages_tb ("sessionId", "createdAt" ASC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_sender
  ON public.chat_messages_tb ("senderId");

-- ============================================================================
-- 6. ตารางรายงานสินค้าไม่เหมาะสม (reports_tb)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reports_tb (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products_tb("productId") ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reports_tb_reporter_id_fkey
    FOREIGN KEY (reporter_id) REFERENCES public.users_tb("userId") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reports_tb_product ON public.reports_tb (product_id);
CREATE INDEX IF NOT EXISTS idx_reports_tb_created ON public.reports_tb (created_at DESC);

-- ============================================================================
-- 7. Trigger ซิงค์ auth.users -> public.users_tb อัตโนมัติ
--    (เมื่อสมัครสมาชิกใหม่ หรือเมื่อผู้ใช้ยืนยันอีเมลแล้ว)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users_tb (
    "userId",
    "userName",
    "userEmail",
    "userPassword",
    "isVerified"
  )
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data ->> 'full_name',
      NEW.raw_user_meta_data ->> 'name',
      split_part(COALESCE(NEW.email, ''), '@', 1),
      'ผู้ใช้งาน'
    ),
    COALESCE(NEW.email, ''),
    'managed_by_supabase_auth',
    NEW.email_confirmed_at IS NOT NULL
  )
  ON CONFLICT ("userId") DO UPDATE
  SET
    "userEmail" = EXCLUDED."userEmail",
    "isVerified" = (NEW.email_confirmed_at IS NOT NULL);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, email_confirmed_at, raw_user_meta_data
  ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- ============================================================================
-- 8. เปิดใช้งาน Row Level Security (RLS) และสร้าง Policies
-- ============================================================================
ALTER TABLE public.users_tb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories_tb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_locations_tb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products_tb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages_tb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports_tb ENABLE ROW LEVEL SECURITY;

-- 8.1 users_tb
DROP POLICY IF EXISTS "Public can view user profiles" ON public.users_tb;
CREATE POLICY "Public can view user profiles"
  ON public.users_tb FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.users_tb;
CREATE POLICY "Users can insert own profile"
  ON public.users_tb FOR INSERT
  WITH CHECK (
    auth.uid() = "userId"
    AND "role" = 'user'
    AND "status" = 'Active'
  );

DROP POLICY IF EXISTS "Users can update own non-privileged profile fields" ON public.users_tb;
CREATE POLICY "Users can update own non-privileged profile fields"
  ON public.users_tb FOR UPDATE
  USING (auth.uid() = "userId")
  WITH CHECK (
    auth.uid() = "userId"
    AND "role" = (SELECT u."role" FROM public.users_tb u WHERE u."userId" = auth.uid())
    AND "status" = (SELECT u."status" FROM public.users_tb u WHERE u."userId" = auth.uid())
  );

-- 8.2 categories_tb (อ่านได้ทุกคน / เพิ่ม-ลบ ผ่าน Admin Service Role)
DROP POLICY IF EXISTS "Anyone can view categories" ON public.categories_tb;
CREATE POLICY "Anyone can view categories"
  ON public.categories_tb FOR SELECT
  USING (true);

-- 8.3 pickup_locations_tb (อ่านได้ทุกคน / เพิ่ม-ลบ ผ่าน Admin Service Role)
DROP POLICY IF EXISTS "Anyone can view pickup locations" ON public.pickup_locations_tb;
CREATE POLICY "Anyone can view pickup locations"
  ON public.pickup_locations_tb FOR SELECT
  USING (true);

-- 8.4 products_tb
DROP POLICY IF EXISTS "Anyone can view products" ON public.products_tb;
CREATE POLICY "Anyone can view products"
  ON public.products_tb FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create own products" ON public.products_tb;
CREATE POLICY "Authenticated users can create own products"
  ON public.products_tb FOR INSERT
  WITH CHECK (auth.uid() = "userId");

DROP POLICY IF EXISTS "Owners can update own products" ON public.products_tb;
CREATE POLICY "Owners can update own products"
  ON public.products_tb FOR UPDATE
  USING (auth.uid() = "userId")
  WITH CHECK (auth.uid() = "userId");

DROP POLICY IF EXISTS "Owners can delete own products" ON public.products_tb;
CREATE POLICY "Owners can delete own products"
  ON public.products_tb FOR DELETE
  USING (auth.uid() = "userId");

-- 8.5 chat_messages_tb
DROP POLICY IF EXISTS "Authenticated users can read chat messages" ON public.chat_messages_tb;
CREATE POLICY "Authenticated users can read chat messages"
  ON public.chat_messages_tb FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users can send chat messages as self" ON public.chat_messages_tb;
CREATE POLICY "Authenticated users can send chat messages as self"
  ON public.chat_messages_tb FOR INSERT
  WITH CHECK (auth.uid() = "senderId");

-- 8.6 reports_tb (สร้างโดยผู้ใช้ที่ล็อกอิน / อ่านและจัดการโดย Admin Service Role)
DROP POLICY IF EXISTS "Authenticated users can submit reports" ON public.reports_tb;
CREATE POLICY "Authenticated users can submit reports"
  ON public.reports_tb FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- ============================================================================
-- 9. เปิดใช้งาน Supabase Realtime สำหรับตารางแชท
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'chat_messages_tb'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages_tb;
  END IF;
END $$;

-- ============================================================================
-- 10. สร้าง Storage Bucket สำหรับเก็บรูปภาพสินค้า (product_images) + Policies
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product_images',
  'product_images',
  true,
  4194304, -- 4MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product_images');

DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
CREATE POLICY "Authenticated users can upload product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product_images');

DROP POLICY IF EXISTS "Users can delete own product images" ON storage.objects;
CREATE POLICY "Users can delete own product images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product_images' AND owner = auth.uid());

-- ============================================================================
-- 11. ข้อมูลเริ่มต้น (Seed Data) สำหรับหมวดหมู่และจุดนัดรับ
-- ============================================================================
INSERT INTO public.categories_tb ("categoryName")
VALUES
  ('หนังสือและสรุปเนื้อหา'),
  ('ชุดนักศึกษาและเครื่องแต่งกาย'),
  ('เครื่องใช้ไฟฟ้า'),
  ('อุปกรณ์หอพัก'),
  ('อุปกรณ์การเรียน'),
  ('อื่นๆ')
ON CONFLICT ("categoryName") DO NOTHING;

INSERT INTO public.pickup_locations_tb ("locationName", "description")
VALUES
  ('หน้าอาคารเรียนรวม', 'บริเวณลานนั่งเล่นด้านหน้าอาคารเรียนรวม'),
  ('โรงอาหารกลาง', 'บริเวณทางเข้าโรงอาหารกลาง'),
  ('หอสมุด', 'โถงด้านหน้าหอสมุดมหาวิทยาลัย')
ON CONFLICT ("locationName") DO NOTHING;

-- ============================================================================
-- 12. (สำหรับตั้งสิทธิ์ Admin คนแรกหลังสมัครสมาชิกแล้ว)
--     ให้เปลี่ยนอีเมลด้านล่างเป็นอีเมลของคุณ แล้วรันคำสั่งนี้แยกใน SQL Editor:
-- ============================================================================
-- UPDATE public.users_tb
-- SET "role" = 'admin'
-- WHERE "userEmail" = 'your-admin-email@example.com';
