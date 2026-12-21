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


// Isi Halaman Dashboard
function DashboardContent({ user, wallets, transactions, summary, setActiveTab, formatRupiah, catChartRef, monthChartRef, onOpenTrxModal, onPreviewReceipt, onDeleteTrx, 
    filterWallet, setFilterWallet, filterStart, setFilterStart, filterEnd, setFilterEnd, onResetFilter }) {
    return (
        <>
            {/* 1. Judul + filter + tombol catat */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

                <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor="f-wallet" className="sr-only">Filter Dompet</label>
                    <select id="f-wallet" value={filterWallet} onChange={(e) => setFilterWallet(e.target.value)}
                        className="bg-white border border-slate-100 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-soft">
                        <option value="">Semua Dompet</option>
                        {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>

                    <div className="flex items-center gap-2 bg-white border border-slate-100 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-soft">
                        <label htmlFor="f-start" className="text-slate-400">Dari:</label>
                        <input id="f-start" type="date" value={filterStart} max={filterEnd || undefined}
                            onChange={(e) => setFilterStart(e.target.value)} className="bg-transparent text-slate-800 focus:outline-none" />
                        <span className="text-slate-300">|</span>
                        <label htmlFor="f-end" className="text-slate-400">Sampai:</label>
                        <input id="f-end" type="date" value={filterEnd} min={filterStart || undefined}
                            onChange={(e) => setFilterEnd(e.target.value)} className="bg-transparent text-slate-800 focus:outline-none" />
                    </div>

                    <button onClick={() => onOpenTrxModal(null)} className="bg-royal hover:bg-royalHover text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition">
                        + Catat Baru
                    </button>
                </div>
            </div>

            {/* 2. Kartu sambutan (kiri) + dompet saya (kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2 bg-white rounded-3xl p-7 sm:p-8 shadow-soft flex flex-col justify-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Hi, {user.name.split(' ')[0]}!</h2>
                    <p className="text-sm text-slate-500 mb-6">Haiii... Mau catat pemasukan atau pengeluaran apa hari ini?</p>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-sm font-bold text-slate-800">Dompet Saya</h3>
                        <button onClick={() => setActiveTab('wallets')} className="text-xs font-semibold text-royal hover:underline">Lihat semua</button>
                    </div>
                    {wallets.slice(0, 3).map(w => (
                        <div key={w.id}
                            onClick={() => setFilterWallet(prev => Number(prev) === Number(w.id) ? '' : String(w.id))}
                            className={`bg-white rounded-2xl p-3.5 shadow-soft flex items-center justify-between cursor-pointer border transition ${Number(filterWallet) === Number(w.id) ? 'border-royal ring-2 ring-indigo-100' : 'border-transparent hover:border-slate-200'}`}>                            <div className="flex items-center gap-3">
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

            {/* 4. Grafik */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
                <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-soft">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Pengeluaran per Kategori</h3>
                    <div className="h-60"><canvas ref={catChartRef} aria-label="Grafik donat pengeluaran per kategori"></canvas></div>
                </div>
                <div className="lg:col-span-3 bg-white rounded-3xl p-6 shadow-soft">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Arus Kas per Bulan</h3>
                    <div className="h-60"><canvas ref={monthChartRef} aria-label="Grafik batang pemasukan dan pengeluaran per bulan"></canvas></div>
                </div>
            </div>

            {/* 5. Tabel riwayat transaksi */}
            <div className="bg-white rounded-3xl p-6 shadow-soft">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Riwayat Transaksi</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-slate-100 text-slate-500">
                                <th className="py-3 px-3">Tanggal</th>
                                <th className="py-3 px-3">Kategori</th>
                                <th className="py-3 px-3">Dompet</th>
                                <th className="py-3 px-3">Keterangan</th>
                                <th className="py-3 px-3">Struk</th>
                                <th className="py-3 px-3">Nominal</th>
                                <th className="py-3 px-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.length === 0 ? (
                                <tr><td colSpan="7" className="py-6 text-center text-slate-500">Belum ada transaksi.</td></tr>
                            ) : transactions.map(t => (
                                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50">
                                    <td className="py-3.5 px-3 font-medium">{t.transaction_date}</td>
                                    <td className="py-3.5 px-3">
                                        <span className="px-2.5 py-1 rounded-full text-white font-semibold" style={{ backgroundColor: t.category_color }}>
                                            {t.category_name}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-3">{t.wallet_name}</td>
                                    <td className="py-3.5 px-3">{t.description || '-'}</td>
                                    <td className="py-3.5 px-3">
                                        {t.receipt_image ? (
                                            <button onClick={() => onPreviewReceipt(t.receipt_image)} className="bg-amber-100 text-amber-900 font-semibold px-2.5 py-1 rounded-lg hover:bg-amber-200">Lihat Struk</button>
                                        ) : '-'}
                                    </td>
                                    <td className={`py-3.5 px-3 font-bold ${t.type === 'income' ? 'text-emerald-700' : 'text-rose-700'}`}>
                                        {t.type === 'income' ? '+' : '-'} {formatRupiah(t.amount)}
                                    </td>
                                    <td className="py-3.5 px-3 space-x-1.5">
                                        <button onClick={() => onOpenTrxModal(t)} className="bg-indigo-50 text-royal font-semibold px-2.5 py-1 rounded-lg">Edit</button>
                                        <button onClick={() => onDeleteTrx(t.id)} className="bg-rose-50 text-rose-700 font-semibold px-2.5 py-1 rounded-lg">Hapus</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>            
        </>
    );
}


// Halaman Kelola Dompet
function WalletsContent({ wallets, formatRupiah, onAdd, onEdit, onDelete }) {
    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Kelola Dompet</h1>
                <button onClick={onAdd} className="bg-royal hover:bg-royalHover text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition">
                    + Tambah Dompet
                </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {wallets.map(w => (
                    <div key={w.id} className="bg-white rounded-3xl p-6 shadow-soft flex flex-col justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold uppercase bg-indigo-50 text-royal px-3 py-1 rounded-full">{w.type}</span>
                            <h2 className="text-lg font-bold text-slate-900 mt-3">{w.name}</h2>
                            <p className="text-2xl font-bold text-royal mt-1">{formatRupiah(w.balance)}</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => onEdit && onEdit(w)} className="bg-indigo-50 text-royal text-xs font-semibold px-3 py-1.5 rounded-lg">Edit</button>
                            <button onClick={() => onDelete && onDelete(w)} className="bg-rose-50 text-rose-700 text-xs font-semibold px-3 py-1.5 rounded-lg">Hapus</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}


// Halaman Kelola Kategori
function CategoriesContent({ categories, onAdd, onEdit, onDelete }) {
    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Kelola Kategori</h1>
                <button onClick={onAdd} className="bg-royal hover:bg-royalHover text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md transition">
                    + Tambah Kategori
                </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map(c => (
                    <div key={c.id} className="bg-white rounded-3xl p-6 shadow-soft flex flex-col justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold text-white px-3 py-1 rounded-full" style={{ backgroundColor: c.color }}>
                                {c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                            </span>
                            <h2 className="text-lg font-bold text-slate-900 mt-3">{c.name}</h2>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => onEdit && onEdit(c)} className="bg-indigo-50 text-royal text-xs font-semibold px-3 py-1.5 rounded-lg">Edit</button>
                            <button onClick={() => onDelete && onDelete(c)} className="bg-rose-50 text-rose-700 text-xs font-semibold px-3 py-1.5 rounded-lg">Hapus</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
