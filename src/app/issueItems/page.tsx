"use client"

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from "../components/ui/sidebar";
import IssueTable from "@/app/components/issueItems/issueTable";
import AddIssue from "@/app/components/issueItems/addIssue";

export default function IssueItems() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'material' | 'school'>('material');

  // Toast state and handler
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2000);
  };

  const handleAddSuccess = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        {/* Topbar */}
        <section className="bg-zinc-700 sticky top-0 z-50 w-full shadow-sm border-b">
          <div className="max-w-screen-xl mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-50 hidden sm:block">
              Issue Items
            </h1>

            <div className="flex items-center space-x-4">
              {/* Search Section */}
              <div className="flex items-center space-x-2">
                <div className="w-24">
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value as 'material' | 'school')}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-xs"
                  >
                    <option value="material">Material</option>
                    <option value="school">School</option>
                  </select>
                </div>
                
                <div className="w-64">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search by ${searchType}...`}
                      className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Add Issue Button */}
              <div className="flex items-center">
                <AddIssue onAddSuccess={handleAddSuccess} />
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <main className="flex-1 overflow-auto bg-zinc-300">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 relative min-h-[70vh]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              <IssueTable 
                refreshKey={refreshKey} 
                searchQuery={searchQuery}
                searchType={searchType}
                onToast={showToast}
              />
            </motion.div>
            {/* Toast Notification */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ x: 300, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 300, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-lg shadow-lg text-white ${
                    toast.type === 'success'
                      ? 'bg-green-600'
                      : toast.type === 'error'
                      ? 'bg-red-600'
                      : toast.type === 'info'
                      ? 'bg-blue-600'
                      : toast.type === 'warning'
                      ? 'bg-yellow-500 text-gray-900'
                      : ''
                  }`}
                >
                  {toast.message}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}