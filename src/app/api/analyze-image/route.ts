import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeProductImage } from "@/lib/ai";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. ตรวจสอบการเข้าสู่ระบบก่อนใช้งานอัปโหลดและ AI
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "กรุณาเข้าสู่ระบบก่อนอัปโหลดและวิเคราะห์รูปภาพ" },
        { status: 401 }
      );
    }

    // 2. รับข้อมูลจาก FormData ที่ Client ส่งมา
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "ไม่พบไฟล์รูปภาพ" }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์รูปภาพประเภท JPG, PNG และ WEBP เท่านั้น" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "ไฟล์รูปภาพมีขนาดใหญ่เกินไป (สูงสุด 4MB)" },
        { status: 400 }
      );
    }

    // 3. แปลงไฟล์เป็น Buffer และสร้างชื่อไฟล์ที่ไม่ซ้ำกัน
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const extFromName = file.name.split(".").pop()?.toLowerCase();
    const extMap: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const fileExt =
      extFromName && ["jpg", "jpeg", "png", "webp"].includes(extFromName)
        ? extFromName
        : extMap[file.type] || "jpg";
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    // 4. อัปโหลดรูปภาพไปยัง Supabase Storage (Bucket: product_images) พร้อมดึงรายชื่อหมวดหมู่จริงจาก DB
    const [{ error: uploadError }, { data: categoriesData }] = await Promise.all([
      supabase.storage.from("product_images").upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      }),
      supabase
        .from("categories_tb")
        .select("categoryName")
        .order("categoryId", { ascending: true }),
    ]);

    if (uploadError) {
      console.error("Supabase Upload Error:", uploadError);
      return NextResponse.json(
        { error: "ไม่สามารถอัปโหลดรูปภาพได้" },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("product_images")
      .getPublicUrl(filePath);
    const imageUrl = publicUrlData.publicUrl;

    // 5. ส่งภาพไปยัง Gemini AI ผ่าน src/lib/ai.ts เพื่อวิเคราะห์
    const base64Image = buffer.toString("base64");
    const availableCategories = (categoriesData || [])
      .map((c) => c.categoryName)
      .filter((name): name is string => Boolean(name));

    try {
      const { parsedData, rawText } = await analyzeProductImage(
        base64Image,
        file.type,
        availableCategories
      );

      if (!parsedData) {
        console.error("AI JSON Parse Error:", rawText);
        return NextResponse.json(
          {
            imageUrl,
            warning:
              "AI ไม่สามารถจัดรูปแบบข้อมูลได้ กรุณากรอกรายละเอียดด้วยตนเอง",
            aiRawText: rawText,
          },
          { status: 200 }
        );
      }

      return NextResponse.json(
        {
          imageUrl,
          aiData: {
            title: parsedData.title,
            description: parsedData.description,
            category: parsedData.suggestedCategory,
          },
        },
        { status: 200 }
      );
    } catch (aiError) {
      // Fallback: รูปอัปโหลดสำเร็จแล้ว แต่ AI วิเคราะห์ไม่สำเร็จ ให้ผู้ใช้กรอกข้อมูลเองต่อได้
      console.error("Gemini AI Error:", aiError);
      const aiMsg =
        aiError instanceof Error ? aiError.message : "AI ไม่พร้อมใช้งานชั่วคราว";
      return NextResponse.json(
        {
          imageUrl,
          warning: `อัปโหลดรูปภาพสำเร็จ แต่ไม่สามารถวิเคราะห์ด้วย AI ได้ (${aiMsg}) กรุณากรอกรายละเอียดด้วยตนเอง`,
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("Analyze Image API Error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "เกิดข้อผิดพลาดภายในระบบ";
    return NextResponse.json(
      { error: `API Error: ${errorMessage}` },
      { status: 500 }
    );
  }
}
