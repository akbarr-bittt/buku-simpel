import React, { useState, useEffect, useMemo } from 'react';
import { 
  Wallet, 
  Coins, 
  HelpCircle, 
  RotateCcw, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp, 
  PlusCircle, 
  Calculator as CalcIcon,
  Trash2,
  FileText
} from 'lucide-react';
import { motion } from 'motion/react';
import { formatNumberWithDots, parseDotsToNumber } from '../utils/format';
import { MediaChip } from '../App';

interface MenuKalkulatorProps {
  mediaChips: MediaChip[];
  onOpenSettings: () => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'danger') => void;
  activeDate: string;
}

export default function MenuKalkulator({
  mediaChips,
  onOpenSettings,
  triggerToast,
  activeDate
}: MenuKalkulatorProps) {
  // 1. Derive list of media names, ensuring "Cash" is always first and unique
  const mediaNames = useMemo(() => {
    const rawNames = mediaChips.map(chip => chip.name.trim()).filter(Boolean);
    const uniqueNames = new Set<string>();
    
    // "Cash" is always at the top
    uniqueNames.add("Cash");
    
    rawNames.forEach(name => {
      if (name.toLowerCase() !== "cash") {
        uniqueNames.add(name);
      }
    });
    
    return Array.from(uniqueNames);
  }, [mediaChips]);

  // 2. Load stored calculator inputs from localStorage
  const [values, setValues] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('buku_keuangan_v3_calculator_values');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to parse calculator values from localStorage', e);
    }
    return {};
  });

  // 3. Save to localStorage when values change
  useEffect(() => {
    try {
      localStorage.setItem('buku_keuangan_v3_calculator_values', JSON.stringify(values));
    } catch (e) {
      console.error('Failed to save calculator values to localStorage', e);
    }
  }, [values]);

  // 4. Input change handler with automated dot formatting
  const handleInputChange = (mediaName: string, text: string) => {
    // Strip non-digits
    const cleanStr = text.replace(/\D/g, '');
    
    setValues(prev => {
      const next = { ...prev };
      if (!cleanStr) {
        delete next[mediaName];
      } else {
        next[mediaName] = formatNumberWithDots(cleanStr);
      }
      return next;
    });
  };

  // 5. Calculations
  const MODAL_TETAP = 20000000; // 20.000.000 fixed capital

  const total = useMemo(() => {
    return mediaNames.reduce((sum, name) => {
      const formattedVal = values[name] || '';
      const num = parseDotsToNumber(formattedVal);
      return sum + num;
    }, 0);
  }, [mediaNames, values]);

  const laba = useMemo(() => {
    return total - MODAL_TETAP;
  }, [total]);

  // 6. Reset action
  const handleReset = () => {
    if (window.confirm('Apakah Anda yakin ingin mengosongkan seluruh input nominal kalkulator ini?')) {
      setValues({});
      triggerToast('Seluruh nominal kalkulator telah dikosongkan.', 'info');
    }
  };

  // Report generation
  const handleGenerateReport = () => {
    const lines = [
      `Tanggal: ${activeDate}🗓️`,
      "",
      ...mediaNames.map(name => `${name} = ${values[name] || '0'}`),
      "",
      `Total = ${formatNumberWithDots(total.toString())}`
    ];
    
    navigator.clipboard.writeText(lines.join('\n'));
    triggerToast('Laporan berhasil disalin ke clipboard!', 'success');
  };

  // 7. Get background style for dynamic cards or matching accents
  const getMediaChipColor = (name: string) => {
    const chip = mediaChips.find(c => c && c.name && c.name.toLowerCase() === name.toLowerCase());
    if (chip && chip.bg) return chip.bg;
    if (name.toLowerCase() === 'cash') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    return 'bg-blue-50/60 text-blue-700 border-blue-200/50';
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* ─────────────────────────── HEADER CARD (WAVY COBALT COAT) ─────────────────────────── */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-950 text-white rounded-[2rem_1.5rem_3.5rem_2rem] p-6 sm:p-8 shadow-xl relative overflow-hidden"
      >
        {/* Wavy decorations */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none animate-pulse" />
        
        {/* Animated wave shape overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-4 opacity-15 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,0 C150,90 350,-40 500,75 C650,190 850,50 1000,10 C1150,-30 1200,50 1200,50 L1200,120 L0,120 Z" fill="#ffffff" />
          </svg>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md text-cyan-300 rounded-2xl flex items-center justify-center shadow-inner">
              <CalcIcon className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                <span>Kalkulator Saldo Seluruh Media</span>
                <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Auto-Sum</span>
              </h2>
              <p className="text-xs text-blue-200/80 max-w-xl">Sistem rekap saldo berjalan seluruh media rekening dan perhitungan laba bersih otomatis berdasarkan modal pokok tetap.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleGenerateReport}
              className="px-4 py-2.5 text-xs font-bold text-emerald-200 hover:text-white bg-emerald-500/20 hover:bg-emerald-500/40 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-emerald-400/30"
            >
              <FileText className="w-3.5 h-3.5" />
              Salin Laporan
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2.5 text-xs font-bold text-rose-200 hover:text-white bg-white/5 hover:bg-rose-500/20 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Input
            </button>
            <button
              onClick={onOpenSettings}
              className="px-4 py-2.5 text-xs font-bold text-cyan-100 hover:text-white bg-white/10 hover:bg-white/20 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border border-white/20 shadow-xs"
            >
              <Wallet className="w-3.5 h-3.5" />
              Kelola Media
            </button>
          </div>
        </div>
      </motion.div>

      {/* ─────────────────────────── REAL-TIME CALCULATIONS GRID (WAVY PEBBLES) ─────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* TOTAL DANA */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="bg-white border border-blue-100 rounded-[2rem_1.5rem_2.5rem_1.5rem] p-6.5 space-y-3 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-blue-400 tracking-wider font-mono block">TOTAL DANA GABUNGAN</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black shadow-2xs">
              ∑
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black font-mono text-blue-700 tracking-tight">
              Rp {total === 0 ? '0' : formatNumberWithDots(total.toString())}
            </p>
            <p className="text-[10px] text-slate-400 font-semibold">Jumlah saldo gabungan seluruh media aktif</p>
          </div>
        </motion.div>

        {/* MODAL ACUAN TETAP */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="bg-white border border-blue-100 rounded-[1.5rem_2rem_1.5rem_2.5rem] p-6.5 space-y-3 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-slate-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 tracking-wider font-mono block">MODAL TETAP ACUAN</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shadow-2xs">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black font-mono text-slate-700 tracking-tight">
              Rp {formatNumberWithDots(MODAL_TETAP.toString())}
            </p>
            <p className="text-[10px] text-slate-400 font-semibold">Nilai pokok modal yang harus dipertahankan</p>
          </div>
        </motion.div>

        {/* ESTIMASI LABA */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 300 }}
          className={`border rounded-[2rem_2.5rem_1.5rem_2rem] p-6.5 space-y-3 shadow-sm hover:shadow-md transition-all relative overflow-hidden ${
            laba >= 0 
              ? 'bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border-emerald-500/20' 
              : 'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-extrabold tracking-wider font-mono block ${laba >= 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
              ESTIMASI LABA BERSIH
            </span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-2xs ${laba >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
              {laba >= 0 ? <ArrowUpRight className="w-4.5 h-4.5 stroke-[2.5]" /> : <ArrowDownRight className="w-4.5 h-4.5 stroke-[2.5]" />}
            </div>
          </div>
          <div className="space-y-1">
            <p className={`text-2xl font-black font-mono tracking-tight ${laba >= 0 ? 'text-emerald-700' : 'text-slate-700'}`}>
              {laba < 0 ? '-' : ''}Rp {formatNumberWithDots(Math.abs(laba).toString())}
            </p>
            <p className={`text-[10px] font-semibold ${laba >= 0 ? 'text-emerald-600/90' : 'text-slate-400'}`}>
              {laba >= 0 
                ? 'Laba bersih sisa kas berjalan setelah dipotong modal' 
                : 'Belum menutup jumlah acuan modal pokok'}
            </p>
          </div>
        </motion.div>

      </div>

      {/* ─────────────────────────── MEDIA INPUTS LAYOUT ─────────────────────────── */}
      <div className="bg-white border border-blue-100 rounded-[2.5rem] p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
        {/* Soft waving back blob */}
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-50/50 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        <div>
          <h3 className="text-base font-extrabold text-blue-950 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            Daftar Nominal Per Rekening & Dompet Digital
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">Ketik sisa nominal pada masing-masing akun. Total & estimasi laba akan terkalkulasi secara instan.</p>
        </div>

        {/* Dynamic media forms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {mediaNames.map((name) => {
            const hasValue = !!values[name];
            const displayColor = getMediaChipColor(name);
            
            return (
              <div key={name} className="flex flex-col border border-blue-100 rounded-2xl overflow-hidden bg-white group focus-within:ring-4 focus-within:ring-blue-100/50 transition-all">
                <div className="flex items-center justify-between px-4 py-3 bg-blue-50/50 border-b border-blue-100">
                  <div className={`px-3 py-1 rounded-xl text-[10px] font-black border ${displayColor}`}>
                    {name}
                  </div>
                  {hasValue && (
                    <button
                      type="button"
                      onClick={() => setValues(prev => {
                        const next = { ...prev };
                        delete next[name];
                        return next;
                      })}
                      className="text-rose-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="relative flex">
                  <span className="pl-4 py-4 text-xs font-black text-slate-400 font-sans flex items-center">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={values[name] || ''}
                    onChange={(e) => handleInputChange(name, e.target.value)}
                    className="w-full text-slate-800 font-mono font-black pl-2 pr-4 py-4 outline-none text-sm transition-all"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Helpful Tips Card */}
        <div className="bg-blue-50/50 border border-blue-100/70 rounded-2xl p-4.5 flex gap-3">
          <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-[11px] text-blue-950/80 leading-relaxed font-semibold space-y-1">
            <p className="font-extrabold text-blue-900">Panduan Sinkronisasi:</p>
            <p>Formulir di atas berguna untuk menghitung sisa kas harian Anda secara mandiri di akhir shift/hari kerja. Data disimpan instan di memori <span className="font-mono text-xs font-bold text-blue-700">localStorage</span> sehingga aman dari re-load atau penutupan tab tidak sengaja.</p>
          </div>
        </div>

      </div>

    </div>
  );
}
