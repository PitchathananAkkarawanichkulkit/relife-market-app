import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeSearchQuery } from "@/lib/utils";

// [GET] ดึงรายการสินค้าทั้งหมด พร้อมรองรับการค้นหา กรอง และเรียงลำดับ
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQuery = searchParams.get("q")?.trim() || "";
    const categoryId = searchParams.get("categoryId");
    const locationId = searchParams.get("locationId");
    const sort = searchParams.get("sort");

    const supabase = await createClient();
    let query = supabase
      .from("products_tb")
      .select(
        `
        productId,
        userId,
        productTitle,
        productDescription,
        price,
        locationId,
        categoryId,
        imageUrl,
        productStatus,
        createdAt,
        categories_tb (categoryName),
        pickup_locations_tb (locationName)
      `
      )
      .eq("productStatus", "Available");

    const safeQuery = sanitizeSearchQuery(rawQuery);
    if (safeQuery) {
      query = query.or(
        `productTitle.ilike.%${safeQuery}%,productDescription.ilike.%${safeQuery}%`
      );
    }

    if (categoryId && /^\d+$/.test(categoryId)) {
      query = query.eq("categoryId", Number(categoryId));
    }

    if (locationId && /^\d+$/.test(locationId)) {
      query = query.eq("locationId", Number(locationId));
    }

    if (sort === "price_asc") {
      query = query.order("price", { ascending: true });
    } else if (sort === "price_desc") {
      query = query.order("price", { ascending: false });
    } else {
      query = query.order("createdAt", { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      console.error("Database Error:", error);
      return NextResponse.json(
        { error: `ดึงข้อมูลสินค้าไม่สำเร็จ: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ products: data }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดของเซิร์ฟเวอร์" },
      { status: 500 }
    );
  }
}

// [POST] สร้างประกาศสินค้าใหม่
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // ตรวจสอบตัวตนผู้ใช้จาก Session (ไม่เชื่อ userId จาก Client body)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "กรุณาเข้าสู่ระบบก่อนลงขายสินค้า" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      productTitle,
      productDescription,
      price,
      categoryId,
      locationId,
      imageUrl,
    } = body;

    const parsedPrice = Number(price);
    const parsedCategoryId = Number(categoryId);
    const parsedLocationId = Number(locationId);

    // ตรวจสอบข้อมูลที่จำเป็น (รองรับราคา 0 บาท สำหรับการส่งต่อฟรี)
    if (
      !productTitle ||
      price === undefined ||
      price === null ||
      price === "" ||
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isInteger(parsedCategoryId) ||
      !Number.isInteger(parsedLocationId)
    ) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลสินค้าให้ครบถ้วนและถูกต้อง" },
        { status: 400 }
      );
    }

    // ซิงค์ข้อมูลผู้ใช้ลง users_tb เพื่อป้องกันปัญหา Foreign Key
    const userName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Unknown User";

    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      const { createClient: createSupabaseClient } = await import(
        "@supabase/supabase-js"
      );
      const adminAuthClient = createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      );

      const { error: upsertError } = await adminAuthClient
        .from("users_tb")
        .upsert(
          [
            {
              userId: user.id,
              userName,
              userEmail: user.email || "",
              userPassword: "managed_by_supabase_auth",
            },
          ],
          { onConflict: "userId" }
        );

      if (upsertError) {
        console.error("Upsert User Error:", upsertError);
      }
    }

    const { data, error } = await supabase
      .from("products_tb")
      .insert([
        {
          userId: user.id,
          productTitle: String(productTitle).trim(),
          productDescription: productDescription
            ? String(productDescription).trim()
            : "",
          price: parsedPrice,
          categoryId: parsedCategoryId,
          locationId: parsedLocationId,
          imageUrl: imageUrl || null,
          productStatus: "Available",
        },
      ])
      .select();

    if (error) {
      console.error("Insert Error:", error);
      return NextResponse.json(
        { error: `บันทึกสินค้าไม่สำเร็จ: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "ลงขายสินค้าสำเร็จ", product: data[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST products error:", err);
    return NextResponse.json(
      { error: "Invalid Request Body" },
      { status: 400 }
    );
  }
}
