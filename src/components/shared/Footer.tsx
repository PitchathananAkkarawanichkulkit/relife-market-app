export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-transparent py-8 mt-auto border-t border-slate-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        <div className="text-xl font-black bg-linear-to-r from-indigo-600 via-purple-600 to-blue-500 bg-clip-text text-transparent mb-4 opacity-80">
          ReLife Market
        </div>
        <p className="text-slate-500 text-sm">&copy; {currentYear} ReLife Market. All rights reserved.</p>
        <p className="mt-2 text-slate-400 text-xs font-medium">ส่งเสริมเศรษฐกิจหมุนเวียน ในมหาวิทยาลัยเอเชียอาคเนย์</p>
      </div>
    </footer>
  );
}