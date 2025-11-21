'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BsFilter } from 'react-icons/bs';
import EditMaterial from './editmaterial';
import AddMaterial from './addmaterial';
import { FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { AnimatePresence } from 'framer-motion';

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

type SortConfig = {
  key: keyof Material;
  direction: 'asc' | 'desc';
};

interface MaterialTableProps {
  onMaterialSelect?: (material: Material) => void;
  refreshKey?: number;
  searchQuery?: string;
  searchType?: 'name' | 'category' | 'subject';
  /**
   * Optional toast handler. Call with (message, type) after add, edit, delete, or error.
   */
  onToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

export default function MaterialTable({ onMaterialSelect, refreshKey, searchQuery = '', searchType = 'name', onToast }: MaterialTableProps) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [isEditOpen, setEditOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [lrTypeFilter, setLrTypeFilter] = useState<string>('');
  const [gradeLevelFilter, setGradeLevelFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  // New state for delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const res = await fetch('/api/materials');
        const data = await res.json();
        setMaterials(data);
      } catch (error) {
        console.error('Error fetching materials:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, [refreshKey]);

  const handleSort = (key: keyof Material) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig?.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedMaterials = [...materials].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const valA = a[key];
    const valB = b[key];

    if (typeof valA === 'number' && typeof valB === 'number') {
      return direction === 'asc' ? valA - valB : valB - valA;
    }

    // Handle Subject object sorting
    if (key === 'Subject') {
      const aStr = (valA as Material['Subject']).Name.toLowerCase();
      const bStr = (valB as Material['Subject']).Name.toLowerCase();
      if (aStr < bStr) return direction === 'asc' ? -1 : 1;
      if (aStr > bStr) return direction === 'asc' ? 1 : -1;
      return 0;
    }

    const aStr = String(valA).toLowerCase();
    const bStr = String(valB).toLowerCase();

    if (aStr < bStr) return direction === 'asc' ? -1 : 1;
    if (aStr > bStr) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredMaterials = sortedMaterials.filter(mat => {
    const lrTypeMatch = lrTypeFilter ? mat.Category === lrTypeFilter : true;
    const gradeMatch = gradeLevelFilter ? String(mat.GradeLevel) === gradeLevelFilter : true;
    
    // Search functionality
    const searchMatch = searchQuery ? (
      searchType === 'name' 
        ? mat.ItemName.toLowerCase().includes(searchQuery.toLowerCase())
        : searchType === 'category'
        ? mat.Category.toLowerCase().includes(searchQuery.toLowerCase())
        : mat.Subject.Name.toLowerCase().includes(searchQuery.toLowerCase())
    ) : true;
    
    return lrTypeMatch && gradeMatch && searchMatch;
  });

  const getSortIcon = (key: keyof Material) => {
    if (sortConfig?.key !== key) return null;
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

  const handleEdit = (item: Material) => {
    setSelectedMaterial(item);
    setEditOpen(true);
  };

  const handleSave = async (updatedMaterial: Material) => {
    try {
      const res = await fetch(`/api/materials/${updatedMaterial.ItemID}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMaterial),
      });

      if (!res.ok) throw new Error('Failed to update');

      const updated = await res.json();
      setMaterials((prev) =>
        prev.map((m) => (m.ItemID === updated.ItemID ? updated : m))
      );
      if (onToast) onToast('Material updated successfully!', 'info');
    } catch (error) {
      console.error('Update error:', error);
      if (onToast) onToast('Failed to update material.', 'error');
    } finally {
      setEditOpen(false);
    }
  };

  // Replace handleDelete to only perform deletion, not confirmation
  const handleDelete = async (item: Material) => {
    try {
      const res = await fetch(`/api/materials/${item.ItemID}`, {
        method: 'DELETE',
      });

      if(!res.ok) {
        const errorData = await res.json();
        if(onToast) onToast(`Failed to delete material: ${errorData.error || 'Unknown error'}`, 'error');
        return; // Do not remove from table
      }

      setMaterials((prev) => prev.filter((m) => m.ItemID !== item.ItemID));
      if (onToast) onToast('Material deleted successfully!', 'success');
    } catch (error) {
      console.error('Delete error:', error);
      if(onToast) onToast(`Failed to delete material: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      setDeleteDialogOpen(false);
      setMaterialToDelete(null);
    }
  };

  // Handler to open dialog
  const handleDeleteClick = (item: Material) => {
    setMaterialToDelete(item);
    setDeleteDialogOpen(true);
  };
  // Handler for dialog confirm
  const handleDeleteConfirm = () => {
    if (materialToDelete) {
      handleDelete(materialToDelete);
    }
  };
  // Handler for dialog cancel
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setMaterialToDelete(null);
  };

  // Compute filtered options for each dropdown based on the other filter
  const lrTypeOptions = Array.from(
    new Set(
      materials
        .filter(m => !gradeLevelFilter || String(m.GradeLevel) === gradeLevelFilter)
        .map(m => m.Category)
    )
  );

  const gradeLevelOptions = Array.from(
    new Set(
      materials
        .filter(m => !lrTypeFilter || m.Category === lrTypeFilter)
        .map(m => m.GradeLevel)
    )
  ).sort((a, b) => a - b);

  if (loading) {
    return <p className="text-center text-gray-600 mt-10">Loading materials...</p>;
  }

  return (
    <div>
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
              <label className="text-sm font-bold text-gray-700">LR Type:</label>
              <select
                value={lrTypeFilter}
                onChange={e => setLrTypeFilter(e.target.value)}
                className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
              >
                <option value="">All</option>
                {lrTypeOptions.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1">
              <label className="text-sm font-bold text-gray-700">Grade:</label>
              <select
                value={gradeLevelFilter}
                onChange={e => setGradeLevelFilter(e.target.value)}
                className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
              >
                <option value="">All</option>
                {gradeLevelOptions.map(grade => (
                  <option key={grade} value={grade}>{`Grade ${grade}`}</option>
                ))}
              </select>
            </div>
            {(lrTypeFilter || gradeLevelFilter) && (
              <button
                onClick={() => { 
                  setLrTypeFilter(''); 
                  setGradeLevelFilter(''); 
                }}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md font-medium transition-all duration-200 hover:shadow-sm border border-gray-300 hover:border-gray-400"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear
              </button>
            )}
          </div>
        </div>
        {/* Active Filter Tags below the filter row */}
        {(lrTypeFilter || gradeLevelFilter) && (
          <div className="flex flex-wrap gap-1 mt-2">
            {lrTypeFilter && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                LR Type: {lrTypeFilter}
                <button
                  onClick={() => setLrTypeFilter('')}
                  className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none focus:bg-blue-200"
                >
                  <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            {gradeLevelFilter && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Grade: {gradeLevelFilter}
                <button
                  onClick={() => setGradeLevelFilter('')}
                  className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-green-400 hover:bg-green-200 hover:text-green-500 focus:outline-none focus:bg-green-200"
                >
                  <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Legend Section */}
      <div className="flex items-center gap-4 mb-2 mt-2">
        <div className="flex items-center gap-1">
          <span className="inline-block w-4 h-4 rounded-full bg-green-100 border border-green-400"></span>
          <span className="text-xs text-gray-700">Available</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="inline-block w-4 h-4 rounded-full bg-yellow-100 border border-yellow-400"></span>
          <span className="text-xs text-gray-700">Pending</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="inline-block w-4 h-4 rounded-full bg-blue-100 border border-blue-400"></span>
          <span className="text-xs text-gray-700">Grade Level</span>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white shadow-md border border-gray-200 rounded-xl overflow-hidden max-w-7xl mx-auto">
        <div className="overflow-x-auto">
          <div className="max-h-[500px] overflow-y-auto">
            <table className="min-w-full bg-white w-full">
              <thead className="text-sm text-gray-500 border-b sticky top-0 bg-white z-10">
                <tr>
                  <th className="px-3 py-2 text-left cursor-pointer w-40" onClick={() => handleSort('ItemName')}>
                    Item Name {getSortIcon('ItemName')}
                  </th>
                  <th className="px-3 py-2 text-left cursor-pointer w-32" onClick={() => handleSort('Subject')}>
                    Subject {getSortIcon('Subject')}
                  </th>
                  <th className="px-3 py-2 text-left cursor-pointer w-28" onClick={() => handleSort('Category')}>
                    LR Type {getSortIcon('Category')}
                  </th>
                  <th className="px-3 py-2 text-left cursor-pointer w-20" onClick={() => handleSort('Unit')}>
                    Status {getSortIcon('Unit')}
                  </th>
                  <th className="px-3 py-2 text-left cursor-pointer w-24" onClick={() => handleSort('GradeLevel')}>
                    Grade {getSortIcon('GradeLevel')}
                  </th>
                  <th className="px-3 py-2 text-left cursor-pointer w-20" onClick={() => handleSort('DateAcquired')}>
                    Date {getSortIcon('DateAcquired')}
                  </th>
                  <th className="px-3 py-2 text-center w-20">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700 divide-y">
                {filteredMaterials.map((mat, index) => (
                  <motion.tr
                    key={mat.ItemID}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.25 }}
                    whileHover={{ scale: 1.01 }}
                    className="transition"
                  >
                    <td className="px-3 py-2 w-40">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold text-lg flex-shrink-0">
                          {mat.Category.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1 max-w-xs">
                          <p
                            className="font-semibold text-gray-800 truncate text-sm"
                            title={mat.ItemName}
                          >
                            {mat.ItemName}
                          </p>
                          <p className="text-xs text-gray-400">#{index + 1}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 w-32">{mat.Subject.Name}</td>
                    <td className="px-3 py-2 w-28">{mat.Category}</td>
                    <td className="px-3 py-2 w-20">
                      <span
                        className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${
                          mat.Unit > 0 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {mat.Unit > 0 ? 'Available' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-3 py-2 w-24">
                      <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-blue-100 text-blue-700">
                        Grade {mat.GradeLevel}
                      </span>
                    </td>
                    <td className="px-3 py-2 w-20 text-gray-500">
                      {new Date(mat.DateAcquired).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-3 py-2 w-20">
                      <div className="flex justify-center space-x-2">
                        {onMaterialSelect && (
                          <button
                            onClick={() => onMaterialSelect(mat)}
                            className="text-green-600 hover:text-green-800 text-lg px-2 py-1"
                            title="View"
                          >
                            <FaEye />
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(mat)}
                          className="text-blue-600 hover:text-blue-800 text-lg px-2 py-1"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(mat)}
                          className="text-red-600 hover:text-red-800 text-lg px-2 py-1"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isEditOpen && selectedMaterial && (
        <EditMaterial
          material={selectedMaterial}
          onSave={handleSave}
          onClose={() => setEditOpen(false)}
        />
      )}
      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteDialogOpen && materialToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="bg-white rounded-xl shadow-lg p-6 w-full max-w-xs flex flex-col items-center"
            >
              <h2 className="text-lg font-bold text-gray-800 mb-2">Delete Material</h2>
              <p className="text-sm text-gray-600 mb-4 text-center">Are you sure you want to delete <span className="font-semibold text-red-600">{materialToDelete.ItemName}</span>?</p>
              <div className="flex gap-3 mt-2">
                <button onClick={handleDeleteCancel} className="px-4 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium">Cancel</button>
                <button onClick={handleDeleteConfirm} className="px-4 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
