const modalBackdrop = "fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50";
const inputCls = "w-full border border-slate-300 rounded-xl p-2.5";
const labelCls = "block font-semibold text-slate-700 mb-1";

function TrxModal({ modal, wallets, categories, onClose, onSave }) {
    const d = modal.data;
    return (
        <div role="dialog" aria-modal="true" onClick={onClose} className={modalBackdrop}>
            <div onClick={e => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl">
                <h2 className="text-base font-bold text-slate-900 mb-4">{d ? 'Edit Transaksi' : 'Catat Transaksi Baru'}</h2>
                <form onSubmit={onSave} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelCls}>Jenis</label>
                            <select name="type" defaultValue={d?.type || 'expense'} className={inputCls}>
                                <option value="expense">Pengeluaran (-)</option>
                                <option value="income">Pemasukan (+)</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelCls}>Tanggal</label>
                            <input name="transaction_date" type="date" required
                                defaultValue={d?.transaction_date || new Date().toISOString().split('T')[0]} className={inputCls} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelCls}>Dompet</label>
                            <select name="wallet_id" defaultValue={d?.wallet_id || wallets[0]?.id} className={inputCls}>
                                {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className={labelCls}>Kategori</label>
                            <select name="category_id" defaultValue={d?.category_id || categories[0]?.id} className={inputCls}>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className={labelCls}>Nominal (Rp)</label>
                        <input name="amount" type="number" min="1" required defaultValue={d?.amount || ''} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Keterangan</label>
                        <input name="description" type="text" defaultValue={d?.description || ''} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Foto Struk (Maks 2MB)</label>
                        <input name="receipt_image" type="file" accept="image/jpeg,image/png,image/webp" className="w-full border border-slate-300 rounded-xl p-2" />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded-xl">Batal</button>
                        <button type="submit" className="bg-royal text-white font-semibold px-4 py-2 rounded-xl">Simpan</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function WalletModal({ modal, onClose, onSave }) {
    const d = modal.data;
    return (
        <div role="dialog" aria-modal="true" onClick={onClose} className={modalBackdrop}>
            <div onClick={e => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl">
                <h2 className="text-base font-bold text-slate-900 mb-4">{d ? 'Edit Dompet' : 'Tambah Dompet'}</h2>
                <form onSubmit={onSave} className="space-y-3 text-xs">
                    <div>
                        <label className={labelCls}>Nama Dompet</label>
                        <input name="name" required defaultValue={d?.name || ''} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Tipe</label>
                        <select name="type" defaultValue={d?.type || 'tunai'} className={inputCls}>
                            <option value="tunai">Tunai</option>
                            <option value="bank">Bank</option>
                            <option value="e-wallet">E-Wallet</option>
                        </select>
                    </div>
                    <div>
                        <label className={labelCls}>Saldo (Rp)</label>
                        <input name="balance" type="number" required defaultValue={d?.balance ?? 0} className={inputCls} />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded-xl">Batal</button>
                        <button type="submit" className="bg-royal text-white font-semibold px-4 py-2 rounded-xl">Simpan</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function CategoryModal({ modal, onClose, onSave }) {
    const d = modal.data;
    return (
        <div role="dialog" aria-modal="true" onClick={onClose} className={modalBackdrop}>
            <div onClick={e => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl">
                <h2 className="text-base font-bold text-slate-900 mb-4">{d ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
                <form onSubmit={onSave} className="space-y-3 text-xs">
                    <div>
                        <label className={labelCls}>Nama Kategori</label>
                        <input name="name" required defaultValue={d?.name || ''} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelCls}>Jenis</label>
                            <select name="type" defaultValue={d?.type || 'expense'} className={inputCls}>
                                <option value="expense">Pengeluaran</option>
                                <option value="income">Pemasukan</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelCls}>Warna Badge</label>
                            <input name="color" type="color" defaultValue={d?.color || '#3B5BDB'} className="w-full h-10 border border-slate-300 rounded-xl p-1" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded-xl">Batal</button>
                        <button type="submit" className="bg-royal text-white font-semibold px-4 py-2 rounded-xl">Simpan</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function ReceiptModal({ image, onClose }) {
    return (
        <div role="dialog" aria-modal="true" onClick={onClose} className={modalBackdrop}>
            <div onClick={e => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl">
                <h2 className="text-base font-bold text-slate-900 mb-4">Bukti Struk Transaksi</h2>
                <img src={image} alt="Foto bukti struk transaksi" className="max-h-96 mx-auto rounded-xl" />
                <div className="flex justify-end mt-4">
                    <button onClick={onClose} className="bg-royal text-white text-xs font-semibold px-4 py-2 rounded-xl">Tutup</button>
                </div>
            </div>
        </div>
    );
}

function ConfirmDialog({ dialog, onClose }) {
    return (
        <div role="dialog" aria-modal="true" onClick={onClose} className={modalBackdrop}>
            <div onClick={e => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl">
                <h2 className="text-base font-bold text-slate-900 mb-2">{dialog.title}</h2>
                <p className="text-xs text-slate-600 mb-5">{dialog.message}</p>
                <div className="flex justify-end gap-2 text-xs">
                    <button onClick={onClose} className="bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded-xl">Batal</button>
                    <button onClick={() => { dialog.onConfirm(); onClose(); }} className="bg-rose-700 text-white font-semibold px-4 py-2 rounded-xl">Ya, Hapus</button>
                </div>
            </div>
        </div>
    );
}