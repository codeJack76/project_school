'use client';

import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { HiDocumentAdd } from 'react-icons/hi';
import { motion, AnimatePresence } from 'framer-motion';

const ANIMATION_DURATION = 400;

// Form validation errors type
type FormErrors = {
  dateIssued?: string;
  schoolID?: string;
  itemID?: string;
  quantityIssued?: string;
  submit?: string;
};

const AddIssue: React.FC<{ onAddSuccess?: () => void; compactModal?: boolean }> = ({ onAddSuccess, compactModal }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [form, setForm] = useState({
        dateIssued: '',
        schoolID: '',
        itemID: '',
        quantityIssued: '',
    });
    const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    // For dropdowns
    const [schools, setSchools] = useState<{ SchoolID: number; SchoolName: string; SchoolType: string; Municipality: string; Zone: string }[]>([]);
    const [materials, setMaterials] = useState<{ ItemID: number; ItemName: string; Category: string; GradeLevel: number; Unit: number; Subject: { SubjectID: number; Name: string; Category: string; Strand: string | null; EducationStage: string } }[]>([]);
    const [dropdownLoading, setDropdownLoading] = useState(false);

    // School filter dropdowns
    const [schoolTypeFilter, setSchoolTypeFilter] = useState('');
    const [municipalityFilter, setMunicipalityFilter] = useState('');
    const [zoneFilter, setZoneFilter] = useState('');

    // Material filter dropdowns
    const [materialCategoryFilter, setMaterialCategoryFilter] = useState('');
    const [materialGradeFilter, setMaterialGradeFilter] = useState('');
    const [materialSubjectFilter, setMaterialSubjectFilter] = useState('');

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

    useEffect(() => {
        if (!isOpen) return;
        setDropdownLoading(true);
        Promise.all([
            fetch('/api/schools').then(r => r.json()),
            fetch('/api/materials').then(r => r.json()),
        ])
            .then(([schoolsData, materialsData]) => {
                console.log('Materials loaded:', materialsData);
                setSchools(schoolsData.sort((a: { SchoolID: number; SchoolName: string }, b: { SchoolID: number; SchoolName: string }) => a.SchoolName.localeCompare(b.SchoolName)));
                setMaterials(materialsData.sort((a: { ItemID: number; ItemName: string }, b: { ItemID: number; ItemName: string }) => a.ItemName.localeCompare(b.ItemName)));
            })
            .catch(() => {
                setAlert({ type: 'error', message: 'Failed to load dropdown data.' });
            })
            .finally(() => setDropdownLoading(false));
    }, [isOpen]);

    // Filtered options
    const filteredSchools = schools.filter(school => {
        const typeMatch = !schoolTypeFilter || school.SchoolType === schoolTypeFilter;
        const municipalityMatch = !municipalityFilter || school.Municipality === municipalityFilter;
        const zoneMatch = !zoneFilter || school.Zone === zoneFilter;
        return typeMatch && municipalityMatch && zoneMatch;
    });

    const filteredMaterials = materials.filter(material => {
        const categoryMatch = !materialCategoryFilter || material.Category === materialCategoryFilter;
        const gradeMatch = !materialGradeFilter || material.GradeLevel === Number(materialGradeFilter);
        const subjectMatch = !materialSubjectFilter || material.Subject.Name === materialSubjectFilter;
        
        // Only show materials with available inventory
        const hasInventory = material.Unit > 0;
        
        console.log('Material filtering:', {
            material: material.ItemName,
            category: material.Category,
            categoryFilter: materialCategoryFilter,
            categoryMatch,
            grade: material.GradeLevel,
            gradeFilter: materialGradeFilter,
            gradeMatch,
            subject: material.Subject?.Name,
            subjectFilter: materialSubjectFilter,
            subjectMatch,
            hasInventory,
            finalResult: categoryMatch && gradeMatch && subjectMatch && hasInventory
        });
        
        return categoryMatch && gradeMatch && subjectMatch && hasInventory;
    });

    // Get unique filter options
    const schoolTypes = Array.from(new Set(schools.map(s => s.SchoolType))).sort();
    const municipalities = Array.from(new Set(schools.map(s => s.Municipality))).sort();
    const zones = Array.from(new Set(schools.map(s => s.Zone))).sort();

    const materialCategories = Array.from(new Set(materials.map(m => m.Category))).sort();
    const materialGrades = Array.from(new Set(materials.map(m => m.GradeLevel))).sort((a, b) => a - b);
    const materialSubjects = Array.from(new Set(materials.map(m => m.Subject.Name))).sort();

    // Dynamic filter options based on other selected filters
    const availableSchools = schools.filter(school => {
        const typeMatch = !schoolTypeFilter || school.SchoolType === schoolTypeFilter;
        const municipalityMatch = !municipalityFilter || school.Municipality === municipalityFilter;
        const zoneMatch = !zoneFilter || school.Zone === zoneFilter;
        return typeMatch && municipalityMatch && zoneMatch;
    });

    const availableSchoolTypes = Array.from(new Set(availableSchools.map(s => s.SchoolType))).sort();
    const availableMunicipalities = Array.from(new Set(availableSchools.map(s => s.Municipality))).sort();
    const availableZones = Array.from(new Set(availableSchools.map(s => s.Zone))).sort();

    // Dynamic material filter options
    const availableMaterials = materials.filter(material => {
        const categoryMatch = !materialCategoryFilter || material.Category === materialCategoryFilter;
        const gradeMatch = !materialGradeFilter || material.GradeLevel === Number(materialGradeFilter);
        const subjectMatch = !materialSubjectFilter || material.Subject.Name === materialSubjectFilter;
        return categoryMatch && gradeMatch && subjectMatch;
    });

    const availableMaterialCategories = Array.from(new Set(availableMaterials.map(m => m.Category))).sort();
    const availableMaterialGrades = Array.from(new Set(availableMaterials.map(m => m.GradeLevel))).sort((a, b) => a - b);
    const availableMaterialSubjects = Array.from(new Set(availableMaterials.map(m => m.Subject.Name))).sort();

    // Reset dependent filters when a filter changes
    const handleSchoolTypeChange = (value: string) => {
        setSchoolTypeFilter(value);
        // Reset municipality and zone if they're no longer valid
        if (value && municipalityFilter) {
            const validMunicipalities = schools
                .filter(s => s.SchoolType === value)
                .map(s => s.Municipality);
            if (!validMunicipalities.includes(municipalityFilter)) {
                setMunicipalityFilter('');
            }
        }
        if (value && zoneFilter) {
            const validZones = schools
                .filter(s => s.SchoolType === value)
                .map(s => s.Zone);
            if (!validZones.includes(zoneFilter)) {
                setZoneFilter('');
            }
        }
    };

    const handleMunicipalityChange = (value: string) => {
        setMunicipalityFilter(value);
        // Reset zone if it's no longer valid
        if (value && zoneFilter) {
            const validZones = schools
                .filter(s => s.SchoolType === schoolTypeFilter || !schoolTypeFilter)
                .filter(s => s.Municipality === value)
                .map(s => s.Zone);
            if (!validZones.includes(zoneFilter)) {
                setZoneFilter('');
            }
        }
    };

    const handleZoneChange = (value: string) => {
        setZoneFilter(value);
    };

    const handleMaterialCategoryChange = (value: string) => {
        setMaterialCategoryFilter(value);
    };

    const handleMaterialGradeChange = (value: string) => {
        setMaterialGradeFilter(value);
    };

    const handleMaterialSubjectChange = (value: string) => {
        setMaterialSubjectFilter(value);
    };

    const resetForm = () => {
        setForm({
            dateIssued: '',
            schoolID: '',
            itemID: '',
            quantityIssued: '',
        });
        setErrors({});
        setAlert(null);
        setSchoolTypeFilter('');
        setMunicipalityFilter('');
        setZoneFilter('');
        setMaterialCategoryFilter('');
        setMaterialGradeFilter('');
        setMaterialSubjectFilter('');
    };

    const validate = () => {
        const newErrors: FormErrors = {};
        if (!form.dateIssued.trim()) newErrors.dateIssued = 'Date issued is required';
        if (!form.schoolID.trim()) newErrors.schoolID = 'School is required';
        if (!form.itemID.trim()) newErrors.itemID = 'Material is required';
        if (!form.quantityIssued.trim() || isNaN(Number(form.quantityIssued)) || Number(form.quantityIssued) <= 0) {
            newErrors.quantityIssued = 'Quantity must be a positive number';
        } else {
            // Check if selected material has enough inventory
            const selectedMaterial = materials.find(m => m.ItemID.toString() === form.itemID);
            if (selectedMaterial && Number(form.quantityIssued) > selectedMaterial.Unit) {
                newErrors.quantityIssued = `Insufficient inventory. Available: ${selectedMaterial.Unit}`;
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const openModal = () => {
        setAlert(null);
        setIsOpen(true);
    };

    const closeModal = () => {
        setIsOpen(false);
        resetForm();
    };

    // Close modal on escape key
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // These dropdowns are no longer used for search, so no need to close them here.
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []); // Removed showSchoolDropdown, showMaterialDropdown from dependencies

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setIsLoading(true);
        setErrors({});
        setAlert(null);
        try {
            console.log('Submitting form data:', {
                DateIssued: form.dateIssued,
                SchoolID: Number(form.schoolID),
                ItemID: Number(form.itemID),
                QuantityIssued: Number(form.quantityIssued),
            });
            
            const res = await fetch('/api/issue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    DateIssued: form.dateIssued,
                    SchoolID: Number(form.schoolID),
                    ItemID: Number(form.itemID),
                    QuantityIssued: Number(form.quantityIssued),
                }),
            });
            
            const responseData = await res.json();
            
            if (!res.ok) {
                console.error('API Error:', responseData);
                throw new Error(responseData.error || 'Failed to add issue');
            }
            
            console.log('Success response:', responseData);
            if (onAddSuccess) onAddSuccess();
            closeModal();
        } catch (err) {
            console.error('Submit error:', err);
            setAlert({ type: 'error', message: err instanceof Error ? err.message : 'Failed to add issue. Please try again.' });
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
        <div className={`bg-white rounded-lg shadow-lg p-0 w-full ${compactModal ? 'max-w-md' : 'max-w-2xl'} max-h-[80vh] h-[80vh] my-8 flex flex-col`}>
            <form
                onSubmit={handleSubmit}
                className="flex flex-col h-full"
            >
                {/* Header */}
                <div className={`flex justify-between items-center py-3 ${compactModal ? 'px-4' : 'px-6'} border-b border-gray-200`}>
                    <h3 className="font-bold text-gray-800 text-lg">Add New Issue</h3>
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

                    <fieldset className="border border-gray-200 rounded-xl px-3 py-3 mb-4">
                        <legend className="px-2 text-sm font-semibold text-blue-700">School Selection</legend>
                        <div className="mt-3 space-y-3">
                            {/* School Filters */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">
                                        School Type
                                    </label>
                                    <select
                                        value={schoolTypeFilter}
                                        onChange={(e) => handleSchoolTypeChange(e.target.value)}
                                        className="mt-1 block w-full rounded-lg border-2 border-gray-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">All School Types</option>
                                        {availableSchoolTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">
                                        Municipality
                                    </label>
                                    <select
                                        value={municipalityFilter}
                                        onChange={(e) => handleMunicipalityChange(e.target.value)}
                                        className={`mt-1 block w-full rounded-lg border-2 border-gray-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${schoolTypeFilter && availableMunicipalities.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!!schoolTypeFilter && availableMunicipalities.length === 0}
                                    >
                                        <option value="">All Municipalities</option>
                                        {availableMunicipalities.map(municipality => (
                                            <option key={municipality} value={municipality}>{municipality}</option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">
                                        Zone
                                    </label>
                                    <select
                                        value={zoneFilter}
                                        onChange={(e) => handleZoneChange(e.target.value)}
                                        className={`mt-1 block w-full rounded-lg border-2 border-gray-500 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${(schoolTypeFilter || municipalityFilter) && availableZones.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        disabled={!!(schoolTypeFilter || municipalityFilter) && availableZones.length === 0}
                                    >
                                        <option value="">All Zones</option>
                                        {availableZones.map(zone => (
                                            <option key={zone} value={zone}>{zone}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Clear Filters Button */}
                            {(schoolTypeFilter || municipalityFilter || zoneFilter) && (
                                <div className="flex justify-between items-center">
                                    <div className="text-sm text-gray-600">
                                        {filteredSchools.length} school{filteredSchools.length !== 1 ? 's' : ''} available with current filters
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSchoolTypeFilter('');
                                            setMunicipalityFilter('');
                                            setZoneFilter('');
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

                            {/* Filter Status */}
                            {(schoolTypeFilter || municipalityFilter || zoneFilter) && (
                                <div className="flex flex-wrap gap-2">
                                    {schoolTypeFilter && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            Selection: {schoolTypeFilter}
                                        </span>
                                    )}
                                    {municipalityFilter && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            Selection: {municipalityFilter}
                                        </span>
                                    )}
                                    {zoneFilter && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                            Selection: {zoneFilter}
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* School Selection */}
                            <div>
                                <label htmlFor="schoolID" className="block text-sm font-medium text-gray-700">
                                    School <span className="text-red-500">*</span>
                                </label>
                                <select
                                    id="schoolID"
                                    name="schoolID"
                                    value={form.schoolID}
                                    onChange={handleChange}
                                    className={errors.schoolID ? errorInputClass : inputClass}
                                    disabled={isLoading || dropdownLoading}
                                >
                                    <option value="">Select a school</option>
                                    {filteredSchools.map(school => (
                                        <option key={school.SchoolID} value={school.SchoolID.toString()}>
                                            {school.SchoolName} • {school.SchoolType} • {school.Municipality} • Zone {school.Zone}
                                        </option>
                                    ))}
                                </select>
                                {errors.schoolID && (
                                    <p className="text-red-500 text-xs mt-1">{errors.schoolID}</p>
                                )}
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
                                        onChange={(e) => handleMaterialCategoryChange(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400 text-sm"
                                    >
                                        <option value="">All Selections</option>
                                        {availableMaterialCategories.map(category => (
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
                                        onChange={(e) => handleMaterialGradeChange(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400 text-sm"
                                    >
                                        <option value="">All Grade Levels</option>
                                        {availableMaterialGrades.map(grade => (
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
                                        onChange={(e) => handleMaterialSubjectChange(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400 text-sm"
                                    >
                                        <option value="">All Subjects</option>
                                        {availableMaterialSubjects.map(subject => (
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
                            <div>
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
            {/* Add Issue Button */}
            <button
                onClick={openModal}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium shadow-sm transition-colors duration-200 flex items-center gap-2 text-sm"
            >
                <HiDocumentAdd className="w-4 h-4" />
                <span>Add Issue</span>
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

export default AddIssue;

