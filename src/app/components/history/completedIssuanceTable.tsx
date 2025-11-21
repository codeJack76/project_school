import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BsFilter, BsX } from 'react-icons/bs';
import * as XLSX from 'xlsx';
import React from 'react';

export type CompletedIssuance = {
  CompletedID: number;
  OriginalIssueID: number;
  DateIssued: string;
  DateDelivered: string;
  SchoolID: number;
  ItemID: number;
  QuantityIssued: number;
  School: {
    SchoolID: number;
    SchoolName: string;
    SchoolType: string;
    Municipality: string;
    CongDist: number;
    Zone: string;
  };
  Material: {
    ItemID: number;
    ItemName: string;
    Category: string;
    GradeLevel: number;
    SubjectID: number;
    PublisherSource?: string;
    FundingSource?: string;
    DateAcquired: string;
    Subject: {
      SubjectID: number;
      Name: string;
      Category: string;
      Strand: string | null;
      EducationStage: string;
    };
  };
};

type SortConfig = {
  key: keyof CompletedIssuance;
  direction: 'asc' | 'desc';
};

interface CompletedIssuanceTableProps {
  searchQuery?: string;
  searchType?: 'material' | 'school';
}

export default function CompletedIssuanceTable({ searchQuery = '', searchType = 'material' }: CompletedIssuanceTableProps) {
  const [completed, setCompleted] = useState<CompletedIssuance[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  // Only keep month/year delivered filters
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CompletedIssuance | null>(null);
  const [editQuantity, setEditQuantity] = useState<number>(0);
  const [editDateDelivered, setEditDateDelivered] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>('all'); // 1-12 or 'all'
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all'); // YYYY or 'all'
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportMonth, setExportMonth] = useState<'all' | number>('all');
  const [exportYear, setExportYear] = useState<'all' | number>('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchCompleted = async () => {
      try {
        const res = await fetch('/api/history');
        const data = await res.json();
        setCompleted(data);
      } catch (error) {
        console.error('Error fetching completed issuances:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCompleted();
  }, []);

  const handleSort = (key: keyof CompletedIssuance) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig?.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedCompleted = [...completed].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const valA = a[key];
    const valB = b[key];
    if (typeof valA === 'number' && typeof valB === 'number') {
      return direction === 'asc' ? valA - valB : valB - valA;
    }
    const aStr = String(valA).toLowerCase();
    const bStr = String(valB).toLowerCase();
    if (aStr < bStr) return direction === 'asc' ? -1 : 1;
    if (aStr > bStr) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredCompleted = sortedCompleted.filter(item => {
    const searchMatch = searchQuery ? (
      searchType === 'material'
        ? item.Material.ItemName?.toLowerCase().includes(searchQuery.toLowerCase())
        : item.School.SchoolName?.toLowerCase().includes(searchQuery.toLowerCase())
    ) : true;
    return searchMatch;
  });

  // Get available years from data (use DateDelivered)
  const availableYears = Array.from(new Set(completed.map(item => new Date(item.DateDelivered).getFullYear()))).sort((a, b) => b - a);

  // Get available months for the selected year (use DateDelivered)
  const availableMonths = Array.from(new Set(
    completed.filter(item => new Date(item.DateDelivered).getFullYear() === selectedYear)
      .map(item => new Date(item.DateDelivered).getMonth() + 1)
  )).sort((a, b) => a - b);

  // Filtered by month/year (use DateDelivered)
  const monthYearFilteredCompleted = filteredCompleted.filter(item => {
    const date = new Date(item.DateDelivered);
    const yearMatch = selectedYear === 'all' || date.getFullYear() === selectedYear;
    const monthMatch = selectedMonth === 'all' || (date.getMonth() + 1) === selectedMonth;
    return yearMatch && monthMatch;
  });

  // Removed schoolTypeOptions and materialTypeOptions

  const handleDelete = async (completedId: number) => {
    setShowDeleteModal(false);
    setCompleted(prev => prev.filter(item => item.CompletedID !== completedId));
    try {
      await fetch(`/api/history/${completedId}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const handleEdit = (item: CompletedIssuance) => {
    setSelectedItem(item);
    setEditQuantity(item.QuantityIssued);
    setEditDateDelivered(item.DateDelivered.slice(0, 10)); // yyyy-mm-dd
    setShowEditModal(true);
  };

  const handleEditSave = async () => {
    if (!selectedItem) return;
    const updatedItem = { ...selectedItem, QuantityIssued: editQuantity, DateDelivered: editDateDelivered };
    setCompleted(prev => prev.map(item => item.CompletedID === selectedItem.CompletedID ? updatedItem : item));
    setShowEditModal(false);
    try {
      await fetch(`/api/history/${selectedItem.CompletedID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ QuantityIssued: editQuantity, DateDelivered: editDateDelivered }),
      });
    } catch (error) {
      console.error('Failed to update:', error);
    }
  };

  const openDeleteModal = (item: CompletedIssuance) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const closeModals = () => {
    setShowDeleteModal(false);
    setShowEditModal(false);
    setSelectedItem(null);
  };

  if (loading) {
    return <p className="text-center text-gray-600 mt-10">Loading completed issuances...</p>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Inline Filter Controls */}
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md font-medium transition-colors duration-200 border border-blue-200 hover:border-blue-300"
          >
            <BsFilter className="w-3 h-3" />
            Filter
          </button>
          <div className={`flex items-center gap-2 transition-all duration-300 ${showFilters ? 'visible opacity-100' : 'invisible opacity-0'}`}> 
            <div className="flex items-center gap-1">
              <label className="text-sm font-bold text-gray-700">Month (Delivered):</label>
              <select
                value={selectedMonth === 'all' ? 'all' : selectedMonth}
                onChange={e => setSelectedMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="px-2 py-1 text-xs border border-gray-300 rounded-md"
              >
                <option value="all">All</option>
                {availableMonths.map(month => (
                  <option key={month} value={month}>{new Date(0, month - 1).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1">
              <label className="text-sm font-bold text-gray-700">Year (Delivered):</label>
              <select
                value={selectedYear === 'all' ? 'all' : selectedYear}
                onChange={e => setSelectedYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="px-2 py-1 text-xs border border-gray-300 rounded-md"
              >
                <option value="all">All</option>
                {availableYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            {(selectedMonth !== 'all' || selectedYear !== 'all') && (
              <button
                onClick={() => { setSelectedMonth('all'); setSelectedYear('all'); }}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md font-medium transition-all duration-200 hover:shadow-sm border border-gray-300 hover:border-gray-400"
              >
                <BsX className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>
        {/* Active Filter Tags below the filter row */}
        {(selectedMonth !== 'all' || selectedYear !== 'all') && (
          <div className="flex flex-wrap gap-1 mt-2">
            {selectedMonth !== 'all' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Month: {new Date(0, Number(selectedMonth) - 1).toLocaleString('default', { month: 'long' })}
                <button
                  onClick={() => setSelectedMonth('all')}
                  className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none focus:bg-blue-200"
                >
                  <BsX className="w-2 h-2" />
                </button>
              </span>
            )}
            {selectedYear !== 'all' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Year: {selectedYear}
                <button
                  onClick={() => setSelectedYear('all')}
                  className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-green-400 hover:bg-green-200 hover:text-green-500 focus:outline-none focus:bg-green-200"
                >
                  <BsX className="w-2 h-2" />
                </button>
              </span>
            )}
          </div>
        )}
        {/* Export button follows filter row and tags */}
        <button
          onClick={() => setShowExportMenu(true)}
          className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
          disabled={filteredCompleted.length === 0}
        >
          Export to Excel
        </button>
        {showExportMenu && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30"
            onClick={() => {
              setShowExportMenu(false);
              setExportMonth('all');
              setExportYear('all');
            }}
          >
            <div
              className="bg-white rounded-lg shadow-lg p-6 w-full max-w-xs flex flex-col gap-4"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold mb-2">Export Options</h2>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-gray-700">Month:</label>
                <select
                  value={exportMonth}
                  onChange={e => setExportMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-md"
                >
                  <option value="all">All</option>
                  {Array.from(new Set(completed.map(item => new Date(item.DateDelivered).getMonth() + 1)))
                    .sort((a, b) => a - b)
                    .map(month => (
                      <option key={month} value={month}>{new Date(0, month - 1).toLocaleString('default', { month: 'long' })}</option>
                    ))}
                </select>
                <label className="text-sm font-bold text-gray-700">Year:</label>
                <select
                  value={exportYear}
                  onChange={e => setExportYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-md"
                >
                  <option value="all">All</option>
                  {Array.from(new Set(completed.map(item => new Date(item.DateDelivered).getFullYear())))
                    .sort((a, b) => b - a)
                    .map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                </select>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  className="flex-1 px-3 py-2 rounded bg-green-600 text-white hover:bg-green-700 text-sm"
                  onClick={() => {
                    let filtered = filteredCompleted;
                    if (exportYear !== 'all') {
                      filtered = filtered.filter(item => new Date(item.DateDelivered).getFullYear() === exportYear);
                    }
                    if (exportMonth !== 'all') {
                      filtered = filtered.filter(item => new Date(item.DateDelivered).getMonth() + 1 === exportMonth);
                    }
                    const exportData = filtered.map(item => ({
                      'Material': item.Material.ItemName,
                      'Subject': item.Material.Subject.Name,
                      'School': item.School.SchoolName,
                      'School Type': item.School.SchoolType,
                      'LR Type': item.Material.Category,
                      'Date Issued': new Date(item.DateIssued).toLocaleDateString(),
                      'Date Delivered': new Date(item.DateDelivered).toLocaleDateString(),
                      'Quantity': item.QuantityIssued,
                    }));
                    if (exportData.length === 0) return;
                    const worksheet = XLSX.utils.json_to_sheet(exportData);
                    const keys = Object.keys(exportData[0] || {});
                    worksheet['!cols'] = keys.map(key => {
                      const maxLen = Math.max(
                        key.length,
                        ...exportData.map(row => String((row as Record<string, any>)[key] ?? '').length)
                      );
                      return { wch: maxLen + 2 };
                    });
                    const workbook = XLSX.utils.book_new();
                    XLSX.utils.book_append_sheet(workbook, worksheet, 'Completed Issuances');
                    let fileName = 'completed_issuances';
                    if (exportYear !== 'all' && exportMonth !== 'all') {
                      fileName += `_${new Date(0, exportMonth - 1).toLocaleString('default', { month: 'long' })}_${exportYear}`;
                    } else if (exportYear !== 'all') {
                      fileName += `_${exportYear}`;
                    } else if (exportMonth !== 'all') {
                      fileName += `_${new Date(0, exportMonth - 1).toLocaleString('default', { month: 'long' })}`;
                    } else {
                      fileName += `_all`;
                    }
                    XLSX.writeFile(workbook, `${fileName}.xlsx`);
                    setShowExportMenu(false);
                    setExportMonth('all');
                    setExportYear('all');
                  }}
                >
                  Export
                </button>
                <button
                  className="flex-1 px-3 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm"
                  onClick={() => {
                    setShowExportMenu(false);
                    setExportMonth('all');
                    setExportYear('all');
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Table Section */}
      <div className="bg-white shadow-md border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="max-h-[500px] overflow-y-auto">
            <table className="min-w-full bg-white w-full">
              <thead className="text-sm text-gray-500 border-b sticky top-0 bg-white z-10">
                <tr>
                  <th className="px-3 py-2 text-center">#</th>
                  <th className="px-3 py-2 text-center">Material</th>
                  <th className="px-3 py-2 text-center">School</th>
                  <th className="px-3 py-2 text-center">LR Type</th>
                  <th className="px-3 py-2 text-center">Date Issued</th>
                  <th className="px-3 py-2 text-center">Date Delivered</th>
                  <th className="px-3 py-2 text-center">Quantity</th>
                  <th className="px-3 py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700 divide-y">
                {filteredCompleted.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-3 py-10 text-center text-gray-400">
                      No completed issuances found.
                    </td>
                  </tr>
                ) : (
                  monthYearFilteredCompleted.map((item, index) => (
                    <motion.tr
                      key={item.CompletedID}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03, duration: 0.25 }}
                      whileHover={{ scale: 1.01 }}
                      className="transition"
                    >
                      <td className="px-3 py-2 w-20">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 font-mono">
                          #{index + 1}
                        </span>
                      </td>
                      <td className="px-3 py-2 w-48">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
                            {item.Material.ItemName.charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-gray-800 truncate text-sm">{item.Material.ItemName}</p>
                            <p className="text-xs text-gray-400">
                              {item.Material.Subject.Name}<br />
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 w-48">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-200 rounded-full flex items-center justify-center text-orange-700 font-bold text-lg flex-shrink-0">
                            {item.School.SchoolName.charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-gray-800 truncate text-sm">{item.School.SchoolName}</p>
                            <p className="text-xs text-gray-400">{item.School.SchoolType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 w-32">
                        <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-cyan-100 text-cyan-700">
                          {item.Material.Category}
                        </span>
                      </td>
                      <td className="px-3 py-2 w-32 text-gray-500">
                        {new Date(item.DateIssued).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="px-3 py-2 w-32 text-gray-500">
                        {new Date(item.DateDelivered).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="px-3 py-2 w-20 text-center">
                        <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-blue-100 text-blue-700">
                          {item.QuantityIssued}
                        </span>
                      </td>
                      <td className="px-3 py-2 w-32 text-center">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleEdit(item)}
                            className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 border border-yellow-200"
                            title="Edit"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openDeleteModal(item)}
                            className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200 border border-red-200"
                            title="Delete"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    {/* Edit Modal */}
    {showEditModal && selectedItem && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30" onClick={closeModals}>
        <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
          <h2 className="text-lg font-bold mb-4">Edit Issuance</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Material</label>
            <div className="p-2 bg-gray-100 rounded">{selectedItem?.Material.ItemName}</div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">School</label>
            <div className="p-2 bg-gray-100 rounded">{selectedItem?.School.SchoolName}</div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Delivered</label>
            <input
              type="date"
              value={editDateDelivered}
              onChange={e => setEditDateDelivered(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={closeModals}
              className="px-3 py-1 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={handleEditSave}
              className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    )}
    {/* Delete Modal */}
    {showDeleteModal && selectedItem && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30" onClick={closeModals}>
        <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
          <h2 className="text-lg font-bold mb-4 text-red-700">Confirm Delete</h2>
          <p className="mb-4">Are you sure you want to delete the issuance for <span className="font-semibold">{selectedItem?.Material.ItemName}</span> to <span className="font-semibold">{selectedItem?.School.SchoolName}</span>?</p>
          <div className="flex justify-end gap-2">
            <button
              onClick={closeModals}
              className="px-3 py-1 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={() => { if (selectedItem) { handleDelete(selectedItem.CompletedID); closeModals(); } }}
              className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
