import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "ReLife Market",
  description:
    "แพลตฟอร์มตลาดกลางสำหรับซื้อขายและส่งต่อสินค้ามือสองในสังคมมหาวิทยาลัย",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        className={`${kanit.className} text-[#0f172a] min-h-screen flex flex-col antialiased selection:bg-[#FFB800] selection:text-[#0f172a]`}
      >
        <Navbar />

        <main className="grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-6 sm:py-8">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
