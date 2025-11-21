'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { HiDocumentAdd } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';

const ANIMATION_DURATION = 300;

// Subject type definition
type Subject = {
  SubjectID: number;
  Name: string;
  Category: string;
  Strand: string | null;
  EducationStage: string;
};

// Form validation errors type
type FormErrors = {
  itemName?: string;
  subjectId?: string;
  gradeLevel?: string;
  unit?: string;
  dateAcquired?: string;
  submit?: string;
  lrType?: string;
};

// LR Types (Print and Non-Print)
const lrTypes = [
  'Textbooks',
  "Teacher's Manuals",
  'Self-Learning Modules',
  'Activity Sheets',
  'Lesson Exemplars',
  'Strategic Intervention Materials (SIM)',
  'Interactive Sim / Electronic SIM',
  'Video Lessons',
];

const AddMaterial: React.FC<{ onAddSuccess?: () => void }> = ({ onAddSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    itemName: '',
    gradeLevel: 1,
    lrType: '',
    subjectId: '',
    unit: 0,
    publisherSource: '',
    fundingSource: '',
    dateAcquired: '',
  });

  // Subject filter state
  const [subjectFilters, setSubjectFilters] = useState({
    category: '',
    strand: '',
  });

  // Portal root for modal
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

  // Fetch subjects when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchSubjects();
    }
  }, [isOpen]);

  const fetchSubjects = async () => {
    setSubjectsLoading(true);
    try {
      const response = await fetch('/api/subjects');
      if (!response.ok) throw new Error('Failed to fetch subjects');
      const data = await response.json();
      console.log('Fetched subjects:', data); // TODO: Remove after debugging
      setSubjects(data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      setErrors(prev => ({ ...prev, submit: 'Failed to load subjects. Please try again.' }));
    } finally {
      setSubjectsLoading(false);
    }
  };

  // Memoized filtering functions for better performance
  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      const categoryMatch = !subjectFilters.category || subject.Category === subjectFilters.category;
      // Strand filter: allow all if filter is empty, match string or null
      const strandMatch = !subjectFilters.strand || (subject.Strand || '') === subjectFilters.strand;
      // Filter by grade level based on education stage (case-insensitive)
      let gradeLevelMatch = true;
      if (formData.gradeLevel > 0) {
        const gradeToStage: { [key: number]: string[] } = {
          1: ['Elementary'],
          2: ['Elementary'],
          3: ['Elementary'],
          4: ['Elementary'],
          5: ['Elementary'],
          6: ['Elementary'],
          7: ['Junior High School'],
          8: ['Junior High School'],
          9: ['Junior High School'],
          10: ['Junior High School'],
          11: ['Senior High School'],
          12: ['Senior High School']
        };
        const allowedStages = (gradeToStage[formData.gradeLevel] || []).map(s => s.toLowerCase());
        gradeLevelMatch = allowedStages.includes((subject.EducationStage || '').toLowerCase());
      }
      return categoryMatch && strandMatch && gradeLevelMatch;
    });
  }, [subjects, subjectFilters, formData.gradeLevel]);

  // Memoized unique values for filter dropdowns
  const uniqueStrands = useMemo(() => {
    if (!subjectFilters.category) return [];
    const availableSubjects = subjects.filter((subject) => 
      subject.Category === subjectFilters.category
    );
    return Array.from(new Set(availableSubjects.map(s => s.Strand).filter((strand): strand is string => strand !== null))).sort();
  }, [subjects, subjectFilters.category]);

  // Memoized unique categories filtered by grade level
  const filteredCategories = useMemo(() => {
    // Map grade levels to education stages
    const gradeToStage: { [key: number]: string[] } = {
      1: ['Elementary'],
      2: ['Elementary'],
      3: ['Elementary'],
      4: ['Elementary'],
      5: ['Elementary'],
      6: ['Elementary'],
      7: ['Junior High School'],
      8: ['Junior High School'],
      9: ['Junior High School'],
      10: ['Junior High School'],
      11: ['Senior High School'],
      12: ['Senior High School']
    };
    const allowedStages = gradeToStage[formData.gradeLevel] || [];
    // Only include categories with at least one subject for the grade's education stage
    return Array.from(new Set(subjects
      .filter(s => allowedStages.includes(s.EducationStage))
      .map(s => s.Category)
    ));
  }, [subjects, formData.gradeLevel]);

  // When grade level changes, reset category if it's not in filteredCategories
  useEffect(() => {
    if (subjectFilters.category && !filteredCategories.includes(subjectFilters.category)) {
      setSubjectFilters(prev => ({ ...prev, category: '' }));
    }
  }, [filteredCategories, subjectFilters.category]);

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!formData.itemName.trim()) {
      newErrors.itemName = "Item name is required";
    }
    
    if (!formData.subjectId) {
      newErrors.subjectId = "Subject is required";
    }
    
    if (formData.gradeLevel < 1 || formData.gradeLevel > 12) {
      newErrors.gradeLevel = "Grade level must be between 1 and 12";
    }
    
    if (formData.unit < 0) {
      newErrors.unit = "Unit must be positive";
    }
    
    if (!formData.dateAcquired) {
      newErrors.dateAcquired = "Date acquired is required";
    }
    
    if (!formData.lrType) {
      newErrors.lrType = "LR Type is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubjectFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'category') {
      setSubjectFilters({ category: value, strand: '' });
    } else if (name === 'strand') {
      setSubjectFilters(prev => ({ ...prev, strand: value }));
    }
    setFormData(prev => ({ ...prev, subjectId: '' }));
    setErrors(prev => ({ ...prev, subjectId: '' }));
  };

  const handleGradeLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const gradeLevel = Number(e.target.value);
    setFormData(prev => ({ ...prev, gradeLevel }));
    
    // Reset subject selection when grade level changes
    setFormData(prev => ({ ...prev, subjectId: '' }));
    
    // Clear grade level error when user selects
    if (errors.gradeLevel) {
      setErrors(prev => ({ ...prev, gradeLevel: undefined }));
    }
    
    // Clear subject error when grade level changes
    if (errors.subjectId) {
      setErrors(prev => ({ ...prev, subjectId: undefined }));
    }
  };

  const handleSubjectSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, subjectId: e.target.value }));
    // Clear subject error when user selects
    setErrors(prev => ({ ...prev, subjectId: '' }));
  };

  const openModal = () => {
    setIsOpen(true);
    // Clear errors and alerts when opening modal
    setErrors({});
    setAlert(null);
  };

  const closeModal = () => {
    setIsOpen(false);
    setErrors({});
    setAlert(null);
  };

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'gradeLevel' || name === 'unit' ? Number(value) : value,
    }));
    // Clear field-specific error when user types
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setAlert(null);
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const payload = {
        itemName: formData.itemName,
        gradeLevel: formData.gradeLevel,
        Category: formData.lrType, // Use LR Type as Category
        subjectId: formData.subjectId,
        unit: formData.unit,
        publisherSource: formData.publisherSource,
        fundingSource: formData.fundingSource,
        dateAcquired: formData.dateAcquired,
      };
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to save material');
      }

      // Show success alert
      setAlert({ type: 'success', message: 'Material created successfully!' });

      // Reset form
      setFormData({
        itemName: '',
        gradeLevel: 1,
        lrType: '',
        subjectId: '',
        unit: 0,
        publisherSource: '',
        fundingSource: '',
        dateAcquired: '',
      });
      setSubjectFilters({ category: '', strand: '' });
      
      // Close modal after a short delay to show the success message
      setTimeout(() => {
      closeModal();
        if (onAddSuccess) onAddSuccess();
      }, 1500);
      
    } catch (error) {
      console.error('Error saving material:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error saving material. Please try again.';
      setAlert({ type: 'error', message: errorMessage });
      setErrors(prev => ({ 
        ...prev, 
        submit: errorMessage
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    'mt-1 block w-full rounded-lg border-2 border-gray-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  const errorInputClass = 
    'mt-1 block w-full rounded-lg border-2 border-red-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500';

  // Move the modal's white box into a variable
  const modalContentInner = (
    <div className="bg-white rounded-lg shadow-lg p-0 w-[600px] max-w-2xl max-h-[80vh] h-[80vh] my-8 flex flex-col">
          <form
            onSubmit={handleSubmit}
        className="flex flex-col h-full"
          >
            {/* Header */}
        <div className="flex justify-between items-center py-3 px-6 border-b border-gray-200">
          <h3 className="font-bold text-gray-800 text-lg">Add New Material</h3>
              <button
                type="button"
            className="size-8 inline-flex justify-center items-center rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors hover:scale-110 active:scale-95"
                onClick={closeModal}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

        {/* Alert */}
        {alert && (
          <div className={`mx-6 mt-3 p-3 rounded-lg border ${
            alert.type === 'success' 
              ? 'bg-green-50 border-green-200 text-green-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              <div className={`flex-shrink-0 w-4 h-4 ${
                alert.type === 'success' ? 'text-green-400' : 'text-red-400'
              }`}>
                {alert.type === 'success' ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="ml-3">
                <p className={`text-xs font-medium ${
                  alert.type === 'success' ? 'text-green-800' : 'text-red-800'
                }`}>
                  {alert.message}
                </p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  type="button"
                  onClick={() => setAlert(null)}
                  className={`inline-flex rounded-md p-1 ${
                    alert.type === 'success' 
                      ? 'bg-green-50 text-green-500 hover:bg-green-100' 
                      : 'bg-red-50 text-red-500 hover:bg-red-100'
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    alert.type === 'success' ? 'focus:ring-green-500' : 'focus:ring-red-500'
                  }`}
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

            {/* Body */}
        <div className="overflow-y-auto px-6 py-4 flex-1 min-h-0">
          <fieldset className="border border-gray-200 rounded-xl px-3 py-3 mb-4">
            <legend className="px-2 text-sm font-semibold text-blue-700">Basic Information</legend>
            <div className="mt-3 space-y-3">
                  <div>
                <label htmlFor="itemName" className="block text-xs font-medium text-gray-700">
                      Item Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="itemName"
                      name="itemName"
                      type="text"
                      value={formData.itemName}
                      onChange={handleChange}
                      required
                  className={errors.itemName ? errorInputClass : inputClass}
                      placeholder="Enter item name"
                    />
                {errors.itemName && (
                  <p className="text-red-500 text-xs mt-1">{errors.itemName}</p>
                )}
                  </div>
                    <div>
                <label htmlFor="lrType" className="block text-xs font-medium text-gray-700">
                  LR Type <span className="text-red-500">*</span>
                      </label>
                <select
                  id="lrType"
                  name="lrType"
                  value={formData.lrType}
                  onChange={e => setFormData(prev => ({ ...prev, lrType: e.target.value }))}
                        required
                  className={errors.lrType ? errorInputClass : inputClass}
                >
                  <option value="">Select LR Type</option>
                  {lrTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.lrType && (
                  <p className="text-red-500 text-xs mt-1">{errors.lrType}</p>
                )}
                    </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                  <label htmlFor="gradeLevel" className="block text-xs font-medium text-gray-700">
                        Grade Level <span className="text-red-500">*</span>
                      </label>
                  <select
                        id="gradeLevel"
                        name="gradeLevel"
                        value={formData.gradeLevel}
                    onChange={handleGradeLevelChange}
                        required
                    className={`${errors.gradeLevel ? errorInputClass : inputClass} w-full`}
                  >
                    <option value="">Select Grade Level</option>
                    <option value={1}>Grade 1 (Elementary)</option>
                    <option value={2}>Grade 2 (Elementary)</option>
                    <option value={3}>Grade 3 (Elementary)</option>
                    <option value={4}>Grade 4 (Elementary)</option>
                    <option value={5}>Grade 5 (Elementary)</option>
                    <option value={6}>Grade 6 (Elementary)</option>
                    <option value={7}>Grade 7 (Junior High)</option>
                    <option value={8}>Grade 8 (Junior High)</option>
                    <option value={9}>Grade 9 (Junior High)</option>
                    <option value={10}>Grade 10 (Junior High)</option>
                    <option value={11}>Grade 11 (Senior High)</option>
                    <option value={12}>Grade 12 (Senior High)</option>
                  </select>
                  {errors.gradeLevel && (
                    <p className="text-red-500 text-xs mt-1">{errors.gradeLevel}</p>
                  )}
                    </div>
                    <div>
                  <label htmlFor="unit" className="block text-xs font-medium text-gray-700">
                        Unit <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="unit"
                        name="unit"
                        type="number"
                        min={0}
                        value={formData.unit}
                        onChange={handleChange}
                        required
                    className={errors.unit ? errorInputClass : inputClass}
                      />
                  {errors.unit && (
                    <p className="text-red-500 text-xs mt-1">{errors.unit}</p>
                  )}
                    </div>
                  </div>
                </div>
              </fieldset>

          {/* Subject Selection Fieldset */}
          <fieldset className="border border-gray-200 rounded-xl px-3 py-3 mb-4">
            <legend className="px-2 text-sm font-semibold text-blue-700">Subject Selection</legend>
            <div className="mt-3 space-y-3">
              {/* Subject Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="category" className="block text-xs font-medium text-gray-700">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={subjectFilters.category}
                    onChange={handleSubjectFilterChange}
                    className={`${inputClass} w-full`}
                  >
                    <option value="">Select Category</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">Strand</label>
                  <select
                    name="strand"
                    value={subjectFilters.strand}
                    onChange={handleSubjectFilterChange}
                    className={`${inputClass} ${!subjectFilters.category ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={!subjectFilters.category}
                  >
                    <option value="">{subjectFilters.category ? 'All Strands' : 'Select Category First'}</option>
                    {uniqueStrands.map((str) => (
                      <option key={str} value={str}>{str}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject Selection */}
              <div>
                <label htmlFor="subjectId" className="block text-xs font-medium text-gray-700">
                  Subject <span className="text-red-500">*</span>
                </label>
                <select
                  id="subjectId"
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleSubjectSelect}
                  required
                  className={`${errors.subjectId ? errorInputClass : inputClass} ${!subjectFilters.category ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={subjectsLoading || !subjectFilters.category}
                >
                  <option value="">
                    {subjectsLoading ? 'Loading subjects...' : !subjectFilters.category ? 'Select Category First' : 'Select a subject'}
                  </option>
                  {filteredSubjects.map((subject) => (
                    <option key={subject.SubjectID} value={subject.SubjectID}>
                      {subject.Name}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <p className="text-red-500 text-xs mt-1">{errors.subjectId}</p>
                )}
                {filteredSubjects.length === 0 && !subjectsLoading && subjectFilters.category && (
                  <p className="text-xs text-gray-500 mt-1">
                    No subjects match the selected filters. 
                    {formData.gradeLevel > 0 && ` Try adjusting the grade level (${formData.gradeLevel}) or filters.`}
                  </p>
                )}
                {!subjectFilters.category && (
                  <p className="text-xs text-blue-500 mt-1">Please select a category to see available subjects</p>
                )}
                {formData.gradeLevel > 0 && filteredSubjects.length > 0 && (
                  <p className="text-xs text-green-600 mt-1">
                    Showing {filteredSubjects.length} subject(s) for Grade {formData.gradeLevel}
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset className="border border-gray-200 rounded-xl px-3 py-3">
            <legend className="px-2 text-sm font-semibold text-blue-700">Additional Information</legend>
            <div className="mt-3 space-y-3">
                  <div>
                <label htmlFor="publisherSource" className="block text-xs font-medium text-gray-700">
                      Publisher Source
                    </label>
                    <input
                      id="publisherSource"
                      name="publisherSource"
                      type="text"
                      value={formData.publisherSource}
                      onChange={handleChange}
                  className={inputClass}
                    />
                  </div>
                  <div>
                <label htmlFor="fundingSource" className="block text-xs font-medium text-gray-700">
                      Funding Source
                    </label>
                    <input
                      id="fundingSource"
                      name="fundingSource"
                      type="text"
                      value={formData.fundingSource}
                      onChange={handleChange}
                  className={inputClass}
                    />
                  </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                  <label htmlFor="dateAcquired" className="block text-xs font-medium text-gray-700">
                      Date Acquired <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="dateAcquired"
                      name="dateAcquired"
                      type="date"
                      value={formData.dateAcquired}
                      onChange={handleChange}
                      required
                    className={errors.dateAcquired ? errorInputClass : inputClass}
                  />
                  {errors.dateAcquired && (
                    <p className="text-red-500 text-xs mt-1">{errors.dateAcquired}</p>
                  )}
                </div>
              </div>
                </div>
              </fieldset>

          {/* Error Display */}
          {errors.submit && (
            <div className="mt-3 p-2 bg-red-100 border border-red-400 text-red-700 rounded-lg text-xs">
              {errors.submit}
            </div>
          )}
            </div>

            {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-3 border-t border-gray-200 bg-white rounded-b-2xl sticky bottom-0 z-10">
              <button
                type="button"
            className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors hover:scale-105 active:scale-95 text-sm"
                onClick={closeModal}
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
  return (
    <>
      {/* Add Material Button */}
      <button
        onClick={openModal}
        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium shadow-sm transition-colors duration-200 flex items-center gap-1.5 text-sm"
      >
        <HiDocumentAdd className="w-3 h-3" />
        <span>Add Material</span>
      </button>

      {/* Modal with fade transition */}
      {portalRoot &&
        ReactDOM.createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-40"
                onClick={closeModal} // <-- Close on overlay click
              >
                <div onClick={e => e.stopPropagation()}>
                  {modalContentInner}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          portalRoot
      )}
    </>
  );
};

export default AddMaterial;
