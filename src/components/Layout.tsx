import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  sidebarContent?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children, sidebarContent }) => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#fdfdfd] text-slate-800 font-sans overflow-hidden">
      {/* Sidebar Container */}
      <aside className="w-full md:w-[320px] bg-slate-50 border-r border-slate-200 p-6 flex flex-col justify-between shrink-0 h-screen overflow-y-auto">
        <div>
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-teal-600 rounded flex items-center justify-center text-white font-bold">T</div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Tavus Crawler</h1>
          </div>
          {sidebarContent}
        </div>

        <div className="pt-6 border-t border-slate-200 mt-6">
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-2">Build Details</p>
          <div className="flex gap-4 text-[10px] text-slate-400 font-semibold">
            <span>© 2026 TAVUS</span>
            <a href="#" className="hover:text-teal-600">PRIVACY</a>
            <a href="#" className="hover:text-teal-600">API</a>
          </div>
        </div>
      </aside>

      {/* Main Content View */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full flex flex-col"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
