import Link from "next/link";
import Image from "next/image";

// อ้างอิงโครงสร้างข้อมูลจากตาราง products_tb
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
    <Link href={`/products/${product.id}`}>
      <div className="bg-white/80 backdrop-blur-md rounded-3xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(99,102,241,0.2)] hover:-translate-y-2 transition-all duration-500 group cursor-pointer h-full flex flex-col border border-slate-100 relative">
        {/* รูปภาพสินค้า */}
        <div className="relative h-56 w-full overflow-hidden bg-slate-50">
          <Image 
            src={product.image} 
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" 
            className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out" 
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        </div>
        
        {/* ข้อมูลสินค้า */}
        <div className="p-6 flex flex-col grow bg-white">
          <h3 className="font-bold text-slate-800 line-clamp-2 mb-3 group-hover:text-indigo-600 transition-colors text-lg" title={product.title}>
            {product.title}
          </h3>
          <p className="text-2xl font-black text-transparent bg-clip-text bg-linear-to-r from-indigo-600 to-purple-600 mb-5 mt-auto">
            ฿{product.price.toLocaleString()}
          </p>
          
          <div className="flex flex-col gap-2.5 text-xs font-medium">
            <span className="flex items-center gap-2 truncate text-indigo-700 bg-indigo-50/80 px-3 py-1.5 rounded-lg w-fit" title={product.category}>
              <span className="text-sm">🏷️</span> {product.category}
            </span>
            <span className="flex items-center gap-2 truncate text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg w-fit" title={product.location}>
              <span className="text-sm">📍</span> {product.location}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}