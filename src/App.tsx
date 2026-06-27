import React, { useState, useEffect, useMemo } from 'react';
import { LedgerEntry } from './types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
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
  PiggyBank,
  Calculator as LucideCalculator,
  Home,
  Settings,
  Shield,
  Lock,
  LogOut,
  Key,
  Globe,
  Sparkles,
  Download,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { 
  formatRupiah, 
  formatRupiahCompact,
  formatNumberWithDots, 
  parseDotsToNumber, 
  formatIndonesianDate, 
  formatIndonesianShortDate 
} from './utils/format';
import Calculator from './components/Calculator';
import MenuKalkulator from './components/MenuKalkulator';

export interface MediaChip {
  name: string;
  bg: string;
}

export const CHIP_COLOR_PALETTES = [
  { id: 'blue-ocean', name: 'Biru Utama', bg: 'bg-[#EFF6FF] text-blue-700 border-blue-200 hover:bg-blue-100/50', dots: 'bg-blue-600' },
  { id: 'cyan-wave', name: 'Cyan Ombak', bg: 'bg-[#ECFDF5] text-cyan-750 border-cyan-200 hover:bg-cyan-100/50', dots: 'bg-cyan-500' },
  { id: 'indigo-sky', name: 'Indigo Dirgantara', bg: 'bg-[#EEF2FF] text-indigo-700 border-indigo-200 hover:bg-indigo-100/50', dots: 'bg-indigo-600' },
  { id: 'teal-current', name: 'Teal Arus', bg: 'bg-[#F0FDFA] text-teal-700 border-teal-200 hover:bg-teal-100/50', dots: 'bg-teal-600' },
  { id: 'slate-blue', name: 'Slate Blue', bg: 'bg-[#F8FAFC] text-slate-700 border-blue-200 hover:bg-blue-50', dots: 'bg-blue-450' },
  { id: 'emerald', name: 'Emerald / Hijau', bg: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200 hover:bg-emerald-100/50', dots: 'bg-emerald-500' },
  { id: 'orange', name: 'Orange / Jingga', bg: 'bg-[#FFF7ED] text-orange-700 border-orange-200 hover:bg-orange-100/50', dots: 'bg-orange-500' },
];

const DEFAULT_MEDIA_CHIPS: MediaChip[] = [
  { name: 'Cash', bg: 'bg-[#EFF6FF] text-blue-700 border-blue-200 hover:bg-blue-100/50' },
  { name: 'BCA', bg: 'bg-[#E0F2FE] text-sky-700 border-sky-200 hover:bg-sky-100/50' },
  { name: 'DANA', bg: 'bg-[#EFF6FF] text-blue-600 border-blue-200 hover:bg-blue-100/50' },
  { name: 'Gopay', bg: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200 hover:bg-emerald-100/50' },
  { name: 'ShopeePay', bg: 'bg-[#FFF7ED] text-orange-700 border-orange-200 hover:bg-orange-100/50' },
  { name: 'Mandiri', bg: 'bg-[#FEF08A]/30 text-amber-850 border-amber-200 hover:bg-amber-100/30' },
  { name: 'OVO', bg: 'bg-[#F5F3FF] text-violet-700 border-violet-200 hover:bg-violet-100/50' },
];

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const omsetVal = payload.find((p: any) => p.dataKey === 'omset')?.value || 0;
    const labaVal = payload.find((p: any) => p.dataKey === 'keuntungan')?.value || 0;
    
    return (
      <div className="bg-blue-950/95 backdrop-blur-md text-white border border-blue-800 p-4 rounded-2xl shadow-xl space-y-2 font-sans min-w-[220px] text-xs">
        <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4 font-bold">
              <span className="flex items-center gap-1.5 text-blue-100">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.stroke || entry.color }} />
                {entry.name}:
              </span>
              <span className="font-mono font-bold text-white">
                {formatRupiah(entry.value)}
              </span>
            </div>
          ))}
          {omsetVal > 0 && (
            <div className="pt-2 mt-2 border-t border-blue-800/60 flex items-center justify-between text-[10px] text-blue-350">
              <span>Margin Profit:</span>
              <span className="font-mono font-bold text-emerald-400">
                {Math.round((labaVal / omsetVal) * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export default function App() {
  // Main state: All ledger records
  const [entries, setEntries] = useState<LedgerEntry[]>([]);

  // Load entries on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('buku_keuangan_v3_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setEntries(parsed.filter(item => 
            item && 
            typeof item === 'object' && 
            typeof item.id === 'string' &&
            typeof item.date === 'string' &&
            typeof item.media === 'string' &&
            typeof item.customer === 'string' &&
            typeof item.modal === 'number' &&
            typeof item.harga === 'number'
          ));
        }
      } else {
        // Hydrate default state if completely fresh
        const sampleEntries: LedgerEntry[] = [
          {
            id: 'sample-1',
            date: getTodayString(),
            media: 'Cash',
            customer: 'Pelanggan Tunai',
            modal: 150000,
            harga: 185000,
            keuntungan: 35000
          },
          {
            id: 'sample-2',
            date: getTodayString(),
            media: 'BCA',
            customer: 'Budi Hartono - Token Listrik',
            modal: 50000,
            harga: 53000,
            keuntungan: 3000
          }
        ];
        setEntries(sampleEntries);
        localStorage.setItem('buku_keuangan_v3_data', JSON.stringify(sampleEntries));
      }
    } catch (e) {
      console.error(e);
      setEntries([]);
    }
  }, []);

  // Today's date standard YYYY-MM-DD
  function getTodayString() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // State to hold the actively viewed date
  const [activeDate, setActiveDate] = useState<string>(getTodayString());

  // Navigation states
  // 'home' | 'dashboard' | 'form' | 'kalkulator'
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'form' | 'kalkulator'>('home');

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
          return parsed
            .filter(item => item && typeof item === 'object' && typeof item.name === 'string' && item.name.trim() !== '')
            .map(item => ({
              name: item.name.trim(),
              bg: typeof item.bg === 'string' && item.bg ? item.bg : 'bg-[#EFF6FF] text-blue-700 border-blue-200 hover:bg-blue-100/50'
            }));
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
  const [selectedPaletteId, setSelectedPaletteId] = useState('blue-ocean');
  const [editingChipIndex, setEditingChipIndex] = useState<number | null>(null);
  const [editingChipName, setEditingChipName] = useState('');
  const [editingChipPaletteId, setEditingChipPaletteId] = useState('blue-ocean');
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

  // --- CALCULATOR STATES & HANDLERS ---
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [calculatorTargetField, setCalculatorTargetField] = useState<'modal' | 'harga' | 'general'>('general');
  const [calculatorInitialValue, setCalculatorInitialValue] = useState('');

  const openCalculator = (field: 'modal' | 'harga' | 'general') => {
    setCalculatorTargetField(field);
    if (field === 'modal') {
      setCalculatorInitialValue(modalInput);
    } else if (field === 'harga') {
      setCalculatorInitialValue(hargaInput);
    } else {
      setCalculatorInitialValue('');
    }
    setIsCalculatorOpen(true);
  };

  const handleCalculatorApply = (value: string) => {
    if (calculatorTargetField === 'modal') {
      setModalInput(formatNumberWithDots(value));
    } else if (calculatorTargetField === 'harga') {
      setHargaInput(formatNumberWithDots(value));
    } else {
      triggerToast(`Hasil kalkulasi: Rp ${formatNumberWithDots(value)}`, 'info');
    }
  };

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

  // Auto-sync media chips changes to localStorage and auto-recover any used media types missing from list
  useEffect(() => {
    try {
      const usedMedias = Array.from(new Set(entries.map(e => e && e.media).filter(Boolean))) as string[];
      let hasNewChips = false;
      const updatedChips = [...mediaChips];

      usedMedias.forEach(mediaName => {
        const cleanName = mediaName.trim();
        if (!cleanName) return;
        
        const exists = updatedChips.some(c => c && c.name && c.name.toLowerCase() === cleanName.toLowerCase());
        if (!exists) {
          const palette = CHIP_COLOR_PALETTES[updatedChips.length % CHIP_COLOR_PALETTES.length] || CHIP_COLOR_PALETTES[0];
          updatedChips.push({
            name: cleanName,
            bg: palette.bg
          });
          hasNewChips = true;
        }
      });

      if (hasNewChips) {
        setMediaChips(updatedChips);
      } else {
        localStorage.setItem('buku_keuangan_v3_media_chips', JSON.stringify(mediaChips));
      }
    } catch (e) {
      console.error('Failed to save or recover media chips in localStorage', e);
    }
  }, [entries, mediaChips]);

  // Toast trigger utility
  const triggerToast = (msg: string, type: 'success' | 'info' | 'danger' = 'success') => {
    setToast({ show: true, msg, type });
  };

  // Auto-hide toast after 3s
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, show: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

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
    // Switch to active listing tab to see outcomes
    setActiveTab('dashboard');
  };

  // Populate form with row values to begin editing
  const startEditFlow = (entry: LedgerEntry) => {
    setEditingId(entry.id);
    setMedia(entry.media);
    setCustomer(entry.customer);
    setModalInput(formatNumberWithDots(entry.modal.toString()));
    setHargaInput(formatNumberWithDots(entry.harga.toString()));
    
    // Switch to form tab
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
    setActiveTab('dashboard'); 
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

  // 30-day aggregate counters for the Home Dashboard
  const { thirtyDayStats, thirtyDayDailyData } = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoString = thirtyDaysAgo.toISOString().split('T')[0];

    const filteredEntries = entries.filter(e => e.date >= thirtyDaysAgoString);
    const totalModal = filteredEntries.reduce((sum, item) => sum + (item.modal || 0), 0);
    const totalOmset = filteredEntries.reduce((sum, item) => sum + (item.harga || 0), 0);
    const totalKeuntungan = filteredEntries.reduce((sum, item) => sum + (item.keuntungan || 0), 0);
    
    // Aggregate by date for chart
    const dailyMap: Record<string, { omset: number, keuntungan: number, count: number }> = {};
    filteredEntries.forEach(e => {
        if (!dailyMap[e.date]) dailyMap[e.date] = { omset: 0, keuntungan: 0, count: 0 };
        dailyMap[e.date].omset += e.harga || 0;
        dailyMap[e.date].keuntungan += e.keuntungan || 0;
        dailyMap[e.date].count += 1;
    });

    const sortedDates = Object.keys(dailyMap).sort();
    const thirtyDayDailyData = sortedDates.map(date => {
        const parts = date.split('-');
        let displayDate = date.slice(5); 
        if (parts.length === 3) {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            const day = parseInt(parts[2], 10);
            const monthIdx = parseInt(parts[1], 10) - 1;
            if (monthIdx >= 0 && monthIdx < 12) {
                displayDate = `${day} ${months[monthIdx]}`;
            }
        }
        return {
            date: displayDate,
            rawDate: date,
            omset: dailyMap[date].omset,
            keuntungan: dailyMap[date].keuntungan,
            count: dailyMap[date].count
        };
    });

    return { 
        thirtyDayStats: { totalModal, totalOmset, totalKeuntungan },
        thirtyDayDailyData 
    };
  }, [entries]);

  // Weekday density calculation for the last 30 days
  const weekdayStats = useMemo(() => {
    const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    const omsets = [0, 0, 0, 0, 0, 0, 0];
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoString = thirtyDaysAgo.toISOString().split('T')[0];
    const filteredEntries = entries.filter(e => e.date >= thirtyDaysAgoString);

    filteredEntries.forEach(e => {
      try {
        const parts = e.date.split('-');
        if (parts.length === 3) {
          const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          const dayIndex = d.getDay();
          counts[dayIndex] += 1;
          omsets[dayIndex] += e.harga || 0;
        }
      } catch (err) {
        console.error(err);
      }
    });

    const list = weekdays.map((name, index) => ({
      name,
      count: counts[index],
      omset: omsets[index],
    }));

    return [...list].sort((a, b) => b.count - a.count);
  }, [entries]);

  // live preview numbers
  const liveModalNum = parseDotsToNumber(modalInput);
  const liveHargaNum = parseDotsToNumber(hargaInput);
  const liveKeuntunganNum = liveHargaNum - liveModalNum;

  // Custom helper to get soft badge styles for media types
  const getMediaBadgeStyle = (mediaName: string) => {
    if (!mediaName || typeof mediaName !== 'string') return 'bg-blue-50 text-blue-700 border-blue-200';
    const lower = mediaName.toLowerCase();
    const found = mediaChips.find(m => m && m.name && m.name.toLowerCase() === lower);
    if (found) return found.bg;
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  // JSON Export feature
  const exportToJson = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(entries, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `buku_keuangan_backup_${activeDate}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      triggerToast('Berhasil mengekspor semua data ke file JSON!', 'success');
    } catch (e) {
      triggerToast('Gagal mengekspor data.', 'danger');
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-[#1E293B] font-sans antialiased pb-28 select-none relative overflow-x-hidden">
      
      {/* Morphing organic ocean waves in the background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <motion.div 
          animate={{
            scale: [1, 1.1, 0.95, 1],
            rotate: [0, 45, -45, 0],
            x: [0, 40, -20, 0],
            y: [0, -30, 20, 0]
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-gradient-to-tr from-blue-300/10 to-cyan-300/10 rounded-[40%_60%_70%_30%_/_40%_50%_60%_50%] blur-3xl"
        />
        <motion.div 
          animate={{
            scale: [1, 0.9, 1.05, 1],
            rotate: [0, -30, 30, 0],
            x: [0, -30, 50, 0],
            y: [0, 40, -30, 0]
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/2 -right-60 w-[550px] h-[550px] bg-gradient-to-br from-indigo-300/10 to-sky-300/15 rounded-[50%_40%_30%_60%_/_50%_60%_40%_50%] blur-3xl"
        />
      </div>

      {/* ─────────────────────────── STATUS BAR TOP TRACE ─────────────────────────── */}
      <div className="bg-blue-950 text-[10px] text-blue-200 font-mono py-2.5 px-4 text-center tracking-wider border-b border-blue-900 flex justify-between items-center sm:px-8">
        <span className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-blue-300">
          <Shield className="w-3.5 h-3.5 text-cyan-400" />
          SECURE CLIENT-SIDE PERSISTENCE ACTIVE
        </span>
        <span className="mx-auto sm:mx-0 font-bold text-cyan-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          DATABASE AKTIF & AMAN
        </span>
        <span className="hidden sm:inline font-semibold">VERSION 4.2.0</span>
      </div>

      {/* ─────────────────────────── TOAST BANNER ─────────────────────────── */}
      <AnimatePresence>
        {toast.show && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-blue-950 text-white text-xs px-5 py-4 rounded-full shadow-2xl border border-blue-700/80"
          >
            <div className="shrink-0">
              {toast.type === 'success' && <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-md shadow-emerald-400/50 animate-pulse" />}
              {toast.type === 'info' && <div className="w-2.5 h-2.5 rounded-full bg-sky-300 shadow-md" />}
              {toast.type === 'danger' && <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-md animate-bounce" />}
            </div>
            <span className="font-bold tracking-wide">{toast.msg}</span>
            <button 
              onClick={() => setToast(prev => ({ ...prev, show: false }))}
              className="ml-2 hover:bg-blue-800 rounded-full p-1 transition-all cursor-pointer"
            >
              <X className="w-3 h-3 text-blue-200" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────── HEADER BRANDING (FLUID DESIGN) ─────────────────────────── */}
      <header className="bg-white border-b border-blue-100 py-8 px-6 relative overflow-hidden shadow-xs">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-50/60 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-cyan-50/50 rounded-full blur-2xl pointer-events-none" />
        
        {/* Decorative wave bottom line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500" />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-[1.2rem_0.8rem_1.2rem_0.8rem] bg-gradient-to-tr from-blue-700 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <PiggyBank className="w-6.5 h-6.5 stroke-[2]" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-blue-950 tracking-tight flex items-center gap-2">
                  Buku Keuangan
                  <span className="text-[10px] bg-blue-100 text-blue-700 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                    PRO
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-blue-600 font-extrabold tracking-wide">
                  Dashboard Manajemen Buku Kas Harian & Analisis Profit Terintegrasi
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Quick date summary bar */}
            <div className="flex items-center gap-3.5 bg-blue-50/70 border border-blue-100/80 px-5 py-3 rounded-2xl shadow-2xs">
              <CalendarDays className="w-5.5 h-5.5 text-blue-600" />
              <div className="text-left">
                <span className="text-[9px] text-blue-400 font-black block uppercase tracking-wider">LEMBAR AKTIF</span>
                <span className="text-xs font-black text-blue-900 font-mono">
                  {formatIndonesianShortDate(activeDate)}
                </span>
              </div>
            </div>

            <button 
              onClick={exportToJson}
              title="Ekspor Semua Data ke JSON"
              className="p-3 bg-white hover:bg-blue-50 text-blue-700 border border-blue-100 rounded-2xl flex items-center justify-center hover:text-blue-800 transition-all shadow-xs shrink-0 cursor-pointer"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────── BOTTOM NAVIGATION FOR MOBILE ─────────────────────────── */}
      <div className="fixed bottom-0 left-0 w-full z-40 bg-white/95 backdrop-blur-xl border-t border-blue-100 rounded-t-[2rem] shadow-[0_-4px_24px_-4px_rgba(37,99,235,0.12)] block md:hidden">
        <div className="max-w-md mx-auto px-2 flex items-center justify-around">
          {[
            { id: 'home', label: 'Beranda', icon: Home },
            { id: 'dashboard', label: 'Laporan', icon: PieChart },
            { id: 'form', label: 'Input Kas', icon: Plus },
            { id: 'kalkulator', label: 'Saldo', icon: LucideCalculator },
          ].map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-2 py-4 text-[10px] font-bold transition-all flex flex-col items-center gap-1.5 cursor-pointer whitespace-nowrap relative flex-1 ${
                  isSelected
                    ? 'text-blue-700'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {isSelected && (
                  <motion.div 
                    layoutId="activeTabDotMobile"
                    className="absolute top-0 w-8 h-1 bg-blue-600 rounded-full"
                  />
                )}
                <tab.icon className={`w-5 h-5 ${isSelected ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────── MAIN WORKSPACE CONTENT ─────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 py-8 pb-28">
        
        {/* DESKTOP INTEGRATED NAVIGATION TABS BAR (Elastic Liquid Sliders) */}
        <div className="hidden md:flex items-center justify-between bg-white border border-blue-100 rounded-2xl p-2.5 mb-8 shadow-xs">
          <div className="flex items-center gap-1">
            {[
              { id: 'home', label: 'Beranda & Analisis', icon: Home },
              { id: 'dashboard', label: 'Laporan & Filter Kas', icon: PieChart },
              { id: 'form', label: 'Input Transaksi Baru', icon: Plus },
              { id: 'kalkulator', label: 'Kalkulator Saldo Media', icon: LucideCalculator },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-5 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer relative ${
                    isSelected
                      ? 'text-white'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeTabBgDesktop"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-gradient-to-r from-blue-700 to-cyan-600 rounded-xl z-0"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <tab.icon className="w-4.5 h-4.5" />
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 px-3 text-xs font-bold text-blue-600 bg-blue-50/70 border border-blue-100 rounded-xl py-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span>{entries.length} Total Transaksi</span>
          </div>
        </div>

        {/* WORKSPACE ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT BENTO COLUMN (Wavy organic forms for control widgets) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* DATE SELECTOR PANEL (Pebble Rounded Layout) */}
            <div className="bg-white rounded-[2rem_1.5rem_2.5rem_1.5rem] p-6 border border-blue-100 shadow-sm space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/40 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center gap-2 border-b border-blue-50 pb-3">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 font-mono">
                  PILIH TANGGAL PEMBUKUAN
                </h3>
              </div>

              <div className="space-y-4 relative z-10">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wide font-mono">Input Tanggal Kerja:</span>
                  <input
                    type="date"
                    value={activeDate}
                    onChange={(e) => {
                      setActiveDate(e.target.value);
                      resetFormValues();
                    }}
                    className="bg-blue-50/50 hover:bg-blue-50 border border-blue-100 text-blue-900 text-xs py-3.5 px-4 rounded-xl outline-none font-bold font-mono w-full cursor-pointer transition-all focus:border-blue-400 focus:bg-white"
                  />
                </div>

                {activeDate !== getTodayString() && (
                  <button
                    onClick={() => {
                      setActiveDate(getTodayString());
                      resetFormValues();
                      triggerToast('Kembali ke lembar kerja hari ini.', 'info');
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3.5 rounded-xl transition-all cursor-pointer font-mono shadow-sm flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Buka Lembar Hari Ini</span>
                  </button>
                )}
              </div>
            </div>

            {/* FOLDER HISTORY ARSIP (Smooth Asymmetrical Curves) */}
            <div className="bg-white rounded-[1.5rem_2rem_1.5rem_2.5rem] p-6 border border-blue-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-600" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 font-mono">
                    ARSIP HARIAN
                  </h3>
                </div>
                <span className="text-[10px] font-black font-mono bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
                  {allUniqueDates.length} Folder
                </span>
              </div>

              {allUniqueDates.length === 0 ? (
                <div className="text-center py-12 px-4 text-slate-400 space-y-3">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-blue-300">
                    <Info className="w-6 h-6" />
                  </div>
                  <p className="text-xs leading-relaxed font-semibold">
                    Belum ada riwayat pembukuan harian di database.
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
                            ? 'bg-gradient-to-br from-blue-50 to-sky-50/70 border-blue-300 text-blue-950 font-bold shadow-xs'
                            : 'bg-white border-slate-100 hover:bg-blue-50/30 hover:border-blue-100 text-slate-600'
                        }`}
                      >
                        <div className="space-y-1 flex-1 pr-2">
                          <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold">
                            <span className={isSelected ? 'text-blue-800' : 'text-slate-400'}>{dateString}</span>
                          </div>
                          <h4 className="text-xs font-extrabold tracking-tight">
                            {formatIndonesianShortDate(dateString)}
                          </h4>
                          <div className="text-[10px] font-mono mt-0.5 font-semibold">
                            Profit:{' '}
                            <span className={dayKeuntungan >= 0 ? 'text-emerald-600 font-black' : 'text-rose-500 font-black'}>
                              {dayKeuntungan >= 0 ? '+' : ''}{formatRupiahCompact(dayKeuntungan)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          <div className={`text-center px-2 py-1.5 rounded-xl border ${
                            isSelected 
                              ? 'bg-blue-600 text-white border-blue-600' 
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}>
                            <span className="text-[8px] block uppercase tracking-wider font-mono font-black leading-none opacity-85">Trx</span>
                            <span className="text-xs font-black font-mono leading-none">{dayRecords.length}</span>
                          </div>
                          <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-blue-600 translate-x-1' : 'text-slate-300 group-hover:translate-x-1'}`} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* DATABASE UTILITIES pod */}
            <div className="bg-white rounded-[2rem] p-6 border border-blue-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-blue-50 pb-3">
                <Settings className="w-5 h-5 text-blue-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 font-mono">
                  SISTEM UTILITY
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={exportToJson}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-extrabold py-3 px-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-blue-100"
                >
                  <Download className="w-3.5 h-3.5" />
                  Ekspor Backup
                </button>
                <button
                  type="button"
                  onClick={() => setShowWipeModal(true)}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-extrabold py-3 px-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Kosongkan Data
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT CANVAS COLUMN (Housed in organic curvy parent container) */}
          <div className="lg:col-span-8 space-y-8">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: HOME PORTAL & ANALISIS GRAPH */}
              {activeTab === 'home' && (
                <motion.div
                  key="tab-home"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  className="space-y-6"
                >
                  {/* HERO HEADER SPLASH (Wavy gradient layout) */}
                  <div className="bg-gradient-to-tr from-blue-950 via-blue-900 to-indigo-950 rounded-[3rem_1.5rem_3.5rem_2rem] p-8 text-white relative overflow-hidden shadow-lg border border-blue-950">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none -mr-30 -mt-30 animate-pulse" />
                    <div className="absolute bottom-0 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
                    
                    {/* SVG Wave bottom strip overlay */}
                    <div className="absolute bottom-0 left-0 right-0 h-8 opacity-10 pointer-events-none">
                      <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M0,30 C150,80 350,0 500,60 C650,120 850,20 1000,40 C1150,60 1200,30 1200,30 L1200,120 L0,120 Z" fill="#ffffff" />
                      </svg>
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-3.5 flex-1">
                        <div className="inline-flex items-center gap-2 bg-blue-800/80 text-cyan-300 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase border border-blue-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          ANALISIS PERFORMA 30 HARI TERAKHIR
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                          Ringkasan Bisnis Kas Harian
                        </h2>
                        <p className="text-xs text-blue-200/90 leading-relaxed max-w-md font-semibold">
                          Berikut grafik visualisasi omset jualan kotor berbanding lurus dengan perolehan keuntungan bersih yang terkumpul dalam buku catatan harian Anda.
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 shrink-0">
                        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-left min-w-[140px]">
                          <span className="text-[9px] font-bold text-blue-300 uppercase tracking-widest block font-mono">TOTAL OMSET</span>
                          <p className="text-md sm:text-lg font-black text-white mt-1 font-mono">{formatRupiahCompact(thirtyDayStats.totalOmset)}</p>
                        </div>
                        <div className="bg-emerald-550/10 backdrop-blur-md p-4 rounded-2xl border border-emerald-400/25 text-left min-w-[140px] bg-emerald-500/5">
                          <span className="text-[9px] font-bold text-emerald-300 uppercase tracking-widest block font-mono">TOTAL PROFIT</span>
                          <p className="text-md sm:text-lg font-black text-emerald-400 mt-1 font-mono">+{formatRupiahCompact(thirtyDayStats.totalKeuntungan)}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CHART CONTROLLER AREA */}
                  <div className="bg-white border border-blue-100 rounded-[2.5rem] p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                        <h3 className="text-sm font-black text-blue-950 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-blue-600" />
                          Grafik Perkembangan Penjualan & Laba
                        </h3>
                        <div className="flex items-center gap-4 text-xs font-bold">
                          <span className="flex items-center gap-2 text-slate-600">
                            <span className="w-3 h-3 rounded-full bg-blue-600" />
                            Omset (Kotor)
                          </span>
                          <span className="flex items-center gap-2 text-slate-600">
                            <span className="w-3 h-3 rounded-full bg-emerald-500" />
                            Laba Bersih (Nett)
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 mb-6 font-semibold">
                        Rincian harian omset dan laba bersih 30 hari terakhir. Arahkan kursor pada grafik untuk info instan harian.
                      </p>
                    </div>

                    <div className="h-72 w-full mt-2">
                      {thirtyDayDailyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={thirtyDayDailyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorRedesignedOmset" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25}/>
                                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01}/>
                              </linearGradient>
                              <linearGradient id="colorRedesignedLaba" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0f2fe" />
                            <XAxis 
                              dataKey="date" 
                              tick={{ fontSize: 9, fill: '#1e40af', fontWeight: 700 }} 
                              axisLine={false} 
                              tickLine={false} 
                              dy={8}
                            />
                            <YAxis 
                              tick={{ fontSize: 9, fill: '#1e40af', fontWeight: 700 }} 
                              axisLine={false} 
                              tickLine={false} 
                              tickFormatter={(val) => formatRupiahCompact(val)}
                              dx={-8}
                            />
                            <Tooltip content={<CustomChartTooltip />} />
                            <Area 
                              type="monotone" 
                              dataKey="omset" 
                              stroke="#2563eb" 
                              strokeWidth={3}
                              fillOpacity={1} 
                              fill="url(#colorRedesignedOmset)" 
                              name="Omset" 
                            />
                            <Area 
                              type="monotone" 
                              dataKey="keuntungan" 
                              stroke="#10b981" 
                              strokeWidth={3}
                              fillOpacity={1} 
                              fill="url(#colorRedesignedLaba)" 
                              name="Laba Bersih" 
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center border border-dashed border-blue-200 rounded-2xl bg-blue-50/20">
                          <p className="text-xs text-blue-400 font-bold font-mono">Belum ada transaksi dalam 30 hari terakhir</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* INSIGHTS BENTO GRID (Fluid rounded pebble layouts) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Busiest Day */}
                    <div className="bg-white border border-blue-100 rounded-[2.5rem_1.5rem_2rem_1.5rem] p-6 shadow-sm">
                      <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 font-mono mb-4 flex items-center gap-2">
                        <CalendarDays className="w-5 h-5 text-blue-600" />
                        HARI TERRAMAI (30 HARI TERAKHIR)
                      </h3>
                      {thirtyDayDailyData.length > 0 ? (() => {
                        const busiest = [...thirtyDayDailyData].sort((a,b) => b.count - a.count)[0];
                        return (
                          <div className="space-y-4">
                            <div className="text-center p-5 bg-gradient-to-br from-blue-50 to-cyan-50/40 rounded-2xl border border-blue-100">
                              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest block font-mono">
                                {formatIndonesianShortDate(busiest.rawDate || busiest.date)}
                              </p>
                              <p className="text-4xl font-black text-blue-950 mt-1 font-mono tracking-tight">{busiest.count}</p>
                              <p className="text-xs font-bold text-blue-700 mt-0.5">Transaksi Tercatat</p>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500 px-1 font-semibold">
                              <span>Total Perolehan Omset:</span>
                              <strong className="text-blue-950 font-mono font-bold">{formatRupiah(busiest.omset)}</strong>
                            </div>
                          </div>
                        );
                      })() : (
                        <p className="text-xs text-slate-400 text-center py-8">Belum ada data transaksi harian.</p>
                      )}
                    </div>

                    {/* Weekday Stats */}
                    <div className="bg-white border border-blue-100 rounded-[1.5rem_2.5rem_1.5rem_2rem] p-6 shadow-sm">
                      <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 font-mono mb-3 flex items-center gap-2">
                        <Coins className="w-5 h-5 text-emerald-500" />
                        DISTRIBUSI TRANSAKSI MINGGUAN
                      </h3>
                      <p className="text-[10px] text-slate-400 mb-4 font-semibold leading-normal">
                        Frekuensi kepadatan transaksi kotor Anda berdasarkan nama hari dalam 30 hari ini.
                      </p>
                      
                      <div className="space-y-3.5">
                        {weekdayStats.map((item, idx) => {
                          const maxCount = Math.max(...weekdayStats.map(w => w.count), 1);
                          const percentage = (item.count / maxCount) * 100;
                          return (
                            <div key={item.name} className="space-y-1">
                              <div className="flex justify-between items-center text-[11px] font-semibold">
                                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`} />
                                  {item.name}
                                </span>
                                <div className="flex items-center gap-2 text-[10px] font-mono">
                                  <span className="font-bold text-slate-950">{item.count} Trx</span>
                                  <span className="text-blue-500 font-extrabold">({formatRupiahCompact(item.omset)})</span>
                                </div>
                              </div>
                              <div className="w-full h-2 bg-blue-50 rounded-full overflow-hidden border border-blue-100/40">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                                  className={`h-full rounded-full ${
                                    idx === 0 
                                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500' 
                                      : 'bg-blue-350/70'
                                  }`}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: INPUT FORM */}
              {activeTab === 'form' && (
                <motion.div
                  key="tab-form"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                >
                  <section id="input-section-card" className="bg-white border border-blue-100 rounded-[2.5rem_2rem_3rem_1.5rem] p-6 sm:p-8 space-y-6 shadow-sm relative overflow-hidden">
                    {/* Top strip accent */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-700 to-cyan-500" />

                    <div className="flex items-center justify-between border-b border-blue-50 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-2xs">
                          <Plus className="w-5 h-5 stroke-[2.5]" />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-blue-950 tracking-tight">
                            {editingId ? 'Ubah Baris Catatan Kas' : 'Rekam Transaksi Baru'}
                          </h3>
                          <p className="text-[10px] text-slate-400 font-semibold">Input rincian biaya pokok modal dan harga jual konsumen.</p>
                        </div>
                      </div>
                      <div className="text-[10px] font-mono font-extrabold bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-xl">
                        TANGGAL KERJA: {activeDate}
                      </div>
                    </div>

                    <form onSubmit={handlePreSave} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        
                        {/* Media / Metode */}
                        <div className="flex flex-col space-y-2">
                          <label className="text-[10px] font-black text-blue-900 tracking-wider uppercase flex items-center gap-1.5 font-mono">
                            <Wallet className="w-4 h-4 text-blue-600" />
                            Media / Akun Metode
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="cth: Cash, BCA, DANA"
                            list="suggestions-list-redesigned"
                            value={media}
                            onChange={(e) => setMedia(e.target.value)}
                            className="w-full text-slate-800 font-extrabold px-4 py-3.5 rounded-xl border border-blue-100 bg-blue-50/20 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-xs"
                          />
                          <datalist id="suggestions-list-redesigned">
                            {quickMediaSuggestions.map(s => <option key={s} value={s} />)}
                          </datalist>
                        </div>

                        {/* Pelanggan */}
                        <div className="flex flex-col space-y-2">
                          <label className="text-[10px] font-black text-blue-900 tracking-wider uppercase flex items-center gap-1.5 font-mono">
                            <User className="w-4 h-4 text-blue-600" />
                            Nama Pelanggan / Rincian Token
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="cth: Akbar Setyawan / Token 50rb"
                            value={customer}
                            onChange={(e) => setCustomer(e.target.value)}
                            className="w-full text-slate-800 font-extrabold px-4 py-3.5 rounded-xl border border-blue-100 bg-blue-50/20 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-xs"
                          />
                        </div>

                        {/* Modal */}
                        <div className="flex flex-col space-y-2">
                          <label className="text-[10px] font-black text-blue-900 tracking-wider uppercase flex items-center justify-between font-mono">
                            <span className="flex items-center gap-1.5">
                              <Coins className="w-4 h-4 text-blue-500" />
                              Biaya Modal Pokok (Beli)
                            </span>
                            <button
                              type="button"
                              onClick={() => openCalculator('modal')}
                              className="text-[10px] text-blue-600 hover:text-blue-800 font-black flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <LucideCalculator className="w-3.5 h-3.5" />
                              Hitung
                            </button>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              placeholder="0"
                              value={modalInput}
                              onChange={handleModalChange}
                              className="w-full text-slate-800 font-mono font-black pl-12 pr-12 py-3.5 rounded-xl border border-blue-100 bg-blue-50/20 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-left transition-all text-xs"
                            />
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 font-sans">
                              Rp
                            </span>
                            <button
                              type="button"
                              onClick={() => openCalculator('modal')}
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-white hover:bg-blue-50 text-blue-500 hover:text-blue-700 flex items-center justify-center transition-all cursor-pointer shadow-2xs border border-blue-100"
                              title="Buka Kalkulator"
                            >
                              <LucideCalculator className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Harga Jual */}
                        <div className="flex flex-col space-y-2">
                          <label className="text-[10px] font-black text-blue-900 tracking-wider uppercase flex items-center justify-between font-mono">
                            <span className="flex items-center gap-1.5">
                              <TrendingUp className="w-4 h-4 text-emerald-500" />
                              Harga Jual Konsumen (Omset)
                            </span>
                            <button
                              type="button"
                              onClick={() => openCalculator('harga')}
                              className="text-[10px] text-blue-600 hover:text-blue-800 font-black flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <LucideCalculator className="w-3.5 h-3.5" />
                              Hitung
                            </button>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              placeholder="0"
                              value={hargaInput}
                              onChange={handleHargaChange}
                              className="w-full text-slate-800 font-mono font-black pl-12 pr-12 py-3.5 rounded-xl border border-blue-100 bg-blue-50/20 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-left transition-all text-xs"
                            />
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-600 font-sans">
                              Rp
                            </span>
                            <button
                              type="button"
                              onClick={() => openCalculator('harga')}
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-white hover:bg-blue-50 text-blue-500 hover:text-blue-700 flex items-center justify-center transition-all cursor-pointer shadow-2xs border border-blue-100"
                              title="Buka Kalkulator"
                            >
                              <LucideCalculator className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* QUICK CHIP OPTIONS */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-mono font-bold tracking-wider uppercase block">
                            Pilihan Metode Terpopuler:
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowManageMediaModal(true)}
                            className="text-[10px] font-black text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer hover:underline transition-colors font-sans"
                          >
                            <Edit3 className="w-3 h-3 stroke-[2.5]" />
                            <span>Kelola Akun Media</span>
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
                              className={`px-3.5 py-2 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all flex items-center gap-2 ${
                                media.toLowerCase() === chip.name.toLowerCase()
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs scale-102'
                                  : `${chip.bg}`
                              }`}
                            >
                              <div className={`w-1.5 h-1.5 rounded-full ${media.toLowerCase() === chip.name.toLowerCase() ? 'bg-white' : 'bg-blue-500 opacity-60'}`} />
                              <span>{chip.name}</span>
                            </button>
                          ))}
                          {mediaChips.length === 0 && (
                            <div className="text-xs text-slate-400 italic py-2 bg-blue-50/30 border border-dashed border-blue-200 px-3 rounded-xl w-full text-center font-semibold">
                              Belum ada pilihan media aktif. Klik "Kelola Akun Media" untuk menambahkan.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* FORM FOOTER TRIGGER */}
                      <div className="pt-5 border-t border-blue-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-wider uppercase px-8 py-4 rounded-2xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-600/10 active:scale-98"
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
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold tracking-wider uppercase px-5 py-4 rounded-2xl transition-colors cursor-pointer"
                            >
                              Batal
                            </button>
                          )}
                        </div>

                        {/* Real-time calculated preview box */}
                        {(media || customer || modalInput || hargaInput) && (
                          <div className="bg-blue-50/75 border border-blue-100 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs font-mono shrink-0">
                            <div className="space-y-0.5">
                              <span className="text-[9px] text-blue-400 block font-bold">PREVIEW PROFIT INSTAN</span>
                              <div className="text-blue-950">
                                Laba Bersih:{' '}
                                <span className={`font-black ${liveKeuntunganNum >= 0 ? 'text-emerald-700' : 'text-rose-500'}`}>
                                  {liveKeuntunganNum >= 0 ? '+' : ''}{formatRupiah(liveKeuntunganNum)}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                    </form>
                  </section>
                </motion.div>
              )}

              {/* TAB 3: REPORTING SHEET & FILTERS (Laporan) */}
              {activeTab === 'dashboard' && (
                <motion.div
                  key="tab-dashboard"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  className="space-y-6"
                >
                  
                  {/* BENTO STATS CARDS */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    {/* STATS 1: MODAL */}
                    <div className="bg-white border border-blue-100 rounded-[2rem_1.5rem_2rem_1.5rem] p-6 space-y-2 shadow-xs hover:shadow-sm transition-all relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-400 tracking-wider font-mono block animate-pulse">MODAL KAS BELANJA</span>
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Coins className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-lg sm:text-xl font-black font-mono text-blue-950 tracking-tight">
                          {formatRupiah(activeTotalModal)}
                        </p>
                        <p className="text-[9px] text-slate-400 font-semibold">Beban total modal dari {dateEntries.length} transaksi</p>
                      </div>
                    </div>

                    {/* STATS 2: OMSET */}
                    <div className="bg-white border border-blue-100 rounded-[1.5rem_2rem_1.5rem_2rem] p-6 space-y-2 shadow-xs hover:shadow-sm transition-all relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-xl pointer-events-none" />
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-400 tracking-wider font-mono block animate-pulse">OMSET PENJUALAN</span>
                        <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                          <TrendingUp className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-lg sm:text-xl font-black font-mono text-blue-950 tracking-tight">
                          {formatRupiah(activeTotalHarga)}
                        </p>
                        <p className="text-[9px] text-slate-400 font-semibold">Omset kotor yang terkumpul hari ini</p>
                      </div>
                    </div>

                    {/* STATS 3: LABA NETT */}
                    <div className={`border rounded-[1.5rem_1.5rem_2.5rem_2rem] p-6 space-y-2 shadow-xs hover:shadow-sm transition-all relative overflow-hidden ${
                      activeTotalKeuntungan >= 0 
                        ? 'bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 text-emerald-950' 
                        : 'bg-gradient-to-br from-rose-500/10 to-rose-500/5 border-rose-500/20 text-rose-950'
                    }`}>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black tracking-wider font-mono block text-blue-950">LABA BERSIH HARIAN</span>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[10px] font-black ${
                          activeTotalKeuntungan >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {profitMarginPercentage}%
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-lg sm:text-xl font-black font-mono tracking-tight text-blue-950">
                          {activeTotalKeuntungan >= 0 ? '+' : ''}{formatRupiah(activeTotalKeuntungan)}
                        </p>
                        <p className="text-[9px] text-blue-800/80 font-semibold">Profit bersih siap dicairkan kasir</p>
                      </div>
                    </div>

                  </div>

                  {/* LIVE TABLE FILTER CONSOLE */}
                  <div className="bg-white rounded-[2rem] border border-blue-100 shadow-sm p-6 space-y-5">
                    
                    {/* Searching & Filter control headers */}
                    <div className="space-y-3.5 pb-4 border-b border-blue-50">
                      
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-blue-400" />
                        <input
                          type="text"
                          placeholder="Cari nama pelanggan, nominal, atau nama akun media..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full text-slate-700 bg-blue-50/20 hover:bg-blue-50 border border-blue-100 pl-11 pr-4 py-3 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100/50 transition-all font-semibold"
                        />
                        {searchQuery && (
                          <button 
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-600 bg-blue-100 rounded-full p-0.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Dynamic filters based on media */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none w-full md:w-auto">
                          <span className="text-[10px] text-blue-400 font-extrabold font-mono uppercase tracking-wider shrink-0">Filter Media:</span>
                          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
                            <button
                              onClick={() => setSelectedMediaFilter('All')}
                              className={`px-3.5 py-2 rounded-xl text-[10px] font-black cursor-pointer transition-all shrink-0 border ${
                                selectedMediaFilter === 'All'
                                  ? 'bg-blue-700 text-white border-blue-700'
                                  : 'bg-white text-slate-500 border-slate-100 hover:bg-blue-50/50'
                              }`}
                            >
                              Semua
                            </button>
                            {distinctMediasInActiveDate.map(m => (
                              <button
                                key={m}
                                onClick={() => setSelectedMediaFilter(m)}
                                className={`px-3.5 py-2 rounded-xl text-[10px] font-black cursor-pointer transition-all border shrink-0 ${
                                  selectedMediaFilter.toLowerCase() === m.toLowerCase()
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-slate-650 border-blue-100 hover:bg-blue-50/50'
                                }`}
                              >
                                {m}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Sorter */}
                        <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
                          <span className="text-[10px] text-blue-400 font-extrabold font-mono uppercase tracking-wider">Urutkan:</span>
                          <div className="flex bg-blue-50/70 p-1 rounded-xl border border-blue-100 shadow-3xs">
                            <button
                              type="button"
                              onClick={() => {
                                setSortBy('terbaru');
                                triggerToast('Urutan: Transaksi terbaru di atas', 'info');
                              }}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                                sortBy === 'terbaru'
                                  ? 'bg-white text-blue-950 shadow-2xs'
                                  : 'text-slate-500 hover:text-slate-850'
                              }`}
                            >
                              <span>Terbaru</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSortBy('terlama');
                                triggerToast('Urutan: Transaksi terlama di atas', 'info');
                              }}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                                sortBy === 'terlama'
                                  ? 'bg-white text-blue-950 shadow-2xs'
                                  : 'text-slate-500 hover:text-slate-850'
                              }`}
                            >
                              <span>Terlama</span>
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* TABLE PRESENTATION AREA */}
                    {dateEntries.length === 0 ? (
                      <div className="py-16 text-center space-y-4">
                        <div className="w-16 h-16 bg-blue-50 text-blue-500 border border-blue-100 rounded-3xl flex items-center justify-center mx-auto shadow-2xs">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div className="space-y-1.5 max-w-sm mx-auto">
                          <h5 className="text-blue-950 font-black text-sm">
                            Halaman Transaksi Kosong
                          </h5>
                          <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                            Belum ada satupun baris catatan kas yang terdaftar pada tanggal <span className="font-bold text-blue-700">{activeDate}</span>.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('form')}
                          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 px-6 rounded-xl cursor-pointer transition-all shadow-sm"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Mulai Catat Transaksi</span>
                        </button>
                      </div>
                    ) : activeEntriesFiltered.length === 0 ? (
                      <div className="py-12 text-center space-y-3">
                        <HelpCircle className="w-10 h-10 text-blue-300 mx-auto" />
                        <p className="text-xs text-slate-400 font-mono">
                          Pencarian "{searchQuery || selectedMediaFilter}" tidak membuahkan hasil.
                        </p>
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedMediaFilter('All');
                          }}
                          className="text-xs text-blue-600 font-extrabold hover:underline cursor-pointer"
                        >
                          Setel Ulang Filter
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        
                        {/* DESKTOP MODE TABLE VIEW */}
                        <div className="hidden md:block border border-blue-100 rounded-2xl overflow-hidden">
                          <table className="w-full text-left text-xs text-slate-700 border-collapse table-auto">
                            <thead>
                              <tr className="bg-blue-50/50 text-blue-900 font-black border-b border-blue-100 text-[10px] tracking-wider uppercase font-mono">
                                <th className="px-4 py-4 text-center w-12 border-r border-blue-100/60">No</th>
                                <th className="px-5 py-4 border-r border-blue-100/60">Metode Akun</th>
                                <th className="px-5 py-4 border-r border-blue-100/60">Nama Pelanggan</th>
                                <th className="px-4 py-4 text-right border-r border-blue-100/60">Beli (Modal)</th>
                                <th className="px-4 py-4 text-right border-r border-blue-100/60">Harga Jual</th>
                                <th className="px-4 py-4 text-right border-r border-blue-100/60">Laba Bersih</th>
                                <th className="px-4 py-4 text-center w-28">Aksi</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-100/50 font-mono text-[11px] bg-white">
                              {activeEntriesFiltered.map((item, index) => {
                                const profitPositive = item.keuntungan >= 0;
                                return (
                                  <tr key={item.id} className="hover:bg-blue-50/20 transition-colors">
                                    <td className="px-4 py-4 text-center text-blue-400 font-extrabold border-r border-blue-100/40">
                                      {index + 1}
                                    </td>
                                    <td className="px-5 py-4 border-r border-blue-100/40 font-sans">
                                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black border ${getMediaBadgeStyle(item.media)}`}>
                                        <span className="w-1 h-1 rounded-full bg-current" />
                                        {item.media}
                                      </span>
                                    </td>
                                    <td className="px-5 py-4 font-sans font-bold text-slate-800 border-r border-blue-100/40">
                                      {item.customer}
                                    </td>
                                    <td className="px-4 py-4 text-right text-slate-400 border-r border-blue-100/40">
                                      {formatRupiah(item.modal)}
                                    </td>
                                    <td className="px-4 py-4 text-right font-bold text-slate-800 border-r border-blue-100/40">
                                      {formatRupiah(item.harga)}
                                    </td>
                                    <td className={`px-4 py-4 text-right font-black border-r border-blue-100/40 ${profitPositive ? 'text-emerald-700 bg-emerald-500/5' : 'text-rose-650 bg-rose-500/5'}`}>
                                      {profitPositive ? '+' : ''}{formatRupiah(item.keuntungan)}
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                      <div className="flex items-center justify-center gap-3 text-[10px] font-black uppercase font-sans">
                                        <button
                                          onClick={() => startEditFlow(item)}
                                          className="text-blue-600 hover:text-blue-900 cursor-pointer p-1 rounded hover:bg-blue-100/50"
                                          title="Ubah baris"
                                        >
                                          Edit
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

                        {/* MOBILE MODE CARD VIEW */}
                        <div className="block md:hidden space-y-4">
                          {activeEntriesFiltered.map((item, index) => {
                            const profitPositive = item.keuntungan >= 0;
                            return (
                              <div 
                                key={item.id} 
                                className="bg-white border border-blue-100/80 rounded-2xl p-5 space-y-4 transition-all relative overflow-hidden shadow-xs"
                              >
                                <div className={`absolute top-0 left-0 w-1.5 h-full ${profitPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />

                                <div className="flex items-start justify-between">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-blue-400 text-[10px] font-bold font-mono">#{index + 1}</span>
                                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[9px] font-black border ${getMediaBadgeStyle(item.media)}`}>
                                        {item.media}
                                      </span>
                                    </div>
                                    <h4 className="text-sm font-extrabold text-slate-850 tracking-tight leading-snug">
                                      {item.customer}
                                    </h4>
                                  </div>

                                  <div className={`text-right px-2.5 py-1.5 rounded-xl border ${profitPositive ? 'bg-emerald-50 border-emerald-200 text-emerald-850' : 'bg-rose-50 border-rose-200 text-rose-850'}`}>
                                    <span className="text-[8px] block uppercase font-bold tracking-wider opacity-65">Profit</span>
                                    <span className="text-xs font-black font-mono">
                                      {profitPositive ? '+' : ''}{formatRupiah(item.keuntungan)}
                                    </span>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 bg-blue-50/50 border border-blue-100/50 rounded-xl p-3 font-mono text-[11px] text-slate-500">
                                  <div>
                                    <span className="text-[9px] font-bold text-blue-400 block tracking-wider font-sans mb-0.5">MODAL (BELI)</span>
                                    <span className="font-semibold text-slate-700">{formatRupiah(item.modal)}</span>
                                  </div>
                                  <div>
                                    <span className="text-[9px] font-bold text-blue-400 block tracking-wider font-sans mb-0.5">OMSET (JUAL)</span>
                                    <span className="font-extrabold text-slate-850">{formatRupiah(item.harga)}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 pt-1 border-t border-blue-50">
                                  <button
                                    onClick={() => startEditFlow(item)}
                                    className="flex-1 bg-white hover:bg-blue-50 border border-blue-100 text-blue-700 font-extrabold text-xs py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Ubah</span>
                                  </button>
                                  <button
                                    onClick={() => handlePreDelete(item.id, item.customer, item.media)}
                                    className="flex-1 bg-white hover:bg-rose-50 border border-blue-100 text-rose-650 font-extrabold text-xs py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
                </motion.div>
              )}

              {/* TAB 4: CALCULATOR SALDO MEDIA */}
              {activeTab === 'kalkulator' && (
                <motion.div
                  key="tab-kalkulator"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  className="col-span-12"
                >
                  <MenuKalkulator 
                    mediaChips={mediaChips} 
                    onOpenSettings={() => setShowManageMediaModal(true)}
                    triggerToast={triggerToast} 
                    activeDate={activeDate}
                  />
                </motion.div>
              )}

            </AnimatePresence>
          </div>

        </div>

      </main>

      {/* ─────────────────────────── FOOTER (WAVY DESIGN) ─────────────────────────── */}
      <footer className="relative max-w-6xl mx-auto mt-20 pt-12 pb-14 border-t border-blue-100 text-center select-none overflow-hidden">
        {/* Decorative tiny wave shape */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-3 bg-gradient-to-r from-blue-500/30 to-cyan-400/30 rounded-b-full blur-xs" />
        
        <div className="text-[10px] tracking-widest font-mono text-blue-450 uppercase space-y-1">
          <p className="font-extrabold">Buku Keuangan Pro &bull; Liquid Wave Blue & White Layout</p>
          <p className="text-slate-400">Client-Side Encrypted Cache Persistence &bull; Crafted for Precision</p>
        </div>
      </footer>

      {/* ─────────────────────────── MODALS & POPUPS ─────────────────────────── */}
      
      {/* 1. SAVE CONFIRMATION DIALOG MODAL */}
      <AnimatePresence>
        {showSaveModal && saveDraftData && (
          <div className="fixed inset-0 bg-blue-950/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => { setShowSaveModal(false); setSaveDraftData(null); }} />
            <motion.div 
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-white rounded-[2.5rem] border border-blue-100 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5 relative z-10"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-black uppercase">
                    PROSES VALIDASI BARIS
                  </span>
                  <h4 className="text-base font-black text-blue-950 tracking-tight">
                    Simpan Catatan ke Buku Kas?
                  </h4>
                </div>
                <button 
                  onClick={() => {
                    setShowSaveModal(false);
                    setSaveDraftData(null);
                  }} 
                  className="text-slate-400 hover:text-slate-700 bg-blue-50 p-2 rounded-xl cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-blue-50/50 rounded-2xl p-4 space-y-3 font-mono text-xs text-slate-600 border border-blue-100/60">
                <div className="flex justify-between border-b border-dashed border-blue-100 pb-2">
                  <span>Lembar Kerja:</span>
                  <strong className="text-blue-950">{activeDate}</strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-blue-100 pb-2">
                  <span>Akun Media:</span>
                  <strong className="text-blue-800 font-bold">{saveDraftData.media}</strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-blue-100 pb-2 font-sans">
                  <span className="font-mono">Nama Pelanggan:</span>
                  <strong className="text-blue-950 font-extrabold">{saveDraftData.customer}</strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-blue-100 pb-2">
                  <span>Modal Belanja:</span>
                  <strong className="text-slate-700">{formatRupiah(saveDraftData.modal)}</strong>
                </div>
                <div className="flex justify-between border-b border-dashed border-blue-100 pb-2">
                  <span>Omset Harga Jual:</span>
                  <strong className="text-blue-950 font-black">{formatRupiah(saveDraftData.harga)}</strong>
                </div>
                <div className="flex justify-between pt-1">
                  <span>Laba Bersih Harian:</span>
                  <strong className={saveDraftData.harga - saveDraftData.modal >= 0 ? 'text-emerald-600 font-black text-sm' : 'text-rose-600 font-black text-sm'}>
                    {saveDraftData.harga - saveDraftData.modal >= 0 ? '+' : ''}{formatRupiah(saveDraftData.harga - saveDraftData.modal)}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={executeConfirmedSave}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3.5 rounded-2xl transition-all cursor-pointer text-center shadow-md shadow-blue-600/10"
                >
                  Ya, Rekam Data
                </button>
                <button
                  onClick={() => {
                    setShowSaveModal(false);
                    setSaveDraftData(null);
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-3.5 rounded-2xl transition-colors cursor-pointer text-center"
                >
                  Ubah Kembali
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. DELETE ROW DIALOG MODAL */}
      <AnimatePresence>
        {showDeleteModal && deleteTargetDetails && (
          <div className="fixed inset-0 bg-blue-950/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => { setShowDeleteModal(false); setDeleteTargetId(null); setDeleteTargetDetails(null); }} />
            <motion.div 
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-white rounded-[2rem] border border-blue-100 shadow-2xl max-w-sm w-full p-6 space-y-4 relative z-10"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-650 flex items-center justify-center shrink-0 border border-rose-100">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-slate-900">
                    Hapus Baris Transaksi?
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    Tindakan ini akan menghapus permanen rincian transaksi milik <strong className="text-slate-700">{deleteTargetDetails.customer}</strong> ({deleteTargetDetails.media}) dari tanggal {activeDate}.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={executeConfirmedDelete}
                  className="flex-1 bg-rose-650 hover:bg-rose-700 text-white text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer text-center"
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

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. WIPE DATABASE DIALOG MODAL */}
      <AnimatePresence>
        {showWipeModal && (
          <div className="fixed inset-0 bg-blue-950/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => setShowWipeModal(false)} />
            <motion.div 
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-white rounded-[2rem] border border-blue-100 shadow-2xl max-w-sm w-full p-6 space-y-4 relative z-10"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-605 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-slate-900">
                    KOSONGKAN SELURUH DATABASE?
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                    Semua transaksi kas harian dan folder arsip yang tersimpan di memori perangkat ini akan dihapus permanen secara total. Tindakan ini tidak dapat dibatalkan!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={executeConfirmedDatabaseWipe}
                  className="flex-1 bg-rose-650 hover:bg-rose-700 text-white text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer text-center"
                >
                  Ya, Kosongkan Semua
                </button>
                <button
                  onClick={() => setShowWipeModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer text-center"
                >
                  Batal
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. MEDIA MANAGEMENT OVERLAY */}
      <AnimatePresence>
        {showManageMediaModal && (
          <div className="fixed inset-0 bg-blue-950/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0" onClick={() => { setShowManageMediaModal(false); setEditingChipIndex(null); setMediaChipToDelete(null); }} />
            <motion.div 
              initial={{ y: 25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 25, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="bg-white rounded-[2.5rem] border border-blue-100 shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden relative z-10"
            >
              
              {/* Modal Header */}
              <div className="p-6 pb-4 border-b border-blue-50 flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="text-base font-black text-blue-950 flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-blue-600" />
                    Kelola Opsi Media Transaksi
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    Atur daftar rekening, dompet digital, atau media pembukuan kas Anda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowManageMediaModal(false);
                    setEditingChipIndex(null);
                    setMediaChipToDelete(null);
                  }}
                  className="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-blue-400 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 space-y-6 overflow-y-auto flex-1 scrollbar-none">
                
                {/* Form Tambah Opsi Baru */}
                <form onSubmit={handleAddMediaChip} className="bg-blue-50/50 border border-blue-100/80 p-4 rounded-2xl space-y-3.5">
                  <h4 className="text-[10px] font-black text-blue-900 uppercase tracking-wider font-mono">
                    Tambah Metode Baru
                  </h4>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <input
                        type="text"
                        required
                        placeholder="cth: Bank Syariah, DANA Usaha"
                        value={newMediaName}
                        onChange={(e) => setNewMediaName(e.target.value)}
                        className="w-full text-slate-800 font-extrabold px-4 py-3 rounded-xl border border-blue-100 bg-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-xs"
                      />
                    </div>
                    
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shrink-0"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Tambah</span>
                    </button>
                  </div>

                  {/* Palette selection */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-blue-400 font-bold font-mono uppercase tracking-wider block">
                      Warna Preset Tampilan:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {CHIP_COLOR_PALETTES.map(p => {
                        const isSelected = selectedPaletteId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedPaletteId(p.id)}
                            title={p.name}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                              isSelected 
                                ? 'border-blue-600 ring-2 ring-blue-100 scale-105' 
                                : 'border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            <span className={`w-3.5 h-3.5 rounded-full ${p.dots}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </form>

                {/* Daftar Opsi Media Saat Ini */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black text-blue-900 uppercase tracking-wider font-mono">
                      DAFTAR MEDIA AKTIF ({mediaChips.length})
                    </h4>
                    {mediaChips.length > 0 && (
                      <span className="text-[9px] text-slate-400 italic font-semibold">
                        Klik tombol untuk mengedit nama / warna
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {mediaChips.map((chip, idx) => {
                      const isEditing = editingChipIndex === idx;
                      const isConfirmingDelete = mediaChipToDelete === idx;

                      if (isConfirmingDelete) {
                        return (
                          <div key={idx} className="flex items-center justify-between p-3.5 bg-rose-50 border border-rose-100 rounded-2xl animate-fade-in">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[11px] font-black text-rose-700">Yakin hapus "{chip.name}"?</span>
                              <span className="text-[9px] text-rose-500/85 font-semibold">Opsi ini tidak akan tampil sebagai preset input lagi.</span>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  handleDeleteMediaChip(idx);
                                  setMediaChipToDelete(null);
                                }}
                                className="px-3 py-1.5 bg-rose-650 hover:bg-rose-750 text-white rounded-lg text-[10px] font-black cursor-pointer transition-colors"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setMediaChipToDelete(null)}
                                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-lg text-[10px] font-black cursor-pointer transition-colors"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        );
                      }

                      if (isEditing) {
                        return (
                          <div key={idx} className="p-3 bg-blue-50/40 border border-blue-100 rounded-2xl space-y-3">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={editingChipName}
                                onChange={(e) => setEditingChipName(e.target.value)}
                                className="flex-1 text-slate-800 font-extrabold px-3 py-2 rounded-xl border border-blue-100 bg-white outline-none focus:border-blue-500 text-xs"
                                placeholder="Nama media"
                              />
                              <div className="flex gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateMediaChip(idx)}
                                  className="w-8 h-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                                  title="Simpan"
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

                            <div className="space-y-1">
                              <span className="text-[9px] text-blue-800/80 font-bold font-mono uppercase tracking-wider block">
                                Ubah Warna Preset:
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
                                          ? 'border-blue-600 ring-1 ring-blue-200 scale-105' 
                                          : 'border-slate-200 hover:border-slate-400'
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
                          className="flex items-center justify-between p-3.5 bg-white border border-slate-100 hover:border-blue-100 hover:bg-blue-50/10 rounded-2xl transition-all"
                        >
                          <span className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-black tracking-wide ${chip.bg}`}>
                            {chip.name}
                          </span>
                          
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingChipIndex(idx);
                                setEditingChipName(chip.name);
                                const matched = CHIP_COLOR_PALETTES.find(p => p.bg === chip.bg);
                                setEditingChipPaletteId(matched ? matched.id : 'blue-ocean');
                              }}
                              className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-blue-50 text-blue-500 hover:text-blue-800 flex items-center justify-center transition-all cursor-pointer"
                              title="Edit"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMediaChipToDelete(idx);
                              }}
                              className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-rose-50 text-rose-400 hover:text-rose-600 flex items-center justify-center transition-all cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {mediaChips.length === 0 && (
                      <div className="text-center py-8 px-4 border-2 border-dashed border-blue-100 bg-blue-50/20 rounded-2xl">
                        <Wallet className="w-8 h-8 text-blue-300 mx-auto mb-2" />
                        <p className="text-xs text-blue-400 font-bold">Belum ada akun media terdaftar</p>
                        <p className="text-[10px] text-slate-400 mt-1">Silakan tambahkan opsi pembayaran baru di atas.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-blue-50/50 border-t border-blue-50 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowManageMediaModal(false);
                    setEditingChipIndex(null);
                    setMediaChipToDelete(null);
                  }}
                  className="bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs py-3 px-6 rounded-xl transition-colors cursor-pointer"
                >
                  Selesai
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. FLOATING INTEGRATED GENERAL CALCULATOR */}
      <Calculator 
        isOpen={isCalculatorOpen} 
        onClose={() => setIsCalculatorOpen(false)}
        initialValue={calculatorInitialValue}
        onApply={handleCalculatorApply}
        targetLabel={calculatorTargetField === 'modal' ? 'Harga Modal Beli' : calculatorTargetField === 'harga' ? 'Harga Jual Konsumen' : undefined}
      />

    </div>
  );
}
