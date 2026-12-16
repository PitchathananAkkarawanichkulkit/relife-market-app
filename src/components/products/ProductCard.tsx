import Link from "next/link";
import Image from "next/image";

export interface Product {
  id: string;
  title: string;
  price: number;
  category: string;
  location: string;
  image: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/products/${product.id}`} className="block h-full">
      <article className="glass-card rounded-4xl overflow-hidden hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-14px_rgba(124,58,237,0.28)] transition-all duration-300 group cursor-pointer h-full flex flex-col p-3">
        {/* รูปภาพสินค้าในกรอบกระจกโค้งมน */}
        <div className="relative h-52 w-full overflow-hidden rounded-3xl bg-white/60 border border-white/70">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-linear-to-t from-slate-900/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

          {/* ป้ายหมวดหมู่ลอยบนรูป */}
          <span
            className="absolute top-3 left-3 glass-pill px-3 py-1 rounded-full text-[11px] font-semibold text-slate-800 max-w-[85%] truncate"
            title={product.category}
          >
            🏷️ {product.category}
          </span>
        </div>

        {/* ข้อมูลสินค้า */}
        <div className="px-3 pt-4 pb-2 flex flex-col grow">
          <h3
            className="font-bold text-slate-900 line-clamp-2 mb-2 group-hover:text-violet-700 transition-colors text-base sm:text-lg leading-snug"
            title={product.title}
          >
            {product.title}
          </h3>

          <div className="mt-auto pt-3 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-extrabold bg-linear-to-r from-violet-700 via-indigo-600 to-teal-600 bg-clip-text text-transparent">
                {product.price === 0
                  ? "ส่งต่อฟรี"
                  : `฿${product.price.toLocaleString("th-TH")}`}
              </p>
              <span className="w-8 h-8 rounded-full glass-btn-soft flex items-center justify-center text-violet-600 text-sm font-bold group-hover:scale-110 transition-transform">
                →
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 glass-pill px-3 py-1.5 rounded-full w-fit max-w-full">
              <span>📍</span>
              <span className="truncate" title={product.location}>
                {product.location}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
