import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { t } from '../../i18n';

interface SearchBarProps {
  language: string;
}

export default function SearchBar({ language }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [engine, setEngine] = useLocalStorage('GeekTabs-search-engine', 'Google');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      let url = '';
      switch (engine) {
        case 'Bing': url = `https://www.bing.com/search?q=${encodeURIComponent(query)}`; break;
        case 'DuckDuckGo': url = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`; break;
        case 'Baidu': url = `https://www.baidu.com/s?wd=${encodeURIComponent(query)}`; break;
        case 'Google':
        default: url = `https://www.google.com/search?q=${encodeURIComponent(query)}`; break;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      initial={{ y: 6, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full flex justify-center"
    >
      <form 
        onSubmit={handleSearch} 
        className="w-full max-w-3xl bg-white dark:bg-[#161922]/90 dark:backdrop-blur-xl border border-slate-200/95 dark:border-white/15 rounded-full flex items-center min-h-[48px] sm:min-h-[52px] lg:min-h-0 px-3 sm:px-4 py-2 sm:py-2.5 lg:py-3 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)] hover:border-slate-300 dark:hover:border-white/25 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/15 dark:focus-within:ring-indigo-400/20 transition-all overflow-hidden"
      >
        <div className="relative group/engine shrink-0 ml-1 sm:ml-2">
          <select
            value={engine}
            onChange={(e) => setEngine(e.target.value)}
            className="appearance-none bg-transparent outline-none cursor-pointer text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 pl-1 pr-4 py-2 lg:py-0 min-h-[40px] lg:min-h-0"
          >
            <option value="Google">Google</option>
            <option value="Bing">Bing</option>
            <option value="DuckDuckGo">DuckDuckGo</option>
            <option value="Baidu">Baidu</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-0.5">
            <svg className="h-3 w-3 fill-current text-slate-500 dark:text-slate-400" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
            </svg>
          </div>
        </div>

        <div className="w-[1px] h-4 bg-slate-200 dark:bg-white/15 mx-1.5 sm:mx-2 shrink-0" />

        <Search className="text-slate-400 dark:text-slate-400 shrink-0 ml-0.5 sm:ml-1" size={17} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(language, 'search')}
          className="min-w-0 flex-1 bg-transparent border-none outline-none px-2.5 sm:px-3 text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400"
        />
      </form>
    </motion.div>
  );
}
