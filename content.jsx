// Kartu angka ringkasan
function StatCard({ label, value, bg, color }) {
    return (
        <div className="bg-white rounded-3xl p-5 shadow-soft">
            <div className={`w-10 h-10 rounded-xl ${bg} ${color} flex items-center justify-center font-bold mb-3`} aria-hidden="true">Rp</div>
            <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
            <p className="text-lg font-bold text-slate-900">{value}</p>
        </div>
    );
}

// Halaman Dashboard
function DashboardContent({ user, wallets, summary, setActiveTab, formatRupiah }) {
    return (
        <>
            {/* 1. Judul + tombol catat */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                <button className="bg-royal hover:bg-royalHover text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition">
                    + Catat Baru
                </button>
            </div>

            {/* 2. Kartu sambutan (kiri) + dompet saya (kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2 bg-white rounded-3xl p-7 sm:p-8 shadow-soft flex flex-col justify-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Hi, {user.name.split(' ')[0]}!</h2>
                    <p className="text-sm text-slate-500 mb-6">Haiii... Mau catat pemasukan atau pengeluaran apa hari ini?</p>
                    <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
                        <button onClick={() => setActiveTab('wallets')} className="flex items-center gap-2 hover:text-royal transition">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Kelola Dompet
                        </button>
                        <button onClick={() => setActiveTab('categories')} className="flex items-center gap-2 hover:text-royal transition">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Atur Kategori
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-sm font-bold text-slate-800">Dompet Saya</h3>
                        <button onClick={() => setActiveTab('wallets')} className="text-xs font-semibold text-royal hover:underline">Lihat semua</button>
                    </div>
                    {wallets.slice(0, 3).map(w => (
                        <div key={w.id} className="bg-white rounded-2xl p-3.5 shadow-soft flex items-center justify-between border border-transparent">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-royal font-bold flex items-center justify-center text-sm">
                                    {w.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-900">{w.name}</p>
                                    <p className="text-[11px] text-slate-500 uppercase">{w.type}</p>
                                </div>
                            </div>
                            <span className="text-xs font-bold text-slate-900">{formatRupiah(w.balance)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Empat kartu angka: 1 kolom di HP, 2 di tablet, 4 di laptop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-5 mb-6">
                <StatCard label="Total Saldo" value={formatRupiah(summary.cards.total_balance)} bg="bg-rose-50" color="text-rose-700" />
                <StatCard label="Total Pemasukan" value={formatRupiah(summary.cards.total_income)} bg="bg-emerald-50" color="text-emerald-700" />
                <StatCard label="Total Pengeluaran" value={formatRupiah(summary.cards.total_expense)} bg="bg-amber-50" color="text-amber-700" />
            </div>
        </>
    );
}