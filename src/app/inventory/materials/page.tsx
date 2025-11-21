'use client';

import { useState } from 'react';
import { BsListUl, BsGrid3X3 } from 'react-icons/bs';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from '../../components/ui/sidebar';
import MaterialTable from '@/app/components/material/materialTable';
import MaterialCardView from '@/app/components/material/materialCard';
import ViewSide from '@/app/components/material/viewSide'; 
import AddMaterial from '@/app/components/material/addmaterial';

export type Material = {
  ItemID: number;
  ItemName: string;
  Category: string;
  GradeLevel: number;
  Subject: {
    SubjectID: number;
    Name: string;
    Category: string;
    Strand: string | null;
    EducationStage: string;
  };
  Unit: number;
  PublisherSource?: string;
  FundingSource?: string;
  DateAcquired: string;
};

export default function Material() {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [isViewSideOpen, setIsViewSideOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'name' | 'category' | 'subject'>('name');

  // Toast state and handler
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2000);
  };

  const handleMaterialSelect = (material: Material) => {
    setSelectedMaterial(material);
    setIsViewSideOpen(true);
  };

  const handleViewSideClose = () => {
    setIsViewSideOpen(false);
    setSelectedMaterial(null);
  };

  const handleAddSuccess = () => {
    setRefreshKey((k) => k + 1);
    showToast('Material added successfully!', 'success');
  };

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        {/* Topbar */}
        <section className="bg-zinc-700 sticky top-0 z-50 w-full shadow-sm border-b">
          <div className="max-w-screen-xl mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-50 hidden sm:block">
              LR Materials
            </h1>

            <div className="flex items-center space-x-4">
              {/* Search Section */}
              <div className="flex items-center space-x-2">
                <div className="w-20">
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value as 'name' | 'category' | 'subject')}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-xs"
                  >
                    <option value="name">Name</option>
                    <option value="subject">Subject</option>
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

              {/* Add Material Button */}
              <div className="flex items-center">
                <AddMaterial onAddSuccess={handleAddSuccess} />
              </div>

              {/* View Mode Toggle */}
              <div className="inline-flex items-center rounded-lg overflow-hidden border border-gray-300 bg-white shadow-sm">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-2 flex items-center gap-1 text-sm transition ${
                    viewMode === 'table'
                      ? 'bg-gray-200 text-blue-600 font-medium'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                  title="Table View"
                >
                  <BsListUl size={16} />
                  <span className="hidden sm:inline">List</span>
                </button>
                <button
                  onClick={() => setViewMode('card')}
                  className={`px-3 py-2 flex items-center gap-1 text-sm transition ${
                    viewMode === 'card'
                      ? 'bg-gray-200 text-blue-600 font-medium'
                      : 'text-gray-600'
                  }`}
                  title="Card View"
                >
                  <BsGrid3X3 size={16} />
                  <span className="hidden sm:inline">Cards</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Animated Content */}
        <main className="flex-1 overflow-auto bg-zinc-300">
          <div className="max-w-screen-xl mx-auto py-6 relative min-h-[70vh]">
            <AnimatePresence mode="wait">
              {viewMode === 'table' ? (
                <motion.div
                  key="table"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  <MaterialTable 
                    refreshKey={refreshKey} 
                    onMaterialSelect={handleMaterialSelect}
                    searchQuery={searchQuery}
                    searchType={searchType}
                    onToast={showToast}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  <MaterialCardView 
                    refreshKey={refreshKey} 
                    onMaterialSelect={handleMaterialSelect}
                    searchQuery={searchQuery}
                    searchType={searchType}
                  />
                </motion.div>
              )}
            </AnimatePresence>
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

      {/* View Side Slider */}
      <ViewSide
        isOpen={isViewSideOpen}
        material={selectedMaterial}
        onClose={handleViewSideClose}
      />
    </div>
  );
}
