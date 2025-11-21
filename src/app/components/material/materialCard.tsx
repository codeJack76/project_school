'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BsFilter } from 'react-icons/bs';
import EditMaterial from './editmaterial';
import AddMaterial from './addmaterial';
import { FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import React from 'react';

function DeleteMaterialModal({ open, onClose, onConfirm, materialName }: { open: boolean; onClose: () => void; onConfirm: () => void; materialName: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-xs flex flex-col items-center">
        <h2 className="text-lg font-bold text-gray-800 mb-2">Delete Material</h2>
        <p className="text-sm text-gray-600 mb-4 text-center">Are you sure you want to delete <span className="font-semibold text-red-600">{materialName}</span>?</p>
        <div className="flex gap-3 mt-2">
          <button onClick={onClose} className="px-4 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium">Delete</button>
        </div>
      </div>
    </div>
  );
}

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
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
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
      if (onToast) onToast('Material updated successfully!', 'warning');
    } catch (error) {
      console.error('Update error:', error);
      if (onToast) onToast('Failed to update material.', 'error');
    } finally {
      setEditOpen(false);
    }
  };

  const handleDeleteClick = (item: Material) => {
    setMaterialToDelete(item);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!materialToDelete) return;
    try {
      const res = await fetch(`/api/materials/${materialToDelete.ItemID}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete material');
      setMaterials((prev) => prev.filter((m) => m.ItemID !== materialToDelete.ItemID));
      if (onToast) onToast('Material deleted successfully!', 'error');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Something went wrong while deleting.');
      if (onToast) onToast('Failed to delete material.', 'error');
    } finally {
      setDeleteModalOpen(false);
      setMaterialToDelete(null);
    }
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

      {/* Card Grid Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-4">
        {filteredMaterials.map((mat, index) => (
          <div
            key={mat.ItemID}
            className="bg-white rounded-xl shadow-sm border border-gray-100 px-5 py-4 flex flex-col gap-2 min-w-[260px]"
          >
            <div className="flex items-start justify-between mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">{mat.Category}</span>
              <span className="text-xs text-gray-400 font-medium ml-2 whitespace-nowrap">
                {new Date(mat.DateAcquired).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                })}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 mb-2">
              <span className="text-base font-semibold text-gray-800 truncate">{mat.ItemName}</span>
              <span className="text-sm text-gray-500 truncate">{mat.Subject.Name}</span>
            </div>
            <div className="flex items-center gap-2 mt-auto">
              <span className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${mat.Unit > 0 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{mat.Unit > 0 ? 'Available' : 'Pending'}</span>
              <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-blue-100 text-blue-700">Grade {mat.GradeLevel}</span>
            </div>
            <div className="flex justify-end gap-2 mt-2">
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
          </div>
        ))}
      </div>

      {isEditOpen && selectedMaterial && (
        <EditMaterial
          material={selectedMaterial}
          onSave={handleSave}
          onClose={() => setEditOpen(false)}
        />
      )}

      {/* Delete Modal */}
      <DeleteMaterialModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        materialName={materialToDelete?.ItemName || ''}
      />
    </div>
  );
}
