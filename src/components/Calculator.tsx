import React, { useState, useEffect } from 'react';
import { X, Delete, Copy, Check, Calculator as CalcIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatNumberWithDots } from '../utils/format';

interface CalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue?: string;
  onApply: (value: string) => void;
  targetLabel?: string;
}

export default function Calculator({
  isOpen,
  onClose,
  initialValue = '',
  onApply,
  targetLabel
}: CalculatorProps) {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');

  // Convert initial value to starting expression if provided
  useEffect(() => {
    if (isOpen) {
      if (initialValue) {
        // Remove dots or other formatting
        const cleanVal = initialValue.replace(/[^0-9]/g, '');
        if (cleanVal && cleanVal !== '0') {
          setExpression(cleanVal);
          setResult(cleanVal);
        } else {
          setExpression('');
          setResult('0');
        }
      } else {
        setExpression('');
        setResult('0');
      }
    }
  }, [isOpen, initialValue]);

  // Evaluate the expression safely
  const evaluateExpression = (expr: string): string => {
    try {
      // Replace visual x and ÷ with * and /
      let sanitized = expr.replace(/x/gi, '*').replace(/÷/g, '/');
      // Strip any potentially dangerous characters (only allow numbers, operators, dots, parenthesis, spaces)
      sanitized = sanitized.replace(/[^0-9+\-*/. ()]/g, '');
      
      if (!sanitized.trim()) return '0';

      // Evaluate safely
      const evalFunc = new Function(`return (${sanitized})`);
      const val = evalFunc();
      
      if (val === null || val === undefined || isNaN(val) || !isFinite(val)) {
        return '0';
      }
      
      // Round to prevent floating point issues like 0.1 + 0.2
      const rounded = Math.round(val * 1000) / 1000;
      return rounded.toString();
    } catch {
      return 'Error';
    }
  };

  const handleKeyPress = (key: string) => {
    if (key === 'C' || key === 'c') {
      setExpression('');
      setResult('0');
      return;
    }

    if (key === 'Backspace' || key === 'Delete' || key === 'Del') {
      if (expression.length > 0) {
        const nextExpr = expression.trimEnd();
        // If last char is an operator with spaces, remove all of it
        let newExpr = '';
        if (nextExpr.endsWith(' +') || nextExpr.endsWith(' -') || nextExpr.endsWith(' *') || nextExpr.endsWith(' /')) {
          newExpr = nextExpr.slice(0, -2);
        } else {
          newExpr = nextExpr.slice(0, -1);
        }
        setExpression(newExpr);
        const nextRes = evaluateExpression(newExpr);
        setResult(nextRes);
      }
      return;
    }

    if (key === '=') {
      if (result !== 'Error' && result !== '0') {
        setExpression(result);
      }
      return;
    }

    if (key === '000') {
      // Prevent leading operator issue
      if (!expression) return;
      const newExpr = expression + '000';
      setExpression(newExpr);
      setResult(evaluateExpression(newExpr));
      return;
    }

    // Operators
    if (['+', '-', '*', '/'].includes(key)) {
      let visualOp = key;
      if (key === '*') visualOp = ' x ';
      else if (key === '/') visualOp = ' ÷ ';
      else visualOp = ` ${key} `;

      // Avoid double operators
      const trimmed = expression.trim();
      if (trimmed.endsWith('+') || trimmed.endsWith('-') || trimmed.endsWith('x') || trimmed.endsWith('÷')) {
        // Replace last operator
        const parts = expression.split(' ');
        if (parts.length > 1) {
          parts[parts.length - 2] = key === '*' ? 'x' : key === '/' ? '÷' : key;
          setExpression(parts.join(' '));
        }
      } else {
        setExpression(expression + visualOp);
      }
      return;
    }

    // Number keys and dot
    if (/[0-9.]/.test(key)) {
      const newExpr = expression + key;
      setExpression(newExpr);
      setResult(evaluateExpression(newExpr));
    }
  };

  // Keyboard listener
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      
      if (key >= '0' && key <= '9') {
        handleKeyPress(key);
      } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        handleKeyPress(key);
      } else if (key === '.') {
        handleKeyPress('.');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleKeyPress('=');
      } else if (key === 'Backspace') {
        handleKeyPress('Backspace');
      } else if (key === 'Escape') {
        onClose();
      } else if (key === 'c' || key === 'C') {
        handleKeyPress('C');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, expression, result]);

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  const handleApplyClick = () => {
    if (result !== 'Error') {
      onApply(result);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-950/40 backdrop-blur-md">
          {/* Overlay click to close */}
          <div className="absolute inset-0" onClick={onClose} />
          
          <motion.div 
            initial={{ scale: 0.9, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 15, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="bg-white rounded-[2rem] shadow-2xl border border-blue-100 max-w-sm w-full overflow-hidden flex flex-col relative z-10"
          >
            {/* Top wave strip decorator */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-700 pointer-events-none" />

            {/* Header */}
            <div className="p-4 pt-5 bg-blue-50/50 border-b border-blue-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 shadow-sm">
                  <CalcIcon className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-blue-950 tracking-tight">Kalkulator Kasir</h3>
                  {targetLabel && (
                    <p className="text-[9px] text-blue-500 font-bold">Target input: <span className="text-blue-700">{targetLabel}</span></p>
                  )}
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white shadow-xs border border-blue-100 flex items-center justify-center text-blue-400 hover:text-blue-600 transition-all cursor-pointer hover:scale-105 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Display Screen */}
            <div className="p-6 bg-blue-950 text-white flex flex-col items-end justify-between min-h-[115px] select-all font-mono relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-800/20 to-transparent pointer-events-none" />
              {/* background morphing wave */}
              <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-blue-500/20 rounded-full blur-xl pointer-events-none" />
              
              <div className="text-[11px] text-blue-300/80 max-w-full truncate tracking-wide text-right mb-1.5 font-bold relative z-10">
                {expression || 'Mulai mengetik...'}
              </div>
              <div className="text-2xl font-black text-emerald-400 break-all w-full text-right flex items-center justify-end gap-1 relative z-10">
                <span className="text-xs text-blue-400 font-sans font-black">Rp</span>
                <span>{result === 'Error' ? 'Error' : formatNumberWithDots(result)}</span>
              </div>

              <div className="absolute left-4 bottom-4 flex gap-1 text-[8px] text-blue-400 relative z-10">
                <span className="bg-blue-900/60 border border-blue-800 px-1.5 py-0.5 rounded font-sans font-bold uppercase tracking-widest">Keyboard Aktif</span>
              </div>
            </div>

            {/* Helper Action Bar */}
            <div className="grid grid-cols-2 border-b border-blue-100 bg-blue-50/20">
              <button
                onClick={handleCopy}
                className="flex items-center justify-center gap-1.5 py-3.5 text-[10px] font-bold text-blue-700 hover:text-blue-900 hover:bg-blue-100/30 transition-all border-r border-blue-100 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Hasil
              </button>
              <button
                onClick={handleApplyClick}
                disabled={result === 'Error' || result === '0'}
                className="flex items-center justify-center gap-1.5 py-3.5 text-[10px] font-bold text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50/40 transition-all disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Terapkan Nilai
              </button>
            </div>

            {/* Calculator Keypad */}
            <div className="p-4 grid grid-cols-4 gap-2 bg-blue-50/10">
              {/* Row 1 */}
              <button
                onClick={() => handleKeyPress('C')}
                className="col-span-2 h-12 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 font-extrabold text-xs transition-colors cursor-pointer"
              >
                Clear (C)
              </button>
              <button
                onClick={() => handleKeyPress('Del')}
                className="h-12 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Hapus Karakter"
              >
                <Delete className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleKeyPress('/')}
                className="h-12 rounded-2xl bg-blue-100 hover:bg-blue-200 text-blue-700 font-black text-sm transition-colors cursor-pointer"
              >
                ÷
              </button>

              {/* Row 2 */}
              <button
                onClick={() => handleKeyPress('7')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                7
              </button>
              <button
                onClick={() => handleKeyPress('8')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                8
              </button>
              <button
                onClick={() => handleKeyPress('9')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                9
              </button>
              <button
                onClick={() => handleKeyPress('*')}
                className="h-12 rounded-2xl bg-blue-100 hover:bg-blue-200 text-blue-700 font-black text-xs transition-colors cursor-pointer"
              >
                x
              </button>

              {/* Row 3 */}
              <button
                onClick={() => handleKeyPress('4')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                4
              </button>
              <button
                onClick={() => handleKeyPress('5')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                5
              </button>
              <button
                onClick={() => handleKeyPress('6')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                6
              </button>
              <button
                onClick={() => handleKeyPress('-')}
                className="h-12 rounded-2xl bg-blue-100 hover:bg-blue-200 text-blue-700 font-black text-sm transition-colors cursor-pointer"
              >
                -
              </button>

              {/* Row 4 */}
              <button
                onClick={() => handleKeyPress('1')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                1
              </button>
              <button
                onClick={() => handleKeyPress('2')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                2
              </button>
              <button
                onClick={() => handleKeyPress('3')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                3
              </button>
              <button
                onClick={() => handleKeyPress('+')}
                className="h-12 rounded-2xl bg-blue-100 hover:bg-blue-200 text-blue-700 font-black text-sm transition-colors cursor-pointer"
              >
                +
              </button>

              {/* Row 5 */}
              <button
                onClick={() => handleKeyPress('0')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                0
              </button>
              <button
                onClick={() => handleKeyPress('000')}
                className="h-12 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-black text-[10px] transition-colors cursor-pointer"
                title="Tambah Ribuan"
              >
                +000
              </button>
              <button
                onClick={() => handleKeyPress('.')}
                className="h-12 rounded-2xl bg-white hover:bg-blue-50/50 border border-blue-100/60 text-slate-800 font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
              >
                .
              </button>
              <button
                onClick={() => handleKeyPress('=')}
                className="h-12 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                =
              </button>
            </div>

            {/* Footer info */}
            <div className="bg-blue-50/50 border-t border-blue-100 p-3 text-center rounded-b-[2rem]">
              <span className="text-[9px] text-slate-400 font-semibold font-sans">
                Gunakan tombol <span className="font-bold text-blue-600">+000</span> untuk memasukkan nominal ribuan secara instan.
              </span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
