/* eslint-disable @typescript-eslint/no-require-imports */
// รันด้วยคำสั่ง: node --env-file=.env.local scripts/seed-reports.js
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Run with: node --env-file=.env.local scripts/seed-reports.js"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedReports() {
  console.log("Seeding reports...");

  // 1. Get one product
  const { data: products, error: productError } = await supabase
    .from("products_tb")
    .select("productId")
    .limit(1);

  if (productError || !products || products.length === 0) {
    console.error("Error fetching product or no products found:", productError);
    return;
  }
  const productId = products[0].productId;
  console.log(`Found Product ID: ${productId}`);

  // 2. Get one user (to act as the reporter)
  const { data: users, error: userError } = await supabase
    .from("users_tb")
    .select("userId")
    .limit(1);

  if (userError || !users || users.length === 0) {
    console.error("Error fetching user or no users found:", userError);
    return;
  }
  const reporterId = users[0].userId;
  console.log(`Found Reporter User ID: ${reporterId}`);

  // 3. Insert mock report
  const { data: report, error: reportError } = await supabase
    .from("reports_tb")
    .insert([
      {
        product_id: productId,
        reporter_id: reporterId,
        reason: "ภาพสินค้าไม่เหมาะสม (Mock Data)",
      },
    ])
    .select();

  if (reportError) {
    console.error("Failed to insert report:", reportError);
    return;
  }

  console.log("Success! Mock report inserted:", report);
}

seedReports();
