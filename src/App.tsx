import React, { useState, useEffect, useMemo } from 'react';
import { LedgerEntry } from './types';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  ChevronRight, 
  Coins, 
  User, 
  Wallet, 
  TrendingUp, 
  AlertTriangle,
  X,
  History,
  Info,
  CalendarDays,
  FileText,
  Search,
  Filter,
  DollarSign,
  PieChart,
  Layers,
  ArrowUpRight,
  TrendingDown,
  RefreshCw,
  HelpCircle,
  PiggyBank
} from 'lucide-react';
import { 
  formatRupiah, 
  formatNumberWithDots, 
  parseDotsToNumber, 
  formatIndonesianDate, 
  formatIndonesianShortDate 
} from './utils/format';

export interface MediaChip {
  name: string;
  bg: string;
}

export const CHIP_COLOR_PALETTES = [
  { id: 'indigo', name: 'Indigo', bg: 'bg-[#EEF2FF] text-indigo-700 border-indigo-200 hover:bg-indigo-100/50', dots: 'bg-indigo-500' },
  { id: 'emerald', name: 'Emerald / Hijau', bg: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200 hover:bg-emerald-100/50', dots: 'bg-emerald-500' },
  { id: 'orange', name: 'Orange / Jingga', bg: 'bg-[#FFF7ED] text-orange-700 border-orange-200 hover:bg-orange-100/50', dots: 'bg-orange-500' },
  { id: 'purple', name: 'Purple / Ungu', bg: 'bg-[#FAF5FF] text-purple-700 border-purple-200 hover:bg-purple-100/50', dots: 'bg-purple-500' },
  { id: 'blue', name: 'Blue / Biru', bg: 'bg-[#EFF6FF] text-blue-700 border-blue-200 hover:bg-blue-100/50', dots: 'bg-blue-500' },
  { id: 'sky', name: 'Sky / Biru Muda', bg: 'bg-[#F0F9FF] text-sky-700 border-sky-200 hover:bg-sky-100/50', dots: 'bg-sky-500' },
  { id: 'cyan', name: 'Cyan / Sian', bg: 'bg-[#ECFEFF] text-cyan-700 border-cyan-200 hover:bg-cyan-100/50', dots: 'bg-cyan-500' },
  { id: 'red', name: 'Red / Merah', bg: 'bg-[#FEF2F2] text-red-700 border-red-200 hover:bg-red-100/50', dots: 'bg-red-500' },
  { id: 'teal', name: 'Teal / Toska', bg: 'bg-[#F0FDFA] text-teal-700 border-teal-200 hover:bg-teal-100/50', dots: 'bg-teal-500' },
  { id: 'fuchsia', name: 'Fuchsia / Fanta', bg: 'bg-[#FDF4FF] text-fuchsia-700 border-fuchsia-200 hover:bg-fuchsia-100/50', dots: 'bg-fuchsia-500' },
  { id: 'amber', name: 'Amber / Emas', bg: 'bg-[#FFFBEB] text-amber-700 border-amber-200 hover:bg-amber-100/50', dots: 'bg-amber-500' },
  { id: 'pink', name: 'Pink / Merah Jambu', bg: 'bg-[#FDF2F8] text-pink-700 border-pink-200 hover:bg-pink-100/50', dots: 'bg-pink-500' },
  { id: 'slate', name: 'Slate / Abu', bg: 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:bg-slate-100/50', dots: 'bg-slate-500' }
];

const DEFAULT_MEDIA_CHIPS: MediaChip[] = [
  { name: 'SeaBank', bg: 'bg-[#FFF7ED] text-orange-700 border-orange-200 hover:bg-orange-100/50' },
  { name: 'Cash', bg: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200 hover:bg-emerald-100/50' },
  { name: 'Buku Agen', bg: 'bg-[#FAF5FF] text-purple-700 border-purple-200 hover:bg-purple-100/50' },
  { name: 'Digipost', bg: 'bg-[#EFF6FF] text-blue-700 border-blue-200 hover:bg-blue-100/50' },
  { name: 'Save Plus', bg: 'bg-[#F0F9FF] text-sky-700 border-sky-200 hover:bg-sky-100/50' },
  { name: 'DANA', bg: 'bg-[#ECFEFF] text-cyan-700 border-cyan-200 hover:bg-cyan-100/50' },
  { name: 'ShopeePay', bg: 'bg-[#FEF2F2] text-red-700 border-red-200 hover:bg-red-100/50' },
  { name: 'Gopay', bg: 'bg-[#F0FDFA] text-teal-700 border-teal-200 hover:bg-teal-100/50' },
  { name: 'OVO', bg: 'bg-[#FDF4FF] text-fuchsia-700 border-fuchsia-200 hover:bg-fuchsia-100/50' }
];

export default function App() {
  // Main state: All ledger records
  const [entries, setEntries] = useState<LedgerEntry[]>(() => {
    try {
      const saved = localStorage.getItem('buku_keuangan_v3_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(item => 
            item && 
            typeof item === 'object' && 
            typeof item.id === 'string' &&
            typeof item.date === 'string' &&
            typeof item.media === 'string' &&
            typeof item.customer === 'string' &&
            typeof item.modal === 'number' &&
            typeof item.harga === 'number'
          );
        }
      }
    } catch (e) {
      console.error('Failed to parse records or localStorage is disabled/sandboxed', e);
    }
    return [];
  });

  // Today's date standard YYYY-MM-DD
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // State to hold the actively viewed date
  const [activeDate, setActiveDate] = useState<string>(getTodayString());

  // Navigation states for Mobile (Tabs look)
  // 'dashboard' | 'form' | 'history'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'form' | 'history'>('dashboard');

  // Input states for the entry form (using formatted string with dot separators)
  const [media, setMedia] = useState('');
  const [customer, setCustomer] = useState('');
  const [modalInput, setModalInput] = useState(''); 
  const [hargaInput, setHargaInput] = useState(''); 

  // Editing state pointer
  const [editingId, setEditingId] = useState<string | null>(null);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMediaFilter, setSelectedMediaFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'terbaru' | 'terlama'>('terbaru');

  // Dynamic media chips state (loads from localStorage or defaults)
  const [mediaChips, setMediaChips] = useState<MediaChip[]>(() => {
    try {
      const saved = localStorage.getItem('buku_keuangan_v3_media_chips');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validated = parsed.filter(item => 
            item && 
            typeof item === 'object' && 
            typeof item.name === 'string' && 
            typeof item.bg === 'string'
          );
          if (validated.length > 0) {
            return validated;
          }
        }
      }
    } catch (e) {
      console.error('Failed to parse media chips from localStorage', e);
    }
    return DEFAULT_MEDIA_CHIPS;
  });

  const quickMediaSuggestions = useMemo(() => {
    return mediaChips.map(m => m.name);
  }, [mediaChips]);

  // --- CUSTOM MEDIA MANAGEMENT STATES ---
  const [showManageMediaModal, setShowManageMediaModal] = useState(false);
  const [newMediaName, setNewMediaName] = useState('');
  const [selectedPaletteId, setSelectedPaletteId] = useState('indigo');
  const [editingChipIndex, setEditingChipIndex] = useState<number | null>(null);
  const [editingChipName, setEditingChipName] = useState('');
  const [editingChipPaletteId, setEditingChipPaletteId] = useState('indigo');
  const [mediaChipToDelete, setMediaChipToDelete] = useState<number | null>(null);

  // --- CONFIRMATORY MODAL DIALOG STATES ---
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveDraftData, setSaveDraftData] = useState<{
    media: string;
    customer: string;
    modal: number;
    harga: number;
  } | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteTargetDetails, setDeleteTargetDetails] = useState<{ customer: string; media: string } | null>(null);

  const [showWipeModal, setShowWipeModal] = useState(false);

  // Feedback notifications (Toast banner)
  const [toast, setToast] = useState<{ show: boolean; msg: string; type: 'success' | 'info' | 'danger' }>({
    show: false,
    msg: '',
    type: 'success'
  });

  // Auto-sync database changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('buku_keuangan_v3_data', JSON.stringify(entries));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [entries]);

  // Auto-sync media chips changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('buku_keuangan_v3_media_chips', JSON.stringify(mediaChips));
    } catch (e) {
      console.error('Failed to save media chips to localStorage', e);
    }
  }, [mediaChips]);

  // Toast trigger utility
  const triggerToast = (msg: string, type: 'success' | 'info' | 'danger' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3500);
  };

  // Reset entry form fields safely
  const resetFormValues = () => {
    setMedia('');
    setCustomer('');
    setModalInput('');
    setHargaInput('');
    setEditingId(null);
  };

  // Custom Media Management handlers
  const handleAddMediaChip = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newMediaName.trim();
    if (!cleanName) {
      triggerToast('Nama media tidak boleh kosong.', 'danger');
      return;
    }
    const isDuplicate = mediaChips.some(
      (m) => m.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (isDuplicate) {
      triggerToast('Nama media sudah terdaftar.', 'danger');
      return;
    }

    const palette = CHIP_COLOR_PALETTES.find(p => p.id === selectedPaletteId) || CHIP_COLOR_PALETTES[0];
    const newChip: MediaChip = {
      name: cleanName,
      bg: palette.bg
    };

    setMediaChips(prev => [...prev, newChip]);
    setNewMediaName('');
    triggerToast(`Metode "${cleanName}" berhasil ditambahkan!`, 'success');
  };

  const handleUpdateMediaChip = (index: number) => {
    const cleanName = editingChipName.trim();
    if (!cleanName) {
      triggerToast('Nama media tidak boleh kosong.', 'danger');
      return;
    }
    const isDuplicate = mediaChips.some(
      (m, idx) => idx !== index && m.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (isDuplicate) {
      triggerToast('Nama media sudah digunakan.', 'danger');
      return;
    }

    const palette = CHIP_COLOR_PALETTES.find(p => p.id === editingChipPaletteId) || CHIP_COLOR_PALETTES[0];
    
    setMediaChips(prev => prev.map((item, idx) => 
      idx === index 
        ? { name: cleanName, bg: palette.bg }
        : item
    ));

    setEditingChipIndex(null);
    setEditingChipName('');
    triggerToast('Opsi media berhasil diubah!', 'success');
  };

  const handleDeleteMediaChip = (index: number) => {
    const targetName = mediaChips[index].name;
    setMediaChips(prev => prev.filter((_, idx) => idx !== index));
    triggerToast(`Metode "${targetName}" telah dihapus.`, 'info');
  };

  // Trigger form pre-saving validation
  const handlePreSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDate) {
      triggerToast('Mohon tentukan tanggal lembar kerja terlebih dahulu.', 'danger');
      return;
    }
    if (!media.trim()) {
      triggerToast('Kolom Media / Metode wajib diisi.', 'danger');
      return;
    }
    if (!customer.trim()) {
      triggerToast('Kolom Nama Pelanggan wajib diisi.', 'danger');
      return;
    }

    const nModal = parseDotsToNumber(modalInput);
    const nHarga = parseDotsToNumber(hargaInput);

    // Save temporary data draft and pop up the receipt validation modal
    setSaveDraftData({
      media: media.trim(),
      customer: customer.trim(),
      modal: nModal,
      harga: nHarga
    });
    setShowSaveModal(true);
  };

  // Execute actual ledger entry creation / update
  const executeConfirmedSave = () => {
    if (!saveDraftData) return;

    const { media: m, customer: c, modal: mod, harga: hg } = saveDraftData;
    const profitVal = hg - mod;

    if (editingId) {
      // Update existing item
      setEntries(prev => prev.map(item => 
        item.id === editingId
          ? {
              ...item,
              date: activeDate,
              media: m,
              customer: c,
              modal: mod,
              harga: hg,
              keuntungan: profitVal
            }
          : item
      ));
      triggerToast('Baris catatan berhasil diperbarui.', 'success');
    } else {
      // Add brand new item
      const newEntry: LedgerEntry = {
        id: `trx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        date: activeDate,
        media: m,
        customer: c,
        modal: mod,
        harga: hg,
        keuntungan: profitVal
      };
      setEntries(prev => [...prev, newEntry]);
      triggerToast('Baris transaksi berhasil disimpan.', 'success');
    }

    resetFormValues();
    setShowSaveModal(false);
    setSaveDraftData(null);
    // Switch to dashboard view on mobile to see the newly saved entry
    setActiveTab('dashboard');
  };

  // Populate form with row values to begin editing
  const startEditFlow = (entry: LedgerEntry) => {
    setEditingId(entry.id);
    setMedia(entry.media);
    setCustomer(entry.customer);
    setModalInput(formatNumberWithDots(entry.modal.toString()));
    setHargaInput(formatNumberWithDots(entry.harga.toString()));
    
    // Switch to form tab on mobile
    setActiveTab('form');

    // Smooth scroll to form inputs
    setTimeout(() => {
      const formEl = document.getElementById('input-section-card');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);

    triggerToast('Mode ubah aktif. Rincian baris dimuat ke formulir.', 'info');
  };

  // Trigger row removal validation
  const handlePreDelete = (id: string, cust: string, med: string) => {
    setDeleteTargetId(id);
    setDeleteTargetDetails({ customer: cust, media: med });
    setShowDeleteModal(true);
  };

  // Execute row deletion
  const executeConfirmedDelete = () => {
    if (!deleteTargetId) return;
    
    setEntries(prev => prev.filter(item => item.id !== deleteTargetId));
    if (editingId === deleteTargetId) resetFormValues();
    
    triggerToast('Baris catatan berhasil dihapus.', 'info');
    setShowDeleteModal(false);
    setDeleteTargetId(null);
    setDeleteTargetDetails(null);
  };

  // Format ledger database completely
  const executeConfirmedDatabaseWipe = () => {
    setEntries([]);
    resetFormValues();
    triggerToast('Seluruh data buku kas berhasil dikosongkan.', 'danger');
    setShowWipeModal(false);
  };

  // Handle live inputs formatting with dynamic dots separation
  const handleModalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setModalInput(formatNumberWithDots(e.target.value));
  };

  const handleHargaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHargaInput(formatNumberWithDots(e.target.value));
  };

  // Filter entries based on the selected date
  const dateEntries = useMemo(() => {
    return entries.filter(item => item && item.date === activeDate);
  }, [entries, activeDate]);

  // Filter and Search the active entries for presentation (Sorting by Terbaru / Terlama)
  const activeEntriesFiltered = useMemo(() => {
    const query = (searchQuery || '').toLowerCase();
    const mediaFilterLower = (selectedMediaFilter || 'All').toLowerCase();
    
    const filtered = dateEntries.filter(item => {
      if (!item) return false;
      const customerStr = (item.customer || '').toLowerCase();
      const mediaStr = (item.media || '').toLowerCase();
      
      const matchSearch = 
        customerStr.includes(query) || 
        mediaStr.includes(query);
      
      const matchMedia = 
        mediaFilterLower === 'all' || 
        mediaStr === mediaFilterLower;

      return matchSearch && matchMedia;
    });
    
    if (sortBy === 'terlama') {
      return [...filtered];
    }
    // Default is 'terbaru' (Newest on top)
    return [...filtered].reverse();
  }, [dateEntries, searchQuery, selectedMediaFilter, sortBy]);

  // Group unique records dates safely for the archives
  const allUniqueDates: string[] = useMemo(() => {
    return Array.from(new Set<string>(
      entries
        .map(item => item?.date)
        .filter((d): d is string => typeof d === 'string' && !!d)
    )).sort((a, b) => b.localeCompare(a));
  }, [entries]);

  // Swap actively viewed date key
  const loadArchiveFolder = (dateStr: string) => {
    setActiveDate(dateStr);
    resetFormValues();
    setActiveTab('dashboard'); // Switch back to dashboard view
    triggerToast(`Memuat lembar kerja: ${formatIndonesianShortDate(dateStr)}`, 'success');
  };

  // Active dataset sums calculations
  const activeTotalModal = useMemo(() => {
    return dateEntries.reduce((sum, item) => sum + item.modal, 0);
  }, [dateEntries]);

  const activeTotalHarga = useMemo(() => {
    return dateEntries.reduce((sum, item) => sum + item.harga, 0);
  }, [dateEntries]);

  const activeTotalKeuntungan = useMemo(() => {
    return dateEntries.reduce((sum, item) => sum + item.keuntungan, 0);
  }, [dateEntries]);

  // Profit Margin calculation
  const profitMarginPercentage = useMemo(() => {
    if (activeTotalHarga === 0) return 0;
    return Math.round((activeTotalKeuntungan / activeTotalHarga) * 100);
  }, [activeTotalKeuntungan, activeTotalHarga]);

  // Get list of distinct medias inside current active date for dynamic filters
  const distinctMediasInActiveDate = useMemo(() => {
    const list = Array.from(new Set<string>(dateEntries.map(item => item.media)));
    return list.filter(Boolean);
  }, [dateEntries]);

  // live preview numbers
  const liveModalNum = parseDotsToNumber(modalInput);
  const liveHargaNum = parseDotsToNumber(hargaInput);
  const liveKeuntunganNum = liveHargaNum - liveModalNum;

  // Custom helper to get soft badge styles for media types
  const getMediaBadgeStyle = (mediaName: string) => {
    if (!mediaName || typeof mediaName !== 'string') return 'bg-slate-100 text-slate-700 border-slate-200';
    const lower = mediaName.toLowerCase();
    const found = mediaChips.find(m => m && m.name && m.name.toLowerCase() === lower);
    if (found) return found.bg;
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#334155] font-sans antialiased pb-28 select-none relative">
      
      {/* ─────────────────────────── STATUS BAR TOP TRACE ─────────────────────────── */}
      <div className="bg-[#0F172A] text-[10px] text-slate-400 font-mono py-1.5 px-4 text-center tracking-widest border-b border-slate-800 flex justify-between items-center sm:px-8">
        <span className="hidden sm:inline">OFFLINE-FIRST ENCRYPTED DATABASE</span>
        <span className="mx-auto sm:mx-0 font-bold text-emerald-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          SISTEM SIAP DIGUNAKAN
        </span>
        <span className="hidden sm:inline">VERSION 3.2.0 (MODERN PRO)</span>
      </div>

      {/* ─────────────────────────── TOAST BANNER ─────────────────────────── */}
      {toast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-slate-900 text-white text-xs px-5 py-4 rounded-full shadow-2xl border border-slate-800 animate-slide-down">
          <div className="shrink-0">
            {toast.type === 'success' && <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-md" />}
            {toast.type === 'info' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-md" />}
            {toast.type === 'danger' && <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-md animate-pulse" />}
          </div>
          <span className="font-semibold tracking-tight">{toast.msg}</span>
        </div>
      )}

      {/* ─────────────────────────── HEADER BRANDING ─────────────────────────── */}
      <header className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white py-12 px-6 border-b border-slate-800 shadow-lg relative overflow-hidden">
        {/* Abstract background blobs for premium aesthetic */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full">
                PREMIUM LEDGER
              </span>
              <span className="text-slate-500 font-mono text-[10px]">v3.2</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Buku Keuangan <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">Pro</span>
            </h1>
            <p className="text-xs text-slate-400 max-w-md font-medium leading-relaxed">
              Catat kas harian Anda dengan antarmuka premium, super rapi, responsive di segala layar HP, dan penuh visual warna penolong.
            </p>
          </div>

          {/* Quick Date Display Card */}
          <div className="bg-[#1E293B]/95 backdrop-blur-md px-5 py-4 rounded-2xl border border-slate-700/60 shadow-xl flex items-center gap-4 shrink-0 hover:border-slate-600 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="border-r border-slate-700/60 pr-4">
              <span className="text-[9px] block uppercase tracking-wider font-mono text-slate-400 font-bold">Lembar Aktif</span>
              <span className="text-sm font-extrabold text-white tracking-wide">
                {formatIndonesianShortDate(activeDate)}
              </span>
            </div>
            <div className="text-center">
              <span className="text-[9px] block uppercase tracking-wider font-mono text-slate-400 font-bold">Jumlah Trx</span>
              <span className="bg-indigo-600 text-white font-mono text-[11px] font-black px-2.5 py-1 rounded-lg block mt-0.5 shadow-sm">
                {dateEntries.length} Trx
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ─────────────────────────── INTERACTIVE TABS (SUPER MOBILE-FRIENDLY) ─────────────────────────── */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <div className="flex overflow-x-auto py-3 gap-1.5 scrollbar-none w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>📊 Halaman Buku Kas</span>
            </button>

            <button
              onClick={() => setActiveTab('form')}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'form'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>✏️ {editingId ? 'Ubah Catatan' : 'Input Catatan Baru'}</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'history'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <History className="w-4 h-4" />
              <span>📂 Riwayat Arsip ({allUniqueDates.length})</span>
            </button>
          </div>

          {/* Quick Stats on header right - desktop only */}
          <div className="hidden lg:flex items-center gap-5 text-xs font-mono">
            <div className="text-right">
              <span className="text-[9px] text-slate-400 block font-bold font-sans uppercase">Total Laba Hari Ini</span>
              <span className={`font-bold ${activeTotalKeuntungan >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {activeTotalKeuntungan >= 0 ? '+' : ''}{formatRupiah(activeTotalKeuntungan)}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div className="text-right">
              <span className="text-[9px] text-slate-400 block font-bold font-sans uppercase">Margin</span>
              <span className="font-extrabold text-indigo-600">
                {profitMarginPercentage}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────── MAIN WORKSPACE CONTENT ─────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 pt-8">
        
        {/* DESKTOP SIDE-BY-SIDE GRID - RESPONSIVE CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: DATE & ARCHIVE DIRECTORY (Always visible on desktop, tab-governed on mobile) */}
          <div className={`lg:col-span-4 space-y-6 ${activeTab === 'history' ? 'block' : 'hidden lg:block'}`}>
            
            {/* DATE SELECTOR PANEL */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <CalendarDays className="w-4.5 h-4.5 text-indigo-500" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 font-mono">
                  Buka Tanggal Pembukuan
                </h3>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide font-mono">Pilih Tanggal:</span>
                  <input
                    type="date"
                    value={activeDate}
                    onChange={(e) => {
                      setActiveDate(e.target.value);
                      resetFormValues();
                    }}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs py-3.5 px-4 rounded-xl outline-none font-bold font-mono w-full cursor-pointer transition-all focus:border-indigo-400 focus:bg-white"
                  />
                </div>

                {activeDate !== getTodayString() && (
                  <button
                    onClick={() => {
                      setActiveDate(getTodayString());
                      resetFormValues();
                      triggerToast('Kembali ke lembar kerja hari ini.', 'info');
                    }}
                    className="w-full bg-slate-900 hover:bg-indigo-650 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer font-mono shadow-sm flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Buka Lembar Hari Ini</span>
                  </button>
                )}
              </div>
            </div>

            {/* FOLDER HISTORY PANELS */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <History className="w-4.5 h-4.5 text-indigo-500" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 font-mono">
                    Folder Arsip Harian
                  </h3>
                </div>
                <span className="text-[10px] font-bold font-mono bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full">
                  {allUniqueDates.length} Folder
                </span>
              </div>

              {allUniqueDates.length === 0 ? (
                <div className="text-center py-10 px-4 text-slate-400 space-y-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                    <Info className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-mono leading-relaxed">
                    Belum ada riwayat pembukuan yang tersimpan di perangkat ini.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1.5 scrollbar-thin">
                  {allUniqueDates.map((dateString) => {
                    const isSelected = dateString === activeDate;
                    const dayRecords = entries.filter(item => item.date === dateString);
                    const dayKeuntungan = dayRecords.reduce((total, x) => total + x.keuntungan, 0);

                    return (
                      <button
                        key={dateString}
                        onClick={() => loadArchiveFolder(dateString)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-55 bg-gradient-to-br from-indigo-50 to-indigo-100/50 border-indigo-200 text-indigo-950 font-extrabold shadow-sm'
                            : 'bg-slate-50/50 border-slate-100 hover:bg-slate-100 hover:border-slate-200 text-slate-600'
                        }`}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold">
                            <span className={isSelected ? 'text-indigo-800' : 'text-slate-400'}>{dateString}</span>
                          </div>
                          <h4 className="text-xs font-bold tracking-tight font-sans">
                            {formatIndonesianShortDate(dateString)}
                          </h4>
                          <div className="text-[10px] font-mono">
                            Profit:{' '}
                            <span className={dayKeuntungan >= 0 ? 'text-emerald-600 font-bold' : 'text-rose-500 font-bold'}>
                              {dayKeuntungan >= 0 ? '+' : ''}{formatRupiah(dayKeuntungan)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Column in the corner for transaction count */}
                        <div className="flex items-center gap-2 shrink-0">
                          <div className={`text-center px-2 py-1.5 rounded-xl border ${
                            isSelected 
                              ? 'bg-indigo-650 text-white border-indigo-600' 
                              : 'bg-white text-slate-700 border-slate-200 shadow-xs'
                          }`}>
                            <span className="text-[8px] block uppercase tracking-wider font-mono font-bold leading-none opacity-85">Trx</span>
                            <span className="text-xs font-extrabold font-mono leading-none">{dayRecords.length}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* MASTER RESET CONTROL */}
            {entries.length > 0 && (
              <div className="pt-2 text-center">
                <button
                  onClick={() => setShowWipeModal(true)}
                  className="text-[10px] font-mono tracking-wider font-bold text-slate-400 hover:text-rose-600 cursor-pointer transition-all uppercase py-2.5 px-4 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-100"
                >
                  [ RESET SELURUH DATABASE ]
                </button>
              </div>
            )}

          </div>

          {/* MAIN FORM PANEL (Visible on mobile-form tab or desktop) */}
          <div className={`lg:col-span-8 space-y-6 ${activeTab === 'form' ? 'block' : 'hidden lg:block'}`}>
            
            {/* INPUT FORM WITH ENHANCED COLOR & TEXT FIELDS */}
            <section id="input-section-card" className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600" />

              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">
                      {editingId ? 'Ubah Informasi Transaksi' : 'Tambahkan Baris Catatan Kas'}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium">Lengkapi rincian modal dan harga transaksi.</p>
                  </div>
                </div>
                <div className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-3 py-1 rounded-lg">
                  TANGGAL: {activeDate}
                </div>
              </div>

              <form onSubmit={handlePreSave} className="space-y-6">
                
                {/* Inputs responsive layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  
                  {/* Media / Metode */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase flex items-center gap-1.5 font-mono">
                      <Wallet className="w-3.5 h-3.5 text-indigo-500" />
                      Media / Rekening Metode
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="cth: SeaBank, Cash, Gopay"
                      list="suggestions-list-enhanced"
                      value={media}
                      onChange={(e) => setMedia(e.target.value)}
                      className="w-full text-slate-800 font-bold px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/30 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all text-xs"
                    />
                    <datalist id="suggestions-list-enhanced">
                      {quickMediaSuggestions.map(s => <option key={s} value={s} />)}
                    </datalist>
                  </div>

                  {/* Pelanggan */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase flex items-center gap-1.5 font-mono">
                      <User className="w-3.5 h-3.5 text-indigo-500" />
                      Pelanggan / Token
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="cth: Budi Setiawan / Token PLN"
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      className="w-full text-slate-800 font-bold px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/30 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all text-xs"
                    />
                  </div>

                  {/* Modal */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase flex items-center gap-1.5 font-mono">
                      <Coins className="w-3.5 h-3.5 text-slate-400" />
                      Harga Modal Pokok (Beli)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="0"
                        value={modalInput}
                        onChange={handleModalChange}
                        className="w-full text-slate-800 font-mono font-bold pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/30 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 text-left transition-all text-xs"
                      />
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400 font-sans">
                        Rp
                      </span>
                    </div>
                  </div>

                  {/* Harga Jual */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-bold text-[#475569] tracking-wide uppercase flex items-center gap-1.5 font-mono">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                      Harga Jual (Konsumen)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="0"
                        value={hargaInput}
                        onChange={handleHargaChange}
                        className="w-full text-slate-800 font-mono font-bold pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/30 outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 text-left transition-all text-xs"
                      />
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-emerald-600 font-sans">
                        Rp
                      </span>
                    </div>
                  </div>

                </div>

                {/* Quick Select Chip Options */}
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono font-bold tracking-wider uppercase block">
                      Metode Pilihan Terpopuler:
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowManageMediaModal(true)}
                      className="text-[10px] font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer hover:underline transition-colors"
                    >
                      <Edit3 className="w-3 h-3 stroke-[2.5]" />
                      <span>Kelola Opsi Media</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {mediaChips.map(chip => (
                      <button
                        key={chip.name}
                        type="button"
                        onClick={() => {
                          setMedia(chip.name);
                          triggerToast(`Memilih metode: ${chip.name}`, 'info');
                        }}
                        className={`px-3 py-2 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all flex items-center gap-1.5 ${
                          media.toLowerCase() === chip.name.toLowerCase()
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-102'
                            : `${chip.bg}`
                        }`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${media.toLowerCase() === chip.name.toLowerCase() ? 'bg-white' : 'bg-indigo-500 opacity-60'}`} />
                        <span>{chip.name}</span>
                      </button>
                    ))}
                    {mediaChips.length === 0 && (
                      <div className="text-xs text-slate-400 italic py-1.5 bg-slate-50/50 border border-dashed border-slate-200 px-3 rounded-xl w-full text-center">
                        Belum ada opsi media. Klik "Kelola Opsi Media" untuk menambahkan.
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit action buttons and cancel */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs tracking-wider uppercase px-8 py-4.5 rounded-2xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10 active:scale-98"
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>{editingId ? 'Simpan Perubahan' : 'Rekam Transaksi'}</span>
                    </button>
                    
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => {
                          resetFormValues();
                          triggerToast('Batal mengubah catatan.', 'info');
                        }}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tracking-wider uppercase px-5 py-4.5 rounded-2xl transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                    )}
                  </div>

                  {/* Real-time preview */}
                  {(media || customer || modalInput || hargaInput) && (
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs font-mono shrink-0">
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 block font-bold">Kalkulasi Instan</span>
                        <div className="text-slate-700">
                          Laba:{' '}
                          <span className={`font-bold ${liveKeuntunganNum >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {liveKeuntunganNum >= 0 ? '+' : ''}{formatRupiah(liveKeuntunganNum)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

              </form>
            </section>

          </div>

          {/* MAIN LEDGER LOG SHEET VIEW (Visible on mobile-dashboard tab or desktop) */}
          <div className={`lg:col-span-8 space-y-6 ${activeTab === 'dashboard' ? 'block' : 'hidden lg:block'}`}>
            
            {/* STATS OVERVIEW BENTO GRIDS (Highly Visual Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Card 1: TOTAL MODAL */}
              <div className="bg-white border border-slate-200/70 rounded-3xl p-6 space-y-2 shadow-xs hover:shadow-sm transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-slate-500/5 rounded-full blur-xl pointer-events-none" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono block">MODAL BERGULIR</span>
                  <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                    <Coins className="w-4 h-4" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xl font-black font-mono text-slate-800 tracking-tight">
                    {formatRupiah(activeTotalModal)}
                  </p>
                  <p className="text-[9px] text-slate-400 font-medium">Biaya belanja modal untuk {activeEntriesFiltered.length} trx</p>
                </div>
              </div>

              {/* Card 2: TOTAL OMZET */}
              <div className="bg-white border border-slate-200/70 rounded-3xl p-6 space-y-2 shadow-xs hover:shadow-sm transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono block">OMZET JUALAN</span>
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xl font-black font-mono text-slate-800 tracking-tight">
                    {formatRupiah(activeTotalHarga)}
                  </p>
                  <p className="text-[9px] text-slate-400 font-medium">Pendapatan kotor sebelum modal dikurangi</p>
                </div>
              </div>

              {/* Card 3: LABA NETT */}
              <div className={`border rounded-3xl p-6 space-y-2 shadow-xs hover:shadow-sm transition-all relative overflow-hidden ${
                activeTotalKeuntungan >= 0 
                  ? 'bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 text-emerald-950' 
                  : 'bg-gradient-to-br from-rose-500/10 to-rose-500/5 border-rose-500/20 text-rose-950'
              }`}>
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-wider font-mono block">LABA BERSIH HARIAN</span>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-black ${
                    activeTotalKeuntungan >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {profitMarginPercentage}%
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xl font-black font-mono tracking-tight">
                    {activeTotalKeuntungan >= 0 ? '+' : ''}{formatRupiah(activeTotalKeuntungan)}
                  </p>
                  <p className="text-[9px] text-slate-500 font-medium">Keuntungan bersih yang siap ditarik kasir</p>
                </div>
              </div>

            </div>

            {/* LIVE DATA SHET CONTAINER */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
              
              {/* Search, Filter & Quick actions Bar */}
              <div className="space-y-3.5 pb-4 border-b border-slate-100">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari pelanggan atau media..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-slate-700 bg-slate-50/50 hover:bg-slate-50 border border-slate-200 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100/50 transition-all font-medium"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-slate-200 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Media filters pills */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none shrink-0 w-full sm:w-auto">
                    <span className="text-[10px] text-slate-400 font-bold font-mono uppercase tracking-wider">Filter:</span>
                    <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
                      <button
                        onClick={() => setSelectedMediaFilter('All')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all shrink-0 ${
                          selectedMediaFilter === 'All'
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-50 text-slate-500 border border-slate-100 hover:bg-slate-100'
                        }`}
                      >
                        Semua
                      </button>
                      {distinctMediasInActiveDate.map(m => (
                        <button
                          key={m}
                          onClick={() => setSelectedMediaFilter(m)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all border shrink-0 ${
                            selectedMediaFilter.toLowerCase() === m.toLowerCase()
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sorting buttons */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <span className="text-[10px] text-slate-400 font-bold font-mono uppercase tracking-wider">Urutkan:</span>
                    <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/60 shadow-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setSortBy('terbaru');
                          triggerToast('Urutan: Transaksi terbaru di atas', 'info');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                          sortBy === 'terbaru'
                            ? 'bg-white text-slate-800 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <span>⏱️ terbaru</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSortBy('terlama');
                          triggerToast('Urutan: Transaksi terlama di atas', 'info');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                          sortBy === 'terlama'
                            ? 'bg-white text-slate-800 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <span>⏳ terlama</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* LIST CONDITIONAL VIEWS */}
              {dateEntries.length === 0 ? (
                /* EMPTY STATE FOR TODAY */
                <div className="py-20 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 shadow-xs">
                    <FileText className="w-7 h-7 text-indigo-400" />
                  </div>
                  <div className="space-y-1.5 max-w-sm mx-auto">
                    <h5 className="text-slate-800 font-extrabold text-sm tracking-tight">
                      Lembaran Transaksi Kosong
                    </h5>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Belum ada satu pun baris transaksi yang tercatat pada halaman tanggal <span className="font-semibold text-slate-600">{activeDate}</span> ini.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('form')}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl cursor-pointer transition-all shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Mulai Menulis Transaksi</span>
                  </button>
                </div>
              ) : activeEntriesFiltered.length === 0 ? (
                /* NO FILTER MATCHES STATE */
                <div className="py-16 text-center space-y-3">
                  <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-400 font-mono">
                    Catatan dengan kata kunci "{searchQuery || selectedMediaFilter}" tidak ditemukan.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedMediaFilter('All');
                    }}
                    className="text-xs text-indigo-600 font-bold hover:underline"
                  >
                    Setel Ulang Filter Pencarian
                  </button>
                </div>
              ) : (
                /* PRESENTATION SHEETS CONTAINER */
                <div className="space-y-4">
                  
                  {/* 1. DESKTOP VIEW: MASTERFUL DATA GRID TABLE */}
                  <div className="hidden md:block border border-slate-200/60 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs text-slate-700 border-collapse table-auto">
                      <thead>
                        <tr className="bg-slate-50/70 text-slate-500 font-bold border-b border-slate-200 text-[10px] tracking-wider uppercase font-mono">
                          <th className="px-4 py-4 text-center w-12 border-r border-slate-200/60">No</th>
                          <th className="px-5 py-4 border-r border-slate-200/60">Metode Media</th>
                          <th className="px-5 py-4 border-r border-slate-200/60">Nama Pelanggan</th>
                          <th className="px-4 py-4 text-right border-r border-slate-200/60">Modal</th>
                          <th className="px-4 py-4 text-right border-r border-slate-200/60">Harga Jual</th>
                          <th className="px-4 py-4 text-right border-r border-slate-200/60">Laba Bersih</th>
                          <th className="px-4 py-4 text-center w-28">Operasi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                        {activeEntriesFiltered.map((item, index) => {
                          const profitPositive = item.keuntungan >= 0;
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                              
                              {/* NO */}
                              <td className="px-4 py-4 text-center text-slate-400 font-extrabold border-r border-slate-200/60">
                                {index + 1}
                              </td>

                              {/* MEDIA BADGE */}
                              <td className="px-5 py-4 border-r border-slate-200/60 font-sans">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${getMediaBadgeStyle(item.media)}`}>
                                  <span className="w-1 h-1 rounded-full bg-current" />
                                  {item.media}
                                </span>
                              </td>

                              {/* CUSTOMER */}
                              <td className="px-5 py-4 font-sans font-semibold text-slate-800 border-r border-slate-200/60">
                                {item.customer}
                              </td>

                              {/* MODAL */}
                              <td className="px-4 py-4 text-right text-slate-400 border-r border-slate-200/60">
                                {formatRupiah(item.modal)}
                              </td>

                              {/* HARGA */}
                              <td className="px-4 py-4 text-right font-extrabold text-slate-800 border-r border-slate-200/60">
                                {formatRupiah(item.harga)}
                              </td>

                              {/* KEUNTUNGAN */}
                              <td className={`px-4 py-4 text-right font-black border-r border-slate-200/60 ${profitPositive ? 'text-emerald-700 bg-emerald-500/5' : 'text-rose-600 bg-rose-500/5'}`}>
                                {profitPositive ? '+' : ''}{formatRupiah(item.keuntungan)}
                              </td>

                              {/* ACTIONS */}
                              <td className="px-4 py-4 text-center">
                                <div className="flex items-center justify-center gap-3 text-[10px] font-extrabold uppercase font-sans">
                                  <button
                                    onClick={() => startEditFlow(item)}
                                    className="text-indigo-600 hover:text-indigo-800 cursor-pointer p-1 rounded hover:bg-indigo-50"
                                    title="Edit baris"
                                  >
                                    Ubah
                                  </button>
                                  <button
                                    onClick={() => handlePreDelete(item.id, item.customer, item.media)}
                                    className="text-slate-400 hover:text-rose-600 cursor-pointer p-1 rounded hover:bg-rose-50"
                                    title="Hapus baris"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </td>

                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* 2. MOBILE VIEW: MAGNIFICENT TOUCH-OPTIMIZED CARDS (NO Horizontal Scroll, perfectly styled for HP!) */}
                  <div className="block md:hidden space-y-3.5">
                    {activeEntriesFiltered.map((item, index) => {
                      const profitPositive = item.keuntungan >= 0;
                      return (
                        <div 
                          key={item.id} 
                          className="bg-slate-50 hover:bg-slate-100/70 border border-slate-200/80 rounded-2xl p-5.5 space-y-4 transition-all relative overflow-hidden"
                        >
                          {/* Stripe accent indicating profit or loss */}
                          <div className={`absolute top-0 left-0 w-1.5 h-full ${profitPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />

                          {/* Top row info */}
                          <div className="flex items-start justify-between">
                            <div className="space-y-1 pl-1">
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400 text-[10px] font-bold font-mono">#{index + 1}</span>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[9px] font-bold border ${getMediaBadgeStyle(item.media)}`}>
                                  {item.media}
                                </span>
                              </div>
                              <h4 className="text-sm font-extrabold text-slate-800 tracking-tight">
                                {item.customer}
                              </h4>
                            </div>

                            {/* Profit pill */}
                            <div className={`text-right px-3 py-2 rounded-xl border ${profitPositive ? 'bg-emerald-100/50 border-emerald-200 text-emerald-800' : 'bg-rose-100/50 border-rose-200 text-rose-800'}`}>
                              <span className="text-[9px] block uppercase font-bold font-mono tracking-wider opacity-65">Profit</span>
                              <span className="text-xs font-black font-mono">
                                {profitPositive ? '+' : ''}{formatRupiah(item.keuntungan)}
                              </span>
                            </div>
                          </div>

                          {/* Data details breakdown */}
                          <div className="grid grid-cols-2 gap-4 bg-white/70 border border-slate-100 rounded-xl p-3 font-mono text-[11px] text-slate-500">
                            <div>
                              <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider font-sans mb-0.5">HARGA BELI (MODAL)</span>
                              <span className="font-semibold text-slate-700">{formatRupiah(item.modal)}</span>
                            </div>
                            <div>
                              <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider font-sans mb-0.5">HARGA JUAL (OMZET)</span>
                              <span className="font-extrabold text-slate-800">{formatRupiah(item.harga)}</span>
                            </div>
                          </div>

                          {/* Interactive touch action buttons */}
                          <div className="flex items-center gap-2.5 pt-1 border-t border-slate-200/50">
                            <button
                              onClick={() => startEditFlow(item)}
                              className="flex-1 bg-white hover:bg-slate-100 border border-slate-200 text-indigo-700 font-bold text-xs py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Ubah</span>
                            </button>
                            <button
                              onClick={() => handlePreDelete(item.id, item.customer, item.media)}
                              className="flex-1 bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 font-bold text-xs py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>

      </main>

      {/* ─────────────────────────── FOOTER ─────────────────────────── */}
      <footer className="max-w-6xl mx-auto mt-20 pt-8 border-t border-slate-250 text-center text-[10px] tracking-widest font-mono text-slate-400 uppercase select-none">
        <div>Buku Keuangan Pro &bull; Clean Aesthetic Design &bull; Offline Client Storage Secured</div>
      </footer>


      {/* ─────────────────────────── CONFIRMATORY DIALOG MODALS ─────────────────────────── */}
      
      {/* 1. SAVE CONFIRMATION POPUP */}
      {showSaveModal && saveDraftData && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5 animate-scale-up">
            
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-mono bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full font-extrabold uppercase">
                  Validasi Kasir Buku Kas
                </span>
                <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                  Simpan Catatan ke Lembar Buku?
                </h4>
              </div>
              <button 
                onClick={() => {
                  setShowSaveModal(false);
                  setSaveDraftData(null);
                }} 
                className="text-slate-400 hover:text-slate-700 bg-slate-50 p-2 rounded-xl cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Validation Grid details */}
            <div className="bg-slate-50 rounded-2xl p-4.5 space-y-3.5 font-mono text-xs text-slate-600 border border-slate-200/50">
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span>Tanggal Halaman:</span>
                <strong className="text-slate-800">{activeDate}</strong>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span>Media Metode:</span>
                <strong className="text-indigo-950 font-bold">{saveDraftData.media}</strong>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2 font-sans">
                <span className="font-mono">Nama Pelanggan:</span>
                <strong className="text-slate-900 font-extrabold">{saveDraftData.customer}</strong>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span>Harga Modal:</span>
                <strong className="text-slate-800">{formatRupiah(saveDraftData.modal)}</strong>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span>Harga Jual:</span>
                <strong className="text-slate-900 font-black">{formatRupiah(saveDraftData.harga)}</strong>
              </div>
              <div className="flex justify-between pt-1">
                <span>Laba Keuntungan Bersih:</span>
                <strong className={saveDraftData.harga - saveDraftData.modal >= 0 ? 'text-emerald-600 font-black text-sm' : 'text-rose-650 font-black text-sm'}>
                  {saveDraftData.harga - saveDraftData.modal >= 0 ? '+' : ''}{formatRupiah(saveDraftData.harga - saveDraftData.modal)}
                </strong>
              </div>
            </div>

            {/* Confirmation Buttons */}
            <div className="flex items-center gap-3 pt-1.5">
              <button
                onClick={executeConfirmedSave}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3.5 rounded-2xl transition-all cursor-pointer text-center shadow-md shadow-indigo-600/10"
              >
                Simpan Transaksi
              </button>
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setSaveDraftData(null);
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-3.5 rounded-2xl transition-colors cursor-pointer text-center"
              >
                Ubah Lagi
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 2. DELETE ROW CONFIRMATION POPUP */}
      {showDeleteModal && deleteTargetDetails && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4 animate-scale-up">
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900">
                  Hapus Baris Transaksi?
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tindakan ini akan menghapus permanen rincian transaksi milik pelanggan <strong className="text-slate-700">{deleteTargetDetails.customer}</strong> ({deleteTargetDetails.media}) dari halaman tanggal {activeDate}.
                </p>
              </div>
            </div>

            {/* Confirmation Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={executeConfirmedDelete}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer text-center"
              >
                Hapus Permanen
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTargetId(null);
                  setDeleteTargetDetails(null);
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer text-center"
              >
                Batal
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 4. CUSTOM MEDIA MANAGEMENT OVERLAY */}
      {showManageMediaModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-6 pb-4 border-b border-slate-100 flex items-start justify-between">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-indigo-500" />
                  Kelola Opsi Media / Rekening
                </h3>
                <p className="text-xs text-slate-400">
                  Tambah, ubah, atau hapus pilihan metode transaksi kas harian Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowManageMediaModal(false);
                  setEditingChipIndex(null);
                  setMediaChipToDelete(null);
                }}
                className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-150 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 scrollbar-none">
              
              {/* Form Tambah Opsi Baru */}
              <form onSubmit={handleAddMediaChip} className="bg-slate-50/75 border border-slate-100 p-4.5 rounded-2xl space-y-3.5">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                  Tambah Opsi Baru
                </h4>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      required
                      placeholder="cth: Bank Syariah, DANA Baru"
                      value={newMediaName}
                      onChange={(e) => setNewMediaName(e.target.value)}
                      className="w-full text-slate-800 font-bold px-4 py-3.5 rounded-xl border border-slate-200 bg-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all text-xs"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-600/10 shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Tambah</span>
                  </button>
                </div>

                {/* Palette selection */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-bold font-mono uppercase tracking-wider block">
                    Pilih Warna Tampilan:
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {CHIP_COLOR_PALETTES.map(p => {
                      const isSelected = selectedPaletteId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPaletteId(p.id)}
                          title={p.name}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all scale-102 cursor-pointer ${
                            isSelected 
                              ? 'border-indigo-600 ring-2 ring-indigo-100' 
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <span className={`w-3 h-3 rounded-full ${p.dots}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>

              {/* Daftar Opsi Media Saat Ini */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                    Daftar Media Aktif ({mediaChips.length})
                  </h4>
                  {mediaChips.length > 0 && (
                    <span className="text-[10px] text-slate-400 italic">
                      Klik ikon edit untuk mengubah nama & warna
                    </span>
                  )}
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {mediaChips.map((chip, idx) => {
                    const isEditing = editingChipIndex === idx;
                    const isConfirmingDelete = mediaChipToDelete === idx;

                    if (isConfirmingDelete) {
                      return (
                        <div key={idx} className="flex items-center justify-between p-3.5 bg-rose-50/50 border border-rose-100 rounded-2xl animate-fade-in">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-black text-rose-700">Yakin hapus "{chip.name}"?</span>
                            <span className="text-[9px] text-rose-500/85">Opsi ini tidak akan bisa dipilih lagi.</span>
                          </div>
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                handleDeleteMediaChip(idx);
                                setMediaChipToDelete(null);
                              }}
                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-750 text-white rounded-xl text-[10px] font-black cursor-pointer transition-colors"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setMediaChipToDelete(null)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black cursor-pointer transition-colors"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      );
                    }

                    if (isEditing) {
                      return (
                        <div key={idx} className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-2xl space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editingChipName}
                              onChange={(e) => setEditingChipName(e.target.value)}
                              className="flex-1 text-slate-800 font-bold px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none focus:border-indigo-500 text-xs"
                              placeholder="Nama media"
                            />
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleUpdateMediaChip(idx)}
                                className="w-8 h-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                                title="Simpan Perubahan"
                              >
                                <Check className="w-4 h-4 stroke-[2.5]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingChipIndex(null)}
                                className="w-8 h-8 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                                title="Batal"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Inline Palette Picker */}
                          <div className="space-y-1">
                            <span className="text-[9px] text-indigo-800/80 font-bold font-mono uppercase tracking-wider block">
                              Ubah Warna:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {CHIP_COLOR_PALETTES.map(p => {
                                const isSel = editingChipPaletteId === p.id;
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setEditingChipPaletteId(p.id)}
                                    title={p.name}
                                    className={`w-5.5 h-5.5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                                      isSel 
                                        ? 'border-indigo-600 ring-1 ring-indigo-200 scale-105' 
                                        : 'border-slate-200 hover:border-slate-350'
                                    }`}
                                  >
                                    <span className={`w-2.5 h-2.5 rounded-full ${p.dots}`} />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between p-3.5 bg-white border border-slate-100 hover:border-slate-200 hover:bg-slate-50/40 rounded-2xl transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-black tracking-wide ${chip.bg}`}>
                            {chip.name}
                          </span>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingChipIndex(idx);
                              setEditingChipName(chip.name);
                              // Auto-match palette if matching style exists
                              const matched = CHIP_COLOR_PALETTES.find(p => p.bg === chip.bg);
                              setEditingChipPaletteId(matched ? matched.id : 'indigo');
                            }}
                            className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer"
                            title="Edit Media"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMediaChipToDelete(idx);
                            }}
                            className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-all cursor-pointer"
                            title="Hapus Media"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {mediaChips.length === 0 && (
                    <div className="text-center py-8 px-4 border-2 border-dashed border-slate-100 bg-slate-50/40 rounded-2xl">
                      <Wallet className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-bold">Belum Ada Opsi Media</p>
                      <p className="text-[10px] text-slate-400 mt-1">Silakan tambahkan opsi pembayaran baru di atas.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowManageMediaModal(false);
                  setEditingChipIndex(null);
                  setMediaChipToDelete(null);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 px-6 rounded-xl transition-colors cursor-pointer"
              >
                Selesai
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
