import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import "./globals.css"; 
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

const kanit = Kanit({ 
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ReLife Market",
  description: "แพลตฟอร์มตลาดกลางสำหรับซื้อขายและส่งต่อสินค้ามือสองในสังคมมหาวิทยาลัย",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${kanit.className} bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-indigo-50/50 via-white to-white text-slate-900 min-h-screen flex flex-col antialiased selection:bg-indigo-500 selection:text-white`}>
        
        {/* เรียกใช้ Shared Component */}
        <Navbar />

        {/* พื้นที่แสดงผลเนื้อหาหลัก */}
        <main className="grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
          {children}
        </main>

        {/* เรียกใช้ Shared Component */}
        <Footer />
        
      </body>
    </html>
  );
}