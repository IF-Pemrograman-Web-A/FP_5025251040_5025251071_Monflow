const { useState, useEffect, useRef, useMemo } = React;
const formatRupiah = (val) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
}).format(val || 0);

// Saldo dompet naik untuk pemasukan, turun untuk pengeluaran. sign: +1 terapkan, -1 batalkan
const applyTrx = (wallets, t, sign) => wallets.map(w =>
    Number(w.id) === Number(t.wallet_id)
        ? { ...w, balance: Number(w.balance) + sign * (t.type === 'income' ? 1 : -1) * Number(t.amount) }
        : w
);

// Menghitung kartu angka dan data grafik dari daftar transaksi
const buildSummary = (transactions, wallets) => {
    const sum = (type) => transactions.filter(t => t.type === type).reduce((s, t) => s + Number(t.amount), 0);
    const total_balance = wallets.reduce((s, w) => s + Number(w.balance), 0);

    const catMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        catMap[t.category_name] = catMap[t.category_name] || { name: t.category_name, color: t.category_color, total: 0 };
        catMap[t.category_name].total += Number(t.amount);
    });

    const monthMap = {};
    transactions.forEach(t => {
        const m = t.transaction_date.slice(0, 7);
        monthMap[m] = monthMap[m] || { month: m, income: 0, expense: 0 };
        monthMap[m][t.type] += Number(t.amount);
    });

    return {
        cards: { total_balance, total_income: sum('income'), total_expense: sum('expense'), remaining_balance: total_balance },
        by_category: Object.values(catMap).sort((a, b) => b.total - a.total),
        by_month: Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month)),
    };
};


function App() {
    const [isRegister, setIsRegister] = useState(false);
    const [toast, setToast] = useState(null);
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');

    const [wallets, setWallets] = useState([
        { id: 1, name: 'BCA', type: 'bank', balance: 4500000 },
        { id: 2, name: 'Dompet Tunai', type: 'tunai', balance: 750000 },
        { id: 3, name: 'GoPay', type: 'e-wallet', balance: 320000 },
    ]);
    const [categories, setCategories] = useState([
        { id: 1, name: 'Gaji', type: 'income', color: '#059669' },
        { id: 2, name: 'Freelance', type: 'income', color: '#0EA5E9' },
        { id: 3, name: 'Makanan', type: 'expense', color: '#F59E0B' },
        { id: 4, name: 'Transportasi', type: 'expense', color: '#3B5BDB' },
        { id: 5, name: 'Tagihan', type: 'expense', color: '#E11D48' },
        { id: 6, name: 'Belanja', type: 'expense', color: '#8B5CF6' },
        { id: 7, name: 'Sewa', type: 'expense', color: '#14B8A6' },
    ]);
    const [rawTransactions, setRawTransactions] = useState([
        { id: 1, transaction_date: '2026-12-18', category_id: 3, wallet_id: 2, description: 'Makan siang', receipt_image: null, type: 'expense', amount: 85000 },
        { id: 2, transaction_date: '2026-12-15', category_id: 1, wallet_id: 1, description: 'Gaji Desember', receipt_image: null, type: 'income', amount: 5000000 },
        { id: 3, transaction_date: '2026-12-10', category_id: 4, wallet_id: 3, description: 'Ojek online', receipt_image: null, type: 'expense', amount: 120000 },
        { id: 4, transaction_date: '2026-12-05', category_id: 5, wallet_id: 1, description: 'Listrik dan internet', receipt_image: null, type: 'expense', amount: 575000 },
        { id: 5, transaction_date: '2026-11-28', category_id: 6, wallet_id: 1, description: 'Belanja bulanan', receipt_image: null, type: 'expense', amount: 650000 },
        { id: 6, transaction_date: '2026-11-15', category_id: 2, wallet_id: 1, description: 'Proyek desain', receipt_image: null, type: 'income', amount: 3000000 },
        { id: 7, transaction_date: '2026-11-01', category_id: 7, wallet_id: 1, description: 'Sewa kos', receipt_image: null, type: 'expense', amount: 1000000 },
    ]);

    // Menggabungkan nama dan warna kategori/dompet ke tiap transaksi (seperti JOIN di database)
    const transactions = useMemo(() => rawTransactions.map(t => {
        const c = categories.find(x => x.id === t.category_id);
        const w = wallets.find(x => x.id === t.wallet_id);
        return { ...t, category_name: c?.name || '-', category_color: c?.color || '#94A3B8', wallet_name: w?.name || '-' };
    }).sort((a, b) => b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id),
    [rawTransactions, categories, wallets]);

    const summary = useMemo(() => buildSummary(transactions, wallets), [transactions, wallets]);
    
    const catChartRef = useRef(null);
    const monthChartRef = useRef(null);
    const catChartInstance = useRef(null);
    const monthChartInstance = useRef(null);    

    const [trxModal, setTrxModal] = useState({ open: false, data: null });
    const [walletModal, setWalletModal] = useState({ open: false, data: null });
    const [catModal, setCatModal] = useState({ open: false, data: null });
    const [receiptPreview, setReceiptPreview] = useState(null);
    const [confirmDialog, setConfirmDialog] = useState(null);

    const showToast = (msg, type = 'success') => {
        setToast({ msg , type });
        setTimeout(() => setToast(null), 3500);
    };

    // Sementara: belum ada backend, jadi hanya menampilkan notifikasi.
    const handleAuthSubmit = (e) => {
        e.preventDefault();
        const payload = Object.fromEntries(new FormData(e.target).entries());
        const name = payload.name || payload.email.split('@')[0]; // user palsu sementara
        setUser({ name });
        showToast(isRegister ? 'Yay, akun berhasil dibuat!' : `Selamat datang, ${name}!`);
    };

    const handleLogout = () => setUser(null);
    
    //fungsi simpan dan hapus 
    const closeTrx = () => setTrxModal({ open: false, data: null });
    const closeWallet = () => setWalletModal({ open: false, data: null });
    const closeCat = () => setCatModal({ open: false, data: null });

    const handleSaveTrx = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const file = fd.get('receipt_image');
        if (file && file.size > 2 * 1024 * 1024) { showToast('Ukuran foto maksimal 2MB.', 'error'); return; }

        const old = trxModal.data;
        const trx = {
            id: old ? old.id : Date.now(),
            type: fd.get('type'),
            transaction_date: fd.get('transaction_date'),
            wallet_id: Number(fd.get('wallet_id')),
            category_id: Number(fd.get('category_id')),
            amount: Number(fd.get('amount')),
            description: fd.get('description'),
            receipt_image: file && file.size > 0 ? URL.createObjectURL(file) : (old ? old.receipt_image : null),
        };
        setWallets(prev => applyTrx(old ? applyTrx(prev, old, -1) : prev, trx, +1));
        setRawTransactions(prev => old ? prev.map(t => t.id === old.id ? trx : t) : [trx, ...prev]);
        closeTrx();
        showToast(old ? 'Transaksi diperbarui!' : 'Transaksi dicatat!');
    };

    const handleDeleteTrx = (id) => setConfirmDialog({
        title: 'Hapus Transaksi?', message: 'Saldo dompet akan otomatis dikembalikan.',
        onConfirm: () => {
            const t = rawTransactions.find(x => x.id === id);
            setWallets(prev => applyTrx(prev, t, -1));
            setRawTransactions(prev => prev.filter(x => x.id !== id));
            showToast('Transaksi dihapus.');
        }
    });

    const handleSaveWallet = (e) => {
        e.preventDefault();
        const p = Object.fromEntries(new FormData(e.target).entries());
        const data = { name: p.name, type: p.type, balance: Number(p.balance) };
        const old = walletModal.data;
        setWallets(prev => old ? prev.map(w => w.id === old.id ? { ...w, ...data } : w) : [...prev, { id: Date.now(), ...data }]);
        closeWallet();
        showToast('Dompet tersimpan!');
    };

    const handleDeleteWallet = (w) => setConfirmDialog({
        title: 'Hapus Dompet?', message: 'Seluruh transaksi pada dompet ini akan terhapus.',
        onConfirm: () => {
            setWallets(prev => prev.filter(x => x.id !== w.id));
            setRawTransactions(prev => prev.filter(t => t.wallet_id !== w.id));
            showToast('Dompet dihapus.');
        }
    });

    const handleSaveCategory = (e) => {
        e.preventDefault();
        const p = Object.fromEntries(new FormData(e.target).entries());
        const data = { name: p.name, type: p.type, color: p.color };
        const old = catModal.data;
        setCategories(prev => old ? prev.map(c => c.id === old.id ? { ...c, ...data } : c) : [...prev, { id: Date.now(), ...data }]);
        closeCat();
        showToast('Kategori tersimpan!');
    };

    const handleDeleteCategory = (c) => setConfirmDialog({
        title: 'Hapus Kategori?', message: 'Kategori ini akan dihapus permanen.',
        onConfirm: () => {
            setCategories(prev => prev.filter(x => x.id !== c.id));
            setRawTransactions(prev => prev.filter(t => t.category_id !== c.id));
            showToast('Kategori dihapus.');
        }
    });

    //useeffect untuk grafik pada halaman dashboard
    useEffect(() => {
        if (!user || activeTab !== 'dashboard') return;
        if (catChartInstance.current) catChartInstance.current.destroy();
        if (monthChartInstance.current) monthChartInstance.current.destroy();

        if (catChartRef.current) {
            catChartInstance.current = new Chart(catChartRef.current, {
                type: 'doughnut',
                data: {
                    labels: summary.by_category.map(i => i.name),
                    datasets: [{ data: summary.by_category.map(i => i.total), backgroundColor: summary.by_category.map(i => i.color), borderWidth: 0 }]
                },
                options: { responsive: true, maintainAspectRatio: false, cutout: '68%' }
            });
        }
        if (monthChartRef.current) {
            monthChartInstance.current = new Chart(monthChartRef.current, {
                type: 'bar',
                data: {
                    labels: summary.by_month.map(m => m.month),
                    datasets: [
                        { label: 'Pemasukan', data: summary.by_month.map(m => m.income), backgroundColor: '#059669', borderRadius: 8 },
                        { label: 'Pengeluaran', data: summary.by_month.map(m => m.expense), backgroundColor: '#E11D48', borderRadius: 8 }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    }, [summary, activeTab, user]);

    //useeffect untuk tombol esc
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setTrxModal({ open: false, data: null });
                setWalletModal({ open: false, data: null });
                setCatModal({ open: false, data: null });
                setReceiptPreview(null);
                setConfirmDialog(null);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    //halaman login 
    if (!user) {   
        return (
            <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-canvas p-4">
                {toast && (
                    <div role="alert" className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold text-white ${toast.type === 'error' ? 'bg-rose-800' : 'bg-slate-900'}`}>
                        {toast.msg}
                    </div>
                )}

                <div className="bg-white rounded-3xl shadow-soft p-8 sm:p-10 w-full max-w-md">
                    <span className="inline-block bg-indigo-50 text-royal font-bold text-xs px-3.5 py-1.5 rounded-full mb-4">
                        Monflow • Financial Tracker
                    </span>
                    <h1 className="text-2xl font-bold text-slate-900 mb-1">
                        {isRegister ? 'Buat Akun Baru' : 'Masuk ke Akun Anda'}
                    </h1>
                    <p className="text-sm text-slate-600 mb-6">One account, multiple wallets!</p>

                    <form onSubmit={handleAuthSubmit} className="space-y-4">
                        {isRegister && (
                            <div>
                                <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1.5">Username</label>
                                <input id="reg-name" name="name" type="text" required placeholder="George"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                            </div>
                        )}
                        <div>
                            <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                            <input id="auth-email" name="email" type="email" required placeholder="me@monflow.com"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                        </div>
                        <div>
                            <label htmlFor="auth-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                            <input id="auth-pass" name="password" type="password" required placeholder="........"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                        </div>
                        <button type="submit" className="w-full bg-royal hover:bg-royalHover text-white font-semibold py-2.5 rounded-xl text-sm shadow-md">
                            {isRegister ? 'Daftar Sekarang' : 'Masuk'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-slate-600 mt-5">
                        {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
                        <button type="button" onClick={() => setIsRegister(!isRegister)} className="text-royal font-semibold underline">
                            {isRegister ? 'Masuk di sini' : 'Daftar'}
                        </button>
                    </p>
                </div>
            </main>
        );
    }

    //tampilan setelah login (halaman dashboard)
    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            {toast && (
                <div role="alert" className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold text-white ${toast.type === 'error' ? 'bg-rose-800' : 'bg-slate-900'}`}>
                    {toast.msg}
                </div>
            )}            
            <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
            <main className="flex-1 p-5 md:pt-4 md:px-8 md:pb-8 max-w-7xl mx-auto w-full">
                <TopHeader user={user} />
                {activeTab === 'dashboard' && (
                    <DashboardContent user={user} wallets={wallets} transactions={transactions} summary={summary}
                        setActiveTab={setActiveTab} formatRupiah={formatRupiah}
                        catChartRef={catChartRef} monthChartRef={monthChartRef}
                        onOpenTrxModal={(data) => setTrxModal({ open: true, data })}
                        onPreviewReceipt={(img) => setReceiptPreview(img)}
                        onDeleteTrx={handleDeleteTrx} />
                )}
                {activeTab === 'wallets' && (
                    <WalletsContent wallets={wallets} formatRupiah={formatRupiah}
                        onAdd={() => setWalletModal({ open: true, data: null })}
                        onEdit={(w) => setWalletModal({ open: true, data: w })}
                        onDelete={handleDeleteWallet} />
                )}
                {activeTab === 'categories' && (
                    <CategoriesContent categories={categories}
                        onAdd={() => setCatModal({ open: true, data: null })}
                        onEdit={(c) => setCatModal({ open: true, data: c })}
                        onDelete={handleDeleteCategory} />
                )}
            </main>

            {trxModal.open && <TrxModal modal={trxModal} wallets={wallets} categories={categories} onClose={closeTrx} onSave={handleSaveTrx} />}
            {walletModal.open && <WalletModal modal={walletModal} onClose={closeWallet} onSave={handleSaveWallet} />}
            {catModal.open && <CategoryModal modal={catModal} onClose={closeCat} onSave={handleSaveCategory} />}
            {receiptPreview && <ReceiptModal image={receiptPreview} onClose={() => setReceiptPreview(null)} />}
            {confirmDialog && <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />}
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);