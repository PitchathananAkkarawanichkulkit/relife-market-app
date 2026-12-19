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
    <Link href={`/products/${product.id}`} className="block h-full group">
      <article className="brutal-card brutal-card-hover rounded-3xl overflow-hidden h-full flex flex-col p-3.5">
        {/* รูปภาพสินค้า + ป้ายหมวดหมู่ขอบดำ */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#f1f5f9] border border-[#e2e8f0]">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <span
            className="absolute top-2.5 left-2.5 brutal-pill text-[#0057E7] text-[11px] font-extrabold px-3 py-1 rounded-full max-w-[88%] truncate inline-flex items-center gap-1"
            title={product.category}
          >
            <span className="w-2 h-2 rounded-full bg-[#FFB800] border border-[#0f172a] shrink-0"></span>
            <span className="truncate">{product.category}</span>
          </span>
        </div>

        {/* ข้อมูลสินค้า */}
        <div className="px-1 pt-4 pb-1 flex flex-col grow">
          <h3
            className="font-extrabold text-[#0f172a] line-clamp-2 group-hover:text-[#0057E7] transition-colors text-base leading-snug mb-3"
            title={product.title}
          >
            {product.title}
          </h3>

          {/* ราคา + ปุ่มลูกศรวงกลม */}
          <div className="mt-auto flex items-center justify-between gap-2 mb-3">
            <p className="text-xl font-extrabold text-brand-gradient tracking-tight">
              {product.price === 0
                ? "ส่งต่อฟรี"
                : `฿${product.price.toLocaleString("th-TH")}`}
            </p>
            <span className="w-8 h-8 rounded-full brutal-btn-sm brutal-btn-white flex items-center justify-center text-[#0f172a] group-hover:bg-[#FFB800] transition-colors shrink-0 font-bold">
              &rarr;
            </span>
          </div>

          {/* ป้ายจุดนัดรับขอบดำ */}
          <div>
            <span
              className="brutal-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold text-[#0057E7] max-w-full"
              title={product.location}
            >
              <svg
                className="w-3 h-3 text-[#ec4899] shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="truncate">{product.location}</span>
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
