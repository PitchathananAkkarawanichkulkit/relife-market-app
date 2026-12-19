export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="px-4 sm:px-6 lg:px-8 pb-6 pt-8 mt-auto">
      <div className="max-w-6xl mx-auto brutal-card rounded-3xl px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <p className="text-sm font-extrabold text-brand-gradient">
            ReLife Market
          </p>
          <p className="text-xs text-[#64748b] mt-0.5">
            ส่งเสริมเศรษฐกิจหมุนเวียน ในมหาวิทยาลัยเอเชียอาคเนย์
          </p>
        </div>
        <p className="text-xs text-[#64748b]">
          &copy; {currentYear} ReLife Market. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
