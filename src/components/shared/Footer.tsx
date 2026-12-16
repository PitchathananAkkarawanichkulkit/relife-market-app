export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="px-4 sm:px-6 lg:px-8 pb-6 pt-10 mt-auto">
      <div className="max-w-7xl mx-auto glass-panel rounded-3xl px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <div className="text-lg font-bold bg-linear-to-r from-violet-700 via-indigo-600 to-teal-600 bg-clip-text text-transparent">
            ReLife Market
          </div>
          <p className="mt-1 text-slate-500 text-xs font-medium">
            ส่งเสริมเศรษฐกิจหมุนเวียน ในมหาวิทยาลัยเอเชียอาคเนย์
          </p>
        </div>
        <p className="text-slate-500 text-xs sm:text-sm">
          &copy; {currentYear} ReLife Market. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
