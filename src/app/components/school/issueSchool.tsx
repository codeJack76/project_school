import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface IssueSchoolModalProps {
  open: boolean;
  onClose: () => void;
  schoolId: number;
  schoolName: string;
  onSuccess?: () => void;
}

const IssueSchoolModal: React.FC<IssueSchoolModalProps> = ({ open, onClose, schoolId, schoolName, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [form, setForm] = useState({
    dateIssued: '',
    itemID: '',
    quantityIssued: '',
  });
  const [materials, setMaterials] = useState<any[]>([]);
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState('');
  const [materialGradeFilter, setMaterialGradeFilter] = useState('');
  const [materialSubjectFilter, setMaterialSubjectFilter] = useState('');
  const [errors, setErrors] = useState<any>({});
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let modalRoot = document.getElementById('modal-root');
    if (!modalRoot) {
      modalRoot = document.createElement('div');
      modalRoot.id = 'modal-root';
      document.body.appendChild(modalRoot);
    }
    setPortalRoot(modalRoot);
  }, []);

  useEffect(() => {
    if (!open) return;
    setDropdownLoading(true);
    fetch('/api/materials')
      .then(r => r.json())
      .then((materialsData) => {
        setMaterials(materialsData.sort((a: any, b: any) => a.ItemName.localeCompare(b.ItemName)));
      })
      .catch(() => {
        setAlert({ type: 'error', message: 'Failed to load materials.' });
      })
      .finally(() => setDropdownLoading(false));
  }, [open]);

  // Auto-set the school when modal opens
  useEffect(() => {
    if (open && schoolId && schoolName) {
      // The school is already pre-selected in the form
      // Users just need to select material and quantity
    }
  }, [open, schoolId, schoolName]);

  // Dependent filtering for materials
  const availableMaterials = materials.filter(m => m.Unit > 0);

  const materialCategories = Array.from(new Set(availableMaterials.map(m => m.Category))).sort();

  const materialsAfterCategoryFilter = availableMaterials.filter(material => {
    return !materialCategoryFilter || material.Category === materialCategoryFilter;
  });

  const materialGrades = Array.from(new Set(materialsAfterCategoryFilter.map(m => m.GradeLevel))).sort((a, b) => a - b);

  const materialsAfterGradeFilter = materialsAfterCategoryFilter.filter(material => {
    return !materialGradeFilter || material.GradeLevel === Number(materialGradeFilter);
  });

  const materialSubjects = Array.from(new Set(materialsAfterGradeFilter.map(m => m.Subject.Name))).sort();

  const filteredMaterials = materialsAfterGradeFilter.filter(material => {
    return !materialSubjectFilter || material.Subject.Name === materialSubjectFilter;
  });

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMaterialCategoryFilter(e.target.value);
    setMaterialGradeFilter('');
    setMaterialSubjectFilter('');
    setForm(prev => ({ ...prev, itemID: '' }));
  };

  const handleGradeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMaterialGradeFilter(e.target.value);
    setMaterialSubjectFilter('');
    setForm(prev => ({ ...prev, itemID: '' }));
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMaterialSubjectFilter(e.target.value);
    // When the last filter is changed, we don't need to reset other form fields,
    // just the selected item if it's no longer valid, which is already handled
    // by the logic that generates the final `filteredMaterials` list.
    setForm(prev => ({ ...prev, itemID: '' }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validate = () => {
    const newErrors: any = {};
    if (!form.dateIssued.trim()) newErrors.dateIssued = 'Date issued is required';
    if (!form.itemID.trim()) newErrors.itemID = 'Material is required';
    if (!form.quantityIssued.trim() || isNaN(Number(form.quantityIssued)) || Number(form.quantityIssued) <= 0) {
      newErrors.quantityIssued = 'Quantity must be a positive number';
    } else {
      const selectedMaterial = materials.find(m => m.ItemID.toString() === form.itemID);
      if (selectedMaterial && Number(form.quantityIssued) > selectedMaterial.Unit) {
        newErrors.quantityIssued = `Insufficient inventory. Available: ${selectedMaterial.Unit}`;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          DateIssued: form.dateIssued,
          SchoolID: schoolId, // Automatically use the school ID from props
          ItemID: form.itemID,
          QuantityIssued: form.quantityIssued,
        }),
      });
      if (!response.ok) throw new Error('Failed to issue item');
      setAlert({ type: 'success', message: 'Item issued successfully!' });
      setForm({ dateIssued: '', itemID: '', quantityIssued: '' });
      if (onSuccess) onSuccess();
      setTimeout(onClose, 1000);
    } catch (error) {
      setAlert({ type: 'error', message: 'Failed to issue item.' });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    'mt-1 block w-full rounded-lg border-2 border-gray-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  const errorInputClass =
    'mt-1 block w-full rounded-lg border-2 border-red-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500';

  const modalContentInner = (
    <div className="bg-white rounded-lg shadow-lg p-0 w-full max-w-2xl max-h-[80vh] h-[80vh] my-8 flex flex-col">
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-center py-3 px-6 border-b border-gray-200">
          <h3 className="font-bold text-gray-800 text-lg">Issue Items to {schoolName}</h3>
          <button
            type="button"
            className="size-8 inline-flex justify-center items-center rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors hover:scale-110 active:scale-95"
            onClick={onClose}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Alert */}
        {alert && alert.type === 'error' && (
          <div className="mx-6 mt-3 p-3 rounded-lg border bg-red-50 border-red-200 text-red-800">
            <div className="flex items-center">
              <div className="flex-shrink-0 w-4 h-4 text-red-400">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-xs font-medium text-red-800">
                  {alert.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAlert(null)}
                className="inline-flex rounded-md p-1 bg-red-50 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto px-6 py-4 flex-1 min-h-0">
          <fieldset className="border border-gray-200 rounded-xl px-3 py-3 mb-4">
            <legend className="px-2 text-sm font-semibold text-blue-700">Date Information</legend>
            <div className="mt-3">
              <div>
                <label htmlFor="dateIssued" className="block text-xs font-medium text-gray-700">
                  Date Issued <span className="text-red-500">*</span>
                </label>
                <input
                  id="dateIssued"
                  name="dateIssued"
                  type="date"
                  className={errors.dateIssued ? errorInputClass : inputClass}
                  value={form.dateIssued}
                  onChange={handleChange}
                  disabled={isLoading}
                />
                {errors.dateIssued && (
                  <p className="text-red-500 text-xs mt-1">{errors.dateIssued}</p>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset className="border border-green-200 rounded-xl px-3 py-3 mb-4 bg-green-50">
            <legend className="px-2 text-sm font-semibold text-green-700">Selected School</legend>
            <div className="mt-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">School</label>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={schoolName} 
                  disabled 
                  className="w-full rounded-lg border-2 border-green-300 p-2 text-sm bg-green-100 text-green-800 font-medium" 
                />
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    ✓ Selected
                  </span>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="border border-gray-200 rounded-xl px-4 py-4 mb-6">
            <legend className="px-2 text-base font-semibold text-blue-700">Material Selection</legend>
            <div className="mt-4 space-y-4">
              {/* Material Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Selection
                  </label>
                  <select
                    value={materialCategoryFilter}
                    onChange={handleCategoryChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-sm"
                  >
                    <option value="">All Selections</option>
                    {materialCategories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade Level
                  </label>
                  <select
                    value={materialGradeFilter}
                    onChange={handleGradeChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-sm"
                  >
                    <option value="">All Grade Levels</option>
                    {materialGrades.map(grade => (
                      <option key={grade} value={grade}>Grade {grade}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <select
                    value={materialSubjectFilter}
                    onChange={handleSubjectChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-sm"
                  >
                    <option value="">All Subjects</option>
                    {materialSubjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Clear Material Filters Button */}
              {(materialCategoryFilter || materialGradeFilter || materialSubjectFilter) && (
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    {filteredMaterials.length} material{filteredMaterials.length !== 1 ? 's' : ''} available with current filters
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMaterialCategoryFilter('');
                      setMaterialGradeFilter('');
                      setMaterialSubjectFilter('');
                    }}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md font-medium text-xs transition-all duration-200 hover:shadow-sm border border-gray-300 hover:border-gray-400 flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear Filters
                  </button>
                </div>
              )}

              {/* Material Filter Status */}
              {(materialCategoryFilter || materialGradeFilter || materialSubjectFilter) && (
                <div className="flex flex-wrap gap-2">
                  {materialCategoryFilter && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Selection: {materialCategoryFilter}
                    </span>
                  )}
                  {materialGradeFilter && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Grade: {materialGradeFilter}
                    </span>
                  )}
                  {materialSubjectFilter && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      Subject: {materialSubjectFilter}
                    </span>
                  )}
                </div>
              )}

              {/* Material Selection */}
              <div className="mt-4">
                <label htmlFor="itemID" className="block text-xs font-medium text-gray-700">
                  Material <span className="text-red-500">*</span>
                </label>
                <select
                  id="itemID"
                  name="itemID"
                  value={form.itemID}
                  onChange={handleChange}
                  className={errors.itemID ? errorInputClass : inputClass}
                  disabled={isLoading || dropdownLoading}
                >
                  <option value="">Select a material</option>
                  {filteredMaterials.map(material => (
                    <option key={material.ItemID} value={material.ItemID.toString()}>
                      {material.ItemName} • {material.Category} • Grade {material.GradeLevel} • {material.Subject.Name} • Available: {material.Unit}
                    </option>
                  ))}
                </select>
                {errors.itemID && (
                  <p className="text-red-500 text-xs mt-1">{errors.itemID}</p>
                )}
              </div>
              <div>
                <label htmlFor="quantityIssued" className="block text-xs font-medium text-gray-700">
                  Quantity Issued <span className="text-red-500">*</span>
                </label>
                <input
                  id="quantityIssued"
                  name="quantityIssued"
                  type="number"
                  min="1"
                  className={errors.quantityIssued ? errorInputClass : inputClass}
                  value={form.quantityIssued}
                  onChange={handleChange}
                  disabled={isLoading}
                />
                {form.itemID && (() => {
                  const selectedMaterial = materials.find(m => m.ItemID.toString() === form.itemID);
                  return selectedMaterial ? (
                    <p className="text-xs text-gray-600 mt-1">
                      Available quantity: <span className="font-medium">{selectedMaterial.Unit}</span>
                    </p>
                  ) : null;
                })()}
                {errors.quantityIssued && (
                  <p className="text-red-500 text-xs mt-1">{errors.quantityIssued}</p>
                )}
              </div>
            </div>
          </fieldset>
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center gap-x-2 py-3 px-6 border-t border-gray-200">
          <button
            type="button"
            className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors hover:scale-105 active:scale-95 text-sm"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`px-5 py-1.5 rounded-lg text-white font-medium transition-colors hover:scale-105 active:scale-95 text-sm ${
              isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );

  // Use AnimatePresence and motion.div for fade transition
  return portalRoot
    ? ReactDOM.createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-40"
              onClick={onClose}
            >
              <div onClick={e => e.stopPropagation()}>
                {modalContentInner}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        portalRoot
      )
    : null;
};

export default IssueSchoolModal;
