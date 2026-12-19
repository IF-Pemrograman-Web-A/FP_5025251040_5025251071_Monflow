const { useState } = React;
const formatRupiah = (val) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
}).format(val || 0);

function App() {
    const [isRegister, setIsRegister] = useState(false);
    const [toast, setToast] = useState(null);
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');

    const [wallets] = useState([
        { id: 1, name: 'BCA', type: 'bank', balance: 4500000 },
        { id: 2, name: 'Dompet Tunai', type: 'cash', balance: 750000 },
        { id: 3, name: 'GoPay', type: 'e-wallet', balance: 320000 },
    ]);
    const [summary] = useState({
        cards: { total_balance: 5570000, total_income: 8000000, total_expense: 2430000, remaining_balance: 5570000 },
    });

    const showToast = (msg) => {
        setToast({ msg });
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

    //halaman login 
    if (!user) {   
        return (
            <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-canvas p-4">
                {toast && (
                    <div role="alert" className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold bg-rose-800 text-white">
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

    //tampilan setelah login
    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            {toast && (
                <div role="alert" className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold bg-slate-900 text-white">
                    {toast.msg}
                </div>
            )}
            <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
            <main className="flex-1 p-5 md:pt-4 md:px-8 md:pb-8 max-w-7xl mx-auto w-full">
                <TopHeader user={user} />
                {activeTab === 'dashboard' && (
                        <DashboardContent user={user} wallets={wallets} summary={summary}
                            setActiveTab={setActiveTab} formatRupiah={formatRupiah} />
                )}
                {activeTab === 'wallets' && <h1 className="text-2xl font-bold text-slate-900">Kelola Dompet</h1>}
                {activeTab === 'categories' && <h1 className="text-2xl font-bold text-slate-900">Kelola Kategori</h1>}
            </main>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);