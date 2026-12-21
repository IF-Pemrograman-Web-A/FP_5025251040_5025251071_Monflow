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

//fungsi IndexedDB
const DB_NAME = 'monflow_db';
const STORE_NAME = 'pending_transactions';

function openOfflineDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'tempId', autoIncrement: true });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function saveOfflineTransaction(payload) {
    const db = await openOfflineDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).add(payload);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

async function getOfflineTransactions() {
    const db = await openOfflineDB();
    return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve(req.result || []);
    });
}

async function clearOfflineTransaction(tempId) {
    const db = await openOfflineDB();
    return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(tempId);
        tx.oncomplete = () => resolve();
    });
}

function App() {
    const [isRegister, setIsRegister] = useState(false);
    const [toast, setToast] = useState(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [pendingOfflineCount, setPendingOfflineCount] = useState(0);
    const [user, setUser] = useState(null);
    const [loadingAuth, setLoadingAuth] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');

    const [wallets, setWallets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [rawTransactions, setRawTransactions] = useState([]);

    const [filterWallet, setFilterWallet] = useState('');
    const [filterStart, setFilterStart] = useState('');
    const [filterEnd, setFilterEnd] = useState('');

    // Menggabungkan nama dan warna kategori/dompet ke tiap transaksi (seperti JOIN di database)
    const transactions = useMemo(() => rawTransactions.map(t => {
        const c = categories.find(x => x.id === t.category_id);
        const w = wallets.find(x => x.id === t.wallet_id);
        return { ...t, category_name: c?.name || '-', category_color: c?.color || '#94A3B8', wallet_name: w?.name || '-' };
    }).sort((a, b) => b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id),
    [rawTransactions, categories, wallets]);

        // Transaksi yang sudah disaring sesuai filter aktif
    const filteredTransactions = useMemo(() => transactions.filter(t => {
        if (filterWallet && Number(t.wallet_id) !== Number(filterWallet)) return false;
        if (filterStart && t.transaction_date < filterStart) return false;
        if (filterEnd && t.transaction_date > filterEnd) return false;
        return true;
    }), [transactions, filterWallet, filterStart, filterEnd]);

    // Saldo ikut menyesuaikan: bila satu dompet dipilih, hanya saldo dompet itu yang dihitung
    const summary = useMemo(() => {
        const walletsForBalance = filterWallet ? wallets.filter(w => Number(w.id) === Number(filterWallet)) : wallets;
        return buildSummary(filteredTransactions, walletsForBalance);
    }, [filteredTransactions, wallets, filterWallet]);

    const resetFilter = () => { setFilterWallet(''); setFilterStart(''); setFilterEnd(''); };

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

   // Panggil api.php (cookie session ikut terkirim otomatis)
    const api = async (query, body, method) => {
        const opts = {};
        if (body instanceof FormData) {
            opts.method = method || 'POST';
            opts.body = body;                       // browser mengatur Content-Type sendiri
        } else if (body) {
            opts.method = method || 'POST';
            opts.headers = { 'Content-Type': 'application/json' };
            opts.body = JSON.stringify(body);
        } else if (method) {
            opts.method = method;
        }
        const res = await fetch(`api.php?${query}`, opts);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Terjadi kesalahan.');
        return json;
    };

    // Ambil data milik user dari database 
    const loadData = async () => {
        const [w, c, t] = await Promise.all([
            api('resource=wallets'), api('resource=categories'), api('resource=transactions'),
        ]);
        setWallets(w.data.map(x => ({ ...x, id: Number(x.id), balance: Number(x.balance) })));
        setCategories(c.data.map(x => ({ ...x, id: Number(x.id) })));
        setRawTransactions(t.data.map(x => ({
            ...x, id: Number(x.id), wallet_id: Number(x.wallet_id),
            category_id: Number(x.category_id), amount: Number(x.amount),
        })));
    };

    const handleAuthSubmit = async (e) => {
        e.preventDefault();
        const payload = Object.fromEntries(new FormData(e.target).entries());
        try {
            const res = await api(`resource=auth&action=${isRegister ? 'register' : 'login'}`, payload);
            await loadData();
            setUser(res.user);
            showToast(isRegister ? 'Yay, akun berhasil dibuat!' : `Selamat datang, ${res.user.name}!`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleLogout = async () => {
        try {
            await api('resource=auth&action=logout');
            setUser(null);
        } catch (err) {
            showToast('Gagal keluar akun.', 'error');
        }
    };

    // Tetap login setelah halaman di-refresh
    useEffect(() => {
        api('resource=auth&action=me')
            .then(async (res) => {
                if (!res.authenticated) return;
                await loadData();
                setUser(res.user);
            })
            .catch(() => {})
            .finally(() => setLoadingAuth(false));
    }, []);
    
    //fungsi simpan dan hapus 
    const closeTrx = () => setTrxModal({ open: false, data: null });
    const closeWallet = () => setWalletModal({ open: false, data: null });
    const closeCat = () => setCatModal({ open: false, data: null });

    const updatePendingCount = async () => {
        const list = await getOfflineTransactions();
        setPendingOfflineCount(list.length);
    };

    const syncOfflineData = async () => {
        const list = await getOfflineTransactions();
        if (list.length === 0) return;
        let sent = 0;
        for (const item of list) {
            const fd = new FormData();
            fd.append('type', item.type);
            fd.append('transaction_date', item.transaction_date);
            fd.append('wallet_id', item.wallet_id);
            fd.append('category_id', item.category_id);
            fd.append('amount', item.amount);
            fd.append('description', item.description || '');
            try {
                await api('resource=transactions', fd);
                await clearOfflineTransaction(item.tempId);   // hapus dari IndexedDB hanya jika server menerima
                sent++;
            } catch (err) {
                showToast(`Sinkronisasi gagal: ${err.message}`, 'error');
                break;                                        // sisanya tetap aman di IndexedDB
            }
        }
        if (sent > 0) await loadData();
        await updatePendingCount();
        if (sent > 0) showToast(`${sent} transaksi offline berhasil disinkronkan!`);
    };

    const handleSaveTrx = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const file = fd.get('receipt_image');
        if (file && file.size > 2 * 1024 * 1024) { showToast('Ukuran foto maksimal 2MB.', 'error'); return; }
        const old = trxModal.data;

        // Offline + transaksi baru: simpan di IndexedDB dulu
        if (!navigator.onLine && !old) {
            await saveOfflineTransaction({
                type: fd.get('type'), transaction_date: fd.get('transaction_date'),
                wallet_id: fd.get('wallet_id'), category_id: fd.get('category_id'),
                amount: fd.get('amount'), description: fd.get('description')
            });
            await updatePendingCount();
            closeTrx();
            showToast('Offline: Transaksi disimpan di IndexedDB.', 'warning');
            return;
        }

        try {
            if (old) fd.append('_method', 'PUT');       // PHP hanya membaca file lewat POST, jadi edit disamarkan
            await api(`resource=transactions${old ? `&id=${old.id}` : ''}`, fd);
            await loadData();
            closeTrx();
            showToast(old ? 'Transaksi diperbarui!' : 'Transaksi dicatat!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleDeleteTrx = (id) => setConfirmDialog({
        title: 'Hapus Transaksi?', message: 'Saldo dompet akan otomatis dikembalikan.',
        onConfirm: async () => {
            try {
                await api(`resource=transactions&id=${id}`, null, 'DELETE');
                await loadData();
                showToast('Transaksi dihapus.');
            } catch (err) {
                showToast(err.message, 'error');
            }
        }
    });

    const handleSaveWallet = async (e) => {
        e.preventDefault();
        const p = Object.fromEntries(new FormData(e.target).entries());
        const data = { name: p.name, type: p.type, balance: Number(p.balance) };
        const old = walletModal.data;
        try {
            if (old) await api(`resource=wallets&id=${old.id}`, data, 'PUT');
            else await api('resource=wallets', data);
            await loadData();
            closeWallet();
            showToast('Dompet tersimpan!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleDeleteWallet = (w) => setConfirmDialog({
        title: 'Hapus Dompet?', message: 'Seluruh transaksi pada dompet ini akan terhapus.',
        onConfirm: async () => {
            try {
                await api(`resource=wallets&id=${w.id}`, null, 'DELETE');
                await loadData();
                setFilterWallet(prev => Number(prev) === Number(w.id) ? '' : prev);
                showToast('Dompet dihapus.');
            } catch (err) {
                showToast(err.message, 'error');
            }
        }
    });
    
    const handleSaveCategory = async (e) => {
        e.preventDefault();
        const p = Object.fromEntries(new FormData(e.target).entries());
        const data = { name: p.name, type: p.type, color: p.color };
        const old = catModal.data;
        try {
            if (old) await api(`resource=categories&id=${old.id}`, data, 'PUT');
            else await api('resource=categories', data);
            await loadData();
            closeCat();
            showToast('Kategori tersimpan!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleDeleteCategory = (c) => setConfirmDialog({
        title: 'Hapus Kategori?', message: 'Kategori ini akan dihapus permanen.',
        onConfirm: async () => {
            try {
                await api(`resource=categories&id=${c.id}`, null, 'DELETE');
                await loadData();
                showToast('Kategori dihapus.');
            } catch (err) {
                showToast(err.message, 'error');
            }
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

    //useeffect untuk service worker
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        }
        updatePendingCount();

        const handleOnline = async () => { setIsOnline(true); await syncOfflineData(); };
        const handleOffline = () => { setIsOnline(false); showToast('Anda offline. Transaksi baru disimpan di perangkat.', 'warning'); };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    if (loadingAuth) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-canvas text-slate-600 font-medium text-sm">
                Memuat aplikasi...
            </div>
        );
    }
    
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
            {(!isOnline || pendingOfflineCount > 0) && (
                <div role="status" className="mb-4 bg-amber-100 border border-amber-300 text-amber-900 px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-between">
                    <span>{!isOnline ? 'Offline Mode aktif. Data disimpan di IndexedDB.' : `${pendingOfflineCount} transaksi offline siap disinkronkan.`}</span>
                    {isOnline && pendingOfflineCount > 0 && (
                        <button onClick={syncOfflineData} className="bg-amber-800 text-white px-3 py-1 rounded-lg">Sinkronkan</button>
                    )}
                </div>
            )}                
                <TopHeader user={user} />
                {activeTab === 'dashboard' && (
                    <DashboardContent user={user} wallets={wallets} transactions={filteredTransactions} summary={summary}
                        setActiveTab={setActiveTab} formatRupiah={formatRupiah}
                        catChartRef={catChartRef} monthChartRef={monthChartRef}
                        filterWallet={filterWallet} setFilterWallet={setFilterWallet}
                        filterStart={filterStart} setFilterStart={setFilterStart}
                        filterEnd={filterEnd} setFilterEnd={setFilterEnd}
                        onResetFilter={resetFilter}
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
