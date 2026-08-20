import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Video, Users } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100 space-y-6">
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-lg shadow-blue-500/30">
          <Clock className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">H? Th?ng Qu?n Tr? ICY</h1>
          <p className="text-sm text-slate-500 mt-2">
            Ch?m công linh ho?t, duy?t KPI Video & Booking KOL
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-left py-2">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-blue-600 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-800">Ch?m công 3 nút</p>
              <p className="text-[11px] text-slate-500">NV Offline</p>
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2.5">
            <Video className="w-4 h-4 text-purple-600 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-800">Duy?t pHash</p>
              <p className="text-[11px] text-slate-500">KPI Video</p>
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2.5">
            <Users className="w-4 h-4 text-emerald-600 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-800">Booking KOL</p>
              <p className="text-[11px] text-slate-500">Ch?ng tranh ch?p</p>
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-slate-800">Phân quy?n</p>
              <p className="text-[11px] text-slate-500">Admin & Staff</p>
            </div>
          </div>
        </div>

        <Link
          href="/login"
          className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition shadow-md shadow-blue-500/20"
        >
          <span>Ðang nh?p h? th?ng</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </main>
  );
}
