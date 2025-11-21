'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';

// Subject type definition
type Subject = {
  SubjectID: number;
  Name: string;
  Category: string;
  Strand: string | null;
  EducationStage: string;
};

type Material = {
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

type EditMaterialProps = {
  material: Material;
  onClose: () => void;
  onSave: (updated: Material) => void;
};

const EditMaterial: React.FC<EditMaterialProps> = ({ material, onClose, onSave }) => {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState<Material>(material);
  const [submitting, setSubmitting] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);

  // Subject filter state
  const [subjectFilters, setSubjectFilters] = useState({
    category: material.Subject.Category,
    strand: material.Subject.Strand || '',
  });

  useEffect(() => {
    setForm(material);
    setSubjectFilters({
      category: material.Subject.Category,
      strand: material.Subject.Strand || '',
    });
    setTimeout(() => setShow(true), 100);
  }, [material]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Fetch subjects when modal opens
  useEffect(() => {
    if (show) {
      fetchSubjects();
    }
  }, [show]);

  const fetchSubjects = async () => {
    setSubjectsLoading(true);
    try {
      const response = await fetch('/api/subjects');
      if (!response.ok) throw new Error('Failed to fetch subjects');
      const data = await response.json();
      setSubjects(data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setSubjectsLoading(false);
    }
  };

  // Memoized filtering functions for better performance
  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      const categoryMatch = !subjectFilters.category || subject.Category === subjectFilters.category;
      const strandMatch = !subjectFilters.strand || subject.Strand === subjectFilters.strand;
      // Filter by grade level based on education stage
      let gradeLevelMatch = true;
      if (form.GradeLevel > 0) {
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
        const allowedStages = gradeToStage[form.GradeLevel] || [];
        gradeLevelMatch = allowedStages.includes(subject.EducationStage);
      }
      return categoryMatch && strandMatch && gradeLevelMatch;
    });
  }, [subjects, subjectFilters, form.GradeLevel]);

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
    const allowedStages = gradeToStage[form.GradeLevel] || [];
    // Only include categories with at least one subject for the grade's education stage
    return Array.from(new Set(subjects
      .filter(s => allowedStages.includes(s.EducationStage))
      .map(s => s.Category)
    ));
  }, [subjects, form.GradeLevel]);

  // When grade level changes, reset category if it's not in filteredCategories
  useEffect(() => {
    if (subjectFilters.category && !filteredCategories.includes(subjectFilters.category)) {
      setSubjectFilters(prev => ({ ...prev, category: '' }));
    }
  }, [filteredCategories, subjectFilters.category]);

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'GradeLevel' || name === 'Unit' ? Number(value) : value,
    }));
  };

  const handleSubjectFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSubjectFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleGradeLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = Number(e.target.value);
    setForm(prev => ({ ...prev, GradeLevel: value }));
  };

  const handleSubjectSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const subjectId = Number(e.target.value);
    const selectedSubject = subjects.find(s => s.SubjectID === subjectId);
    if (selectedSubject) {
      setForm(prev => ({
        ...prev,
        Subject: selectedSubject
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`/api/materials/${form.ItemID}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update material: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const updated = await response.json();
      console.log('Material updated successfully:', updated);
      onSave(updated);
      onClose();
    } catch (error) {
      console.error('Error updating material:', error);
      alert(`Failed to update material: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'mt-1 block w-full rounded-lg border-2 border-gray-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div
        className={`bg-white border border-gray-200 shadow-2xl rounded-2xl w-full max-w-2xl max-h-[80vh] h-[80vh] m-6 flex flex-col transition-all duration-300 ${
          show ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'
        }`}
      >
        {/* Remove Header */}
        {/* Place close button at top right of form container */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-6 size-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 z-10"
          >
            <span className="sr-only">Close</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          {/* Scrollable Content */}
          <div className="overflow-y-auto px-6 py-4 flex-1 min-h-0">
            {/* Basic Info */}
            <fieldset className="border border-gray-200 rounded-xl px-3 py-3 mb-4">
              <legend className="px-2 text-sm font-semibold text-blue-700">Basic Information</legend>
              <div className="mt-3 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700">Item Name</label>
                  <input
                    name="ItemName"
                    type="text"
                    value={form.ItemName}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700">LR Type</label>
                    <select
                      name="Category"
                      value={form.Category}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="">Select LR Type</option>
                      {lrTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Grade Level</label>
                    <select
                      name="GradeLevel"
                      value={form.GradeLevel}
                      onChange={handleGradeLevelChange}
                      className={inputClass}
                      required
                    >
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
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Unit</label>
                    <input
                      name="Unit"
                      type="number"
                      value={form.Unit}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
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
                    <label className="block text-xs font-medium text-gray-700">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={subjectFilters.category}
                      onChange={handleSubjectFilterChange}
                      className={inputClass}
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
                  <label className="block text-xs font-medium text-gray-700">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="subjectId"
                    value={form.Subject.SubjectID}
                    onChange={handleSubjectSelect}
                    required
                    className={`${inputClass} ${!subjectFilters.category ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                  {filteredSubjects.length === 0 && !subjectsLoading && subjectFilters.category && (
                    <p className="text-xs text-gray-500 mt-1">
                      No subjects match the selected filters. 
                      {form.GradeLevel > 0 && ` Try adjusting the grade level (${form.GradeLevel}) or filters.`}
                    </p>
                  )}
                  {!subjectFilters.category && (
                    <p className="text-xs text-blue-500 mt-1">Please select a category to see available subjects</p>
                  )}
                  {form.GradeLevel > 0 && filteredSubjects.length > 0 && (
                    <p className="text-xs text-green-600 mt-1">
                      Showing {filteredSubjects.length} subject(s) for Grade {form.GradeLevel}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Additional Info */}
            <fieldset className="border border-gray-200 rounded-xl px-3 py-3">
              <legend className="px-2 text-sm font-semibold text-blue-700">Additional Information</legend>
              <div className="mt-3 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700">Publisher Source</label>
                  <input
                    name="PublisherSource"
                    type="text"
                    value={form.PublisherSource || ''}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">Funding Source</label>
                  <input
                    name="FundingSource"
                    type="text"
                    value={form.FundingSource || ''}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700">Date Acquired</label>
                  <input
                    name="DateAcquired"
                    type="date"
                    value={form.DateAcquired.slice(0, 10)}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </fieldset>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 px-6 py-3 border-t border-gray-200 bg-white rounded-b-2xl sticky bottom-0 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors hover:scale-105 active:scale-95 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-1.5 rounded-lg text-white font-medium transition-colors hover:scale-105 active:scale-95 text-sm ${
                submitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMaterial;
