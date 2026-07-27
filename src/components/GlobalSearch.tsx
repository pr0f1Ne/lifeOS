import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Search, 
  Briefcase, 
  Sprout, 
  GraduationCap, 
  CheckSquare, 
  X, 
  ChevronRight,
  Command
} from "lucide-react";

// Định nghĩa kiểu dữ liệu cho kết quả tìm kiếm
type SearchModule = "project" | "growth" | "student" | "task";

interface SearchResult {
  id: string;
  title: string;
  module: SearchModule;
  snippet: string;
  path: string; // URL hoặc Route state để điều hướng
}

// Mock Data: Dữ liệu giả lập từ các module khác nhau trong hệ thống
const MOCK_DATABASE: SearchResult[] = [
  { id: "1", title: "SakBih Exchange (CEX)", module: "project", snippet: "Dự án sàn giao dịch tập trung", path: "/projects/sakbih" },
  { id: "2", title: "Thiết kế Database CEX", module: "task", snippet: "Task thuộc dự án SakBih Exchange", path: "/projects/sakbih?task=T-1" },
  { id: "3", title: "Trở thành Data Analyst", module: "growth", snippet: "Mục tiêu phát triển cá nhân (High Priority)", path: "/growth/g-1" },
  { id: "4", title: "Khóa học SQL Bootcamp", module: "growth", snippet: "Lộ trình hành động (Plan Step)", path: "/growth/g-1?step=p-1" },
  { id: "5", title: "SmartRoute Optimizer", module: "project", snippet: "Dự án tối ưu hóa logistics", path: "/projects/smartroute" },
  { id: "6", title: "Cơ sở dữ liệu (Database)", module: "student", snippet: "Môn học học kỳ này (GPA: 3.8)", path: "/student/courses/db" },
  { id: "7", title: "Viết API Xử lý giao dịch", module: "task", snippet: "Task IN PROGRESS", path: "/projects/sakbih?task=T-2" },
];

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Xử lý đóng Dropdown khi click ra ngoài hoặc nhấn phím ESC
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
      // Bắt phím tắt Ctrl/Cmd + K để focus vào ô search
      if ((event.ctrlKey || event.metaKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Lọc kết quả dựa trên query (Case-insensitive)
  const filteredResults = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return MOCK_DATABASE.filter(
      (item) =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.snippet.toLowerCase().includes(lowerQuery)
    );
  }, [query]);

  // Group kết quả theo Module
  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    filteredResults.forEach(result => {
      if (!groups[result.module]) groups[result.module] = [];
      groups[result.module].push(result);
    });
    return groups;
  }, [filteredResults]);

  // Hàm render Icon tùy theo module
  const getModuleIcon = (module: SearchModule) => {
    switch (module) {
      case "project": return <Briefcase size={14} className="text-blue-500" />;
      case "growth": return <Sprout size={14} className="text-emerald-500" />;
      case "student": return <GraduationCap size={14} className="text-amber-500" />;
      case "task": return <CheckSquare size={14} className="text-pink-500" />;
      default: return <Search size={14} className="text-slate-500" />;
    }
  };

  const getModuleName = (module: SearchModule) => {
    switch (module) {
      case "project": return "Projects & Work";
      case "growth": return "Personal Growth";
      case "student": return "Student Dashboard";
      case "task": return "Tasks";
      default: return "Khác";
    }
  };

  // Hàm xử lý khi click vào kết quả
  const handleNavigate = (path: string) => {
    setIsOpen(false);
    setQuery("");
    inputRef.current?.blur();
    
    // Tùy thuộc vào Router bạn dùng (React Router, Next.js), thay thế dòng dưới đây
    // Ví dụ React Router: navigate(path);
    // Ví dụ Next.js: router.push(path);
    console.log(`Navigating to: ${path}`);
    alert(`Đang điều hướng đến: ${path}\n(Thay logic này bằng Router của bạn)`);
  };

  return (
    <div className="relative w-full max-w-md" ref={searchRef}>
      {/* SEARCH INPUT */}
      <div 
        className={`relative flex items-center w-full transition-all duration-300 ${isOpen ? "ring-2 ring-pink-500/50 dark:ring-blue-500/50 rounded-xl" : ""}`}
      >
        <Search 
          size={18} 
          className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" 
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Tìm kiếm công việc, mục tiêu, dự án..."
          className="w-full pl-10 pr-12 py-2.5 bg-slate-100/80 hover:bg-slate-200/50 dark:bg-slate-900/80 dark:hover:bg-slate-800 border border-transparent focus:border-[#FE9EC7] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm text-slate-800 dark:text-white outline-none transition-all placeholder:text-slate-400 shadow-sm"
        />
        {!query && !isOpen && (
           <div className="absolute right-3 hidden sm:flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 pointer-events-none">
             <Command size={10} /> K
           </div>
        )}
        {query && (
          <button
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-200 dark:bg-slate-700 rounded-md transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* DROPDOWN RESULTS */}
      {isOpen && query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
          {filteredResults.length === 0 ? (
            <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-sm flex flex-col items-center">
               <Search size={32} className="mb-2 opacity-20" />
               <p>Không tìm thấy kết quả nào cho "{query}"</p>
            </div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2 space-y-4">
              {Object.entries(groupedResults).map(([module, results]) => (
                <div key={module}>
                  {/* Category Header */}
                  <div className="px-3 py-1.5 mb-1 text-xs font-black uppercase text-slate-400 dark:text-slate-500 flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    {getModuleIcon(module as SearchModule)}
                    {getModuleName(module as SearchModule)}
                  </div>
                  
                  {/* Results List */}
                  <div className="space-y-1">
                    {results.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => handleNavigate(result.path)}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-pink-50 dark:hover:bg-slate-800 flex items-center justify-between group transition-colors"
                      >
                        <div className="flex flex-col pr-4">
                          <span className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-pink-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                            {result.title}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {result.snippet}
                          </span>
                        </div>
                        <ChevronRight size={16} className="text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Footer (Quick Actions) */}
          <div className="bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-700 p-3 text-center flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-medium">
             <span>Sử dụng <kbd className="px-1 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">↑</kbd> <kbd className="px-1 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">↓</kbd> để chọn</span>
             <span>Nhấn <kbd className="px-1 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">Esc</kbd> để đóng</span>
          </div>
        </div>
      )}
    </div>
  );
}