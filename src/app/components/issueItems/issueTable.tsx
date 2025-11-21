'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BsFilter, BsX } from 'react-icons/bs'
import ViewSideIssue from './viewSideIssue';
import CompletedIssuanceModal from "./CompletedIssuanceModal";
import EditIssue from './editIssue';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { AnimatePresence } from 'framer-motion';

export type Issue = {
    IssueID: number;
    DateIssued: string;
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
        Unit: number;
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
}

type SortKey = 'IssueID' | 'Material.ItemName' | 'School.SchoolName' | 'Material.Category' | 'Material.Unit' | 'DateIssued';
type SortConfig = {
    key: SortKey;
    direction: 'asc' | 'desc';
};

interface IssueTableProps {
    onIssueSelect?: (issue: Issue) => void;
    refreshKey?: number;
    searchQuery?: string;
    searchType?: 'material' | 'school';
    onToast?: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

export default function IssueTable({ onIssueSelect, refreshKey, searchQuery = '', searchType = 'material', onToast }: IssueTableProps) {
    const [issues, setIssues] = useState<Issue[]>([])
    const [loading, setLoading] = useState(true);
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [schoolTypeFilter, setSchoolTypeFilter] = useState<string>('');
    const [materialTypeFilter, setMaterialTypeFilter] = useState<string>('');
    const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [completeModalOpen, setCompleteModalOpen] = useState(false);
    const [issueToComplete, setIssueToComplete] = useState<Issue | null>(null);
    const [isEditOpen, setEditOpen] = useState(false);
    const [issueToEdit, setIssueToEdit] = useState<Issue | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [issueToDelete, setIssueToDelete] = useState<Issue | null>(null);

    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const res = await fetch('/api/issue')
                if (!res.ok) {
                    throw new Error('Failed to fetch issues');
                }
                const data = await res.json()
                setIssues(data)
            } catch (error) {
                console.error('Error fetching issues:', error)
                if (onToast) onToast('Failed to load issues', 'error');
            } finally {
                setLoading(false)
            }
        };
        fetchIssues();
    }, [refreshKey, onToast]);

    const handleSort = (key: SortKey) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig?.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedIssues = [...issues].sort((a, b) => {
        if (!sortConfig) return 0;
        const { key, direction } = sortConfig;
        let valA: any, valB: any;
        switch (key) {
            case 'Material.ItemName':
                valA = a.Material.ItemName;
                valB = b.Material.ItemName;
                break;
            case 'School.SchoolName':
                valA = a.School.SchoolName;
                valB = b.School.SchoolName;
                break;
            case 'Material.Category':
                valA = a.Material.Category;
                valB = b.Material.Category;
                break;
            case 'Material.Unit':
                valA = a.Material.Unit;
                valB = b.Material.Unit;
                break;
            default:
                valA = a[key as keyof Issue];
                valB = b[key as keyof Issue];
        }
        if (typeof valA === 'number' && typeof valB === 'number') {
            return direction === 'asc' ? valA - valB : valB - valA;
        }
        const aStr = String(valA).toLowerCase();
        const bStr = String(valB).toLowerCase();
        if (aStr < bStr) return direction === 'asc' ? -1 : 1;
        if (aStr > bStr) return direction === 'asc' ? 1 : -1;
        return 0;
    });

    const filteredIssues = sortedIssues.filter(issue => {
        const schoolTypeMatch = schoolTypeFilter ? issue.School.SchoolType === schoolTypeFilter : true;
        const materialTypeMatch = materialTypeFilter ? issue.Material.Category === materialTypeFilter : true;
        
        // Search functionality
        const searchMatch = searchQuery ? (
            searchType === 'material' 
                ? issue.Material.ItemName?.toLowerCase().includes(searchQuery.toLowerCase())
                : issue.School.SchoolName?.toLowerCase().includes(searchQuery.toLowerCase())
        ) : true;
        
        return schoolTypeMatch && materialTypeMatch && searchMatch;
    });

    const getSortIcon = (key: SortKey) => {
        if (sortConfig?.key !== key) return null;
        return sortConfig.direction === 'asc' ? '↑' : '↓';
    };

    const handleComplete = (issue: Issue) => {
        setIssueToComplete(issue);
        setCompleteModalOpen(true);
    };

    const handleEdit = (issue: Issue) => {
        setIssueToEdit(issue);
        setEditOpen(true);
    };

    const handleEditSave = async (updatedIssue: Issue) => {
        setIssues(prev => prev.map(i => i.IssueID === updatedIssue.IssueID ? updatedIssue : i));
        setEditOpen(false);
        setIssueToEdit(null);
        if (onToast) onToast('Issue updated!', 'success');
    };

    const handleDeleteClick = (issue: Issue) => {
        setIssueToDelete(issue);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!issueToDelete) return;
        try {
            const res = await fetch(`/api/issue/${issueToDelete.IssueID}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            setIssues(prev => prev.filter(i => i.IssueID !== issueToDelete.IssueID));
            if (onToast) onToast('Issue deleted!', 'success');
        } catch (e) {
            if (onToast) onToast('Failed to delete issue.', 'error');
        } finally {
            setDeleteDialogOpen(false);
            setIssueToDelete(null);
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setIssueToDelete(null);
    };

    // Compute filtered options for dropdowns
    const schoolTypeOptions = Array.from(
        new Set(
            issues
                .filter(i => !materialTypeFilter || i.Material.Category === materialTypeFilter)
                .map(i => i.School.SchoolType)
                .filter(Boolean)
        )
    );

    const materialTypeOptions = Array.from(
        new Set(
            issues
                .filter(i => !schoolTypeFilter || i.School.SchoolType === schoolTypeFilter)
                .map(i => i.Material.Category)
                .filter(Boolean)
        )
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600">Loading issues...</p>
                </div>
            </div>
        );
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
                            <label className="text-sm font-bold text-gray-700">School Type:</label>
                            <select
                                value={schoolTypeFilter}
                                onChange={e => setSchoolTypeFilter(e.target.value)}
                                className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
                            >
                                <option value="">All</option>
                                {schoolTypeOptions.map(schoolType => (
                                    <option key={schoolType} value={schoolType}>{schoolType}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-1">
                            <label className="text-sm font-bold text-gray-700">LR Type:</label>
                            <select
                                value={materialTypeFilter}
                                onChange={e => setMaterialTypeFilter(e.target.value)}
                                className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
                            >
                                <option value="">All</option>
                                {materialTypeOptions.map(materialType => (
                                    <option key={materialType} value={materialType}>{materialType}</option>
                                ))}
                            </select>
                        </div>
                        {(schoolTypeFilter || materialTypeFilter) && (
                            <button
                                onClick={() => { setSchoolTypeFilter(''); setMaterialTypeFilter(''); }}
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
                {(schoolTypeFilter || materialTypeFilter) && (
                    <div className="flex flex-wrap gap-1 mt-2">
                        {schoolTypeFilter && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                School Type: {schoolTypeFilter}
                                <button
                                    onClick={() => setSchoolTypeFilter('')}
                                    className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none focus:bg-blue-200"
                                >
                                    <BsX className="w-2 h-2" />
                                </button>
                            </span>
                        )}
                        {materialTypeFilter && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Material Type: {materialTypeFilter}
                                <button
                                    onClick={() => setMaterialTypeFilter('')}
                                    className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-green-400 hover:bg-green-200 hover:text-green-500 focus:outline-none focus:bg-green-200"
                                >
                                    <BsX className="w-2 h-2" />
                                </button>
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Legend Section */}
            <div className="flex items-center gap-4 mb-2 mt-2">
                <div className="flex items-center gap-1">
                    <span className="inline-block w-4 h-4 rounded-full bg-cyan-100 border border-cyan-400"></span>
                    <span className="text-xs text-gray-700">LR Type</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="inline-block w-4 h-4 rounded-full bg-blue-100 border border-blue-400"></span>
                    <span className="text-xs text-gray-700">Quantity</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="inline-block w-4 h-4 rounded-full bg-gray-100 border border-gray-400"></span>
                    <span className="text-xs text-gray-700">Issue No.</span>
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white shadow-md border border-gray-200 rounded-xl overflow-hidden max-w-7xl mx-auto">
                <div className="overflow-x-auto">
                    <div className="max-h-[500px] overflow-y-auto">
                        <table className="min-w-full bg-white w-full">
                            <thead className="text-sm text-gray-500 border-b sticky top-0 bg-white z-10">
                                <tr>
                                    <th className="px-3 py-2 text-left w-20 min-w-[5rem] text-center cursor-pointer select-none" onClick={() => handleSort('IssueID')}>
                                        Issue No. {getSortIcon('IssueID')}
                                    </th>
                                    <th className="px-3 py-2 text-left w-48 min-w-[12rem] cursor-pointer select-none" onClick={() => handleSort('Material.ItemName')}>
                                        Material {getSortIcon('Material.ItemName')}
                                    </th>
                                    <th className="px-3 py-2 text-left w-48 min-w-[12rem] cursor-pointer select-none" onClick={() => handleSort('School.SchoolName')}>
                                        School {getSortIcon('School.SchoolName')}
                                    </th>
                                    <th className="px-3 py-2 text-left w-32 min-w-[8rem] cursor-pointer select-none" onClick={() => handleSort('Material.Category')}>
                                        LR Type {getSortIcon('Material.Category')}
                                    </th>
                                    <th className="px-3 py-2 text-center w-24 min-w-[6rem] cursor-pointer select-none" onClick={() => handleSort('Material.Unit')}>
                                        Unit {getSortIcon('Material.Unit')}
                                    </th>
                                    <th className="px-3 py-2 text-left w-24 min-w-[6rem] cursor-pointer select-none" onClick={() => handleSort('DateIssued')}>
                                        Date {getSortIcon('DateIssued')}
                                    </th>
                                    <th className="px-3 py-2 text-center w-40 min-w-[10rem]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-gray-700 divide-y">
                                {filteredIssues.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-3 py-10 text-center text-gray-400">
                                            No issue items found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredIssues.map((issue, index) => (
                                        <motion.tr
                                            key={issue.IssueID}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.03, duration: 0.25 }}
                                            whileHover={{ scale: 1.01 }}
                                            className="transition"
                                        >
                                            <td className="px-3 py-2 w-20 min-w-[5rem] text-center">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 font-mono">
                                                    #{issue.IssueID}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 w-48 min-w-[12rem]">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
                                                        {issue.Material.ItemName.charAt(0)}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-semibold text-gray-800 truncate text-sm">{issue.Material.ItemName}</p>
                                                        <p className="text-xs text-gray-400">
                                                            {issue.Material.Subject.Name}<br />
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-2 w-48 min-w-[12rem]">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-orange-200 rounded-full flex items-center justify-center text-orange-700 font-bold text-lg flex-shrink-0">
                                                        {issue.School.SchoolType.charAt(0)}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-semibold text-gray-800 truncate text-sm">{issue.School.SchoolName}</p>
                                                        <p className="text-xs text-gray-400">{issue.School.SchoolType}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-2 w-32 min-w-[8rem]">
                                                <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-cyan-100 text-cyan-700">
                                                    {issue.Material.Category}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 w-24 min-w-[6rem] text-center">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {issue.QuantityIssued}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 w-24 min-w-[6rem] text-gray-500">
                                                {new Date(issue.DateIssued).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-3 py-2 w-40 min-w-[10rem]">
                                                <div className="flex justify-center space-x-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedIssue(issue);
                                                            setIsViewOpen(true);
                                                        }}
                                                        className="text-green-600 hover:text-green-800 text-lg px-2 py-1"
                                                        title="View"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleEdit(issue)}
                                                        className="text-blue-600 hover:text-blue-800 text-lg px-2 py-1"
                                                        title="Edit"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClick(issue)}
                                                        className="text-red-600 hover:text-red-800 text-lg px-2 py-1"
                                                        title="Delete"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                    <button
                                                        onClick={() => handleComplete(issue)}
                                                        className="text-blue-600 hover:text-blue-800 text-lg px-2 py-1"
                                                        title="Complete"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                        </svg>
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

            {/* ViewSideIssue Sliding Panel */}
            <ViewSideIssue
                isOpen={isViewOpen}
                issue={selectedIssue}
                onClose={() => setIsViewOpen(false)}
            />

            {/* CompletedIssuanceModal integration */}
            <CompletedIssuanceModal
                open={completeModalOpen}
                issue={issueToComplete}
                onClose={() => setCompleteModalOpen(false)}
                onComplete={async (dateDelivered) => {
                    if (!issueToComplete) return;
                    const res = await fetch(`/api/issue/${issueToComplete.IssueID}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ DateDelivered: dateDelivered }),
                    });
                    if (res.ok) {
                        setIssues(prev => prev.filter(i => i.IssueID !== issueToComplete.IssueID));
                        if (onToast) onToast("Issue completed!", "success");
                    } else {
                        if (onToast) onToast("Failed to complete issue.", "error");
                    }
                    setCompleteModalOpen(false);
                    setIssueToComplete(null);
                }}
            />

            {/* EditIssue Modal */}
            {isEditOpen && issueToEdit && (
                <EditIssue
                    issue={issueToEdit}
                    onSave={handleEditSave}
                    onClose={() => { setEditOpen(false); setIssueToEdit(null); }}
                />
            )}

            {/* Delete Confirmation Dialog */}
            <AnimatePresence>
                {deleteDialogOpen && issueToDelete && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
                        onClick={handleDeleteCancel}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            transition={{ duration: 0.22, ease: 'easeInOut' }}
                            className="bg-white rounded-xl shadow-lg p-6 w-full max-w-xs flex flex-col items-center"
                            onClick={e => e.stopPropagation()}
                        >
                            <h2 className="text-lg font-bold text-gray-800 mb-2">Delete Issue</h2>
                            <p className="text-sm text-gray-600 mb-4 text-center">Are you sure you want to delete this <span className="font-semibold text-red-600">Issue</span>?</p>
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