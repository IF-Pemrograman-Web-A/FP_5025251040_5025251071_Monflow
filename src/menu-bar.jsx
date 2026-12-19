function SidebarNav({ activeTab, setActiveTab, onLogout }) {
    const tabClass = (tab) =>
        `p-3 rounded-2xl transition ${activeTab === tab ? 'bg-indigo-50 text-royal' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`;

    return (
        <aside aria-label="Navigasi Utama" className="bg-white border-b md:border-b-0 md:border-r border-slate-100 md:w-20 flex md:flex-col items-center justify-between px-4 py-3 md:py-6 sticky top-0 z-30">
            <div className="flex items-center gap-2" title="Monflow • Financial Tracker">
                <img src="icons/icon-monflow.png" alt="Icon Monflow" className="w-8 h-8 rounded-xl object-cover" />
            </div>

            <nav className="flex md:flex-col gap-3">
                <button onClick={() => setActiveTab('dashboard')} aria-label="Dashboard" title="Dashboard" className={tabClass('dashboard')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>
                </button>
                <button onClick={() => setActiveTab('wallets')} aria-label="Kelola Dompet" title="Kelola Dompet" className={tabClass('wallets')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
                </button>
                <button onClick={() => setActiveTab('categories')} aria-label="Kelola Kategori" title="Kelola Kategori" className={tabClass('categories')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>
                </button>
            </nav>

            <button onClick={onLogout} aria-label="Keluar Akun" title="Keluar Akun" className="p-3 rounded-2xl text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
        </aside>
    );
}

function TopHeader({ user}) {
    return (
        <header className="flex flex-wrap items-center justify-end gap-4 mb-3">

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3.5 py-2 rounded-2xl shadow-soft">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3B5BDB" strokeWidth="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <span>{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>

            <div className="flex items-center gap-2.5 bg-white px-3.5 py-1.5 rounded-2xl shadow-soft ml-auto sm:ml-0">
                <div className="w-8 h-8 rounded-full bg-royal text-white font-bold text-xs flex items-center justify-center" aria-hidden="true">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-xs leading-tight">
                    <p className="font-bold text-slate-900">{user.name}</p>
                    <p className="text-[11px] text-slate-500">Personal</p>
                </div>
            </div>
        </header>
    );
}