/* eslint-disable @typescript-eslint/no-require-imports */
// รันด้วยคำสั่ง: node --env-file=.env.local scripts/test-report-query.js
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || !supabaseAnon) {
  console.error(
    "Missing Supabase env vars. Run with: node --env-file=.env.local scripts/test-report-query.js"
  );
  process.exit(1);
}

const adminClient = createClient(supabaseUrl, supabaseKey);
const anonClient = createClient(supabaseUrl, supabaseAnon);

async function testQuery() {
  console.log("Testing with Admin Client (Bypass RLS)...");
  const { data: adminData, error: adminError } = await adminClient
    .from("reports_tb")
    .select(`
        id,
        reason,
        created_at,
        product_id,
        products_tb ( productTitle, userId ),
        users_tb!reports_tb_reporter_id_fkey ( userName )
    `)
    .order("created_at", { ascending: false });

  if (adminError) {
    console.error("Admin Query Error:", adminError);
  } else {
    console.log("Admin Query Data:", JSON.stringify(adminData, null, 2));
  }

  console.log("\nTesting with Anon Client (Subject to RLS)...");
  const { data: anonData, error: anonError } = await anonClient
    .from("reports_tb")
    .select(`
        id,
        reason,
        created_at,
        product_id,
        products_tb ( productTitle, userId ),
        users_tb!reports_tb_reporter_id_fkey ( userName )
    `)
    .order("created_at", { ascending: false });

  if (anonError) {
    console.error("Anon Query Error:", anonError);
  } else {
    console.log("Anon Query Data:", JSON.stringify(anonData, null, 2));
  }
}

testQuery();
