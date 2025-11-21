'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaClipboardList } from 'react-icons/fa';
import IssueSchoolModal from "@/app/components/school/issueSchool";

export type School = {
  SchoolID: number;
  SchoolName: string;
  SchoolType: string;
  Municipality: string; // This is now the filter field
  Zone: string;
};

type SortConfig = {
  key: keyof School;
  direction: 'asc' | 'desc';
};

// Utility to convert a string to title case, preserving Roman numerals
function toTitleCase(str: string) {
  const romanNumerals = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'
  ];
  return str
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(word => {
      const upper = word.toUpperCase();
      if (romanNumerals.includes(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

// Utility to get zone color classes
function getZoneColor(zone: string) {
  const z = zone.toLowerCase();
  if (z.includes('north')) return 'bg-blue-100 text-blue-800';
  if (z.includes('south')) return 'bg-red-100 text-red-800';
  if (z.includes('east')) return 'bg-yellow-100 text-yellow-800';
  if (z.includes('west')) return 'bg-green-100 text-green-800';
  if (z.includes('central')) return 'bg-purple-100 text-purple-800';
  return 'bg-gray-100 text-gray-800 group-hover:bg-gray-200 group-hover:text-gray-900';
}

// Utility to get school type color classes
function getSchoolTypeColor(type: string) {
  const t = type.toLowerCase();
  if (t.includes('high')) return 'bg-indigo-100 text-indigo-800';
  if (t.includes('elementary')) return 'bg-pink-100 text-pink-800';
  return 'bg-gray-100 text-gray-800';
}

interface SchoolTableProps {
  searchType: 'name' | 'schoolId';
  searchQuery: string;
}

export default function SchoolTable({ searchType, searchQuery }: SchoolTableProps) {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [schoolTypeFilter, setSchoolTypeFilter] = useState<string>('');
  const [municipalityFilter, setMunicipalityFilter] = useState<string>('');
  const [zoneFilter, setZoneFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const res = await fetch('/api/schools');
        const data = await res.json();
        setSchools(data);
      } catch (error) {
        console.error('Error fetching schools:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchools();
  }, []);

  const handleSort = (key: keyof School) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig?.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof School) => {
    if (sortConfig?.key !== key) return <span className="ml-1 text-gray-400">⇅</span>;
    return sortConfig.direction === 'asc' ? (
      <span className="ml-1 text-blue-600">↑</span>
    ) : (
      <span className="ml-1 text-blue-600">↓</span>
    );
  };

  const handleIssueItems = (school: School) => {
    setSelectedSchool(school);
    setShowIssueModal(true);
  };

  const handleIssueSuccess = () => {
    setShowIssueModal(false);
    setSelectedSchool(null);
  };

  // Normalize municipalities for dropdown and filtering
  const normalizedSchools = schools.map((s) => ({
    ...s,
    Municipality: s.Municipality && s.Municipality.trim() ? toTitleCase(s.Municipality.trim()) : 'Unknown',
  }));

  // Compute filtered options for each dropdown based on the other filter
  const schoolTypeOptions = Array.from(
    new Set(
      normalizedSchools
        .filter(s => !municipalityFilter || s.Municipality === municipalityFilter)
        .map(s => s.SchoolType)
    )
  ).sort();

  const municipalityOptions = Array.from(
    new Set(
      normalizedSchools
        .filter(s => !zoneFilter || s.Zone === zoneFilter)
        .filter(s => !schoolTypeFilter || s.SchoolType === schoolTypeFilter)
        .map(s => s.Municipality)
    )
  ).sort();

  const zoneOptions = Array.from(
    new Set(
      normalizedSchools
        .filter(s => (!municipalityFilter || s.Municipality === municipalityFilter))
        .map(s => s.Zone)
    )
  ).sort();

  const filteredSchools = normalizedSchools.filter((school) => {
    const typeMatch = schoolTypeFilter ? school.SchoolType === schoolTypeFilter : true;
    const municipalityMatch = municipalityFilter ? school.Municipality === municipalityFilter : true;
    const zoneMatch = zoneFilter ? school.Zone === zoneFilter : true;
    // Search functionality - search by name or school ID
    const queryMatch = searchQuery ? (
      searchType === 'name' 
        ? school.SchoolName.toLowerCase().includes(searchQuery.toLowerCase())
        : school.SchoolID.toString().includes(searchQuery)
    ) : true;
    return typeMatch && municipalityMatch && zoneMatch && queryMatch;
  });

  const sortedSchools = [...filteredSchools].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const aVal = String(a[key]).toLowerCase();
    const bVal = String(b[key]).toLowerCase();
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  if (loading) {
    return <p className="text-center text-gray-600 mt-10">Loading schools...</p>;
  }

  return (
    <>
      <div>
        {/* Inline Filter Controls */}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md font-medium transition-colors duration-200 border border-blue-200 hover:border-blue-300"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filter
            </button>
            <div className={`flex items-center gap-2 transition-all duration-300 ${showFilters ? 'visible opacity-100' : 'invisible opacity-0'}`}> 
              <div className="flex items-center gap-1">
                <label className="text-xs font-medium text-gray-700">Type:</label>
                <select
                  value={schoolTypeFilter}
                  onChange={e => setSchoolTypeFilter(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
                >
                  <option value="">All</option>
                  {schoolTypeOptions.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1">
                <label className="text-xs font-medium text-gray-700">Municipality:</label>
                <select
                  value={municipalityFilter}
                  onChange={e => setMunicipalityFilter(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
                >
                  <option value="">All</option>
                  {municipalityOptions.map(municipality => (
                    <option key={municipality} value={municipality}>{municipality}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1">
                <label className="text-xs font-medium text-gray-700">Zone:</label>
                <select
                  value={zoneFilter}
                  onChange={e => setZoneFilter(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white hover:border-gray-400"
                >
                  <option value="">All</option>
                  {zoneOptions.map(zone => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
              </div>
              {(schoolTypeFilter || municipalityFilter || zoneFilter) && (
                <button
                  onClick={() => { 
                    setSchoolTypeFilter(''); 
                    setMunicipalityFilter(''); 
                    setZoneFilter('');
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
          {(schoolTypeFilter || municipalityFilter || zoneFilter || searchQuery) && (
            <div className="flex flex-wrap gap-1 mt-2">
              {searchQuery && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  {searchType === 'name' ? 'Name' : 'School ID'}: "{searchQuery}"
                </span>
              )}
              {schoolTypeFilter && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Type: {schoolTypeFilter}
                  <button
                    onClick={() => setSchoolTypeFilter('')}
                    className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none focus:bg-blue-200"
                  >
                    <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              )}
              {municipalityFilter && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Municipality: {municipalityFilter}
                  <button
                    onClick={() => setMunicipalityFilter('')}
                    className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-green-400 hover:bg-green-200 hover:text-green-500 focus:outline-none focus:bg-green-200"
                  >
                    <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              )}
              {zoneFilter && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Zone: {zoneFilter}
                  <button
                    onClick={() => setZoneFilter('')}
                    className="ml-1 inline-flex items-center justify-center w-3 h-3 rounded-full text-yellow-400 hover:bg-yellow-200 hover:text-yellow-500 focus:outline-none focus:bg-yellow-200"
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

        {/* Legend and Table Section Side by Side */}
        <div className="flex flex-row gap-8 items-start">
          {/* Legend Section */}
          <div className="flex flex-col gap-4 min-w-[200px] p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
            <div>
              <div className="font-semibold text-xs text-gray-600 mb-2 uppercase tracking-wider">Zone Colors</div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-blue-100 border border-blue-400"></span>
                  <span className="text-xs text-gray-700">North Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-red-100 border border-red-400"></span>
                  <span className="text-xs text-gray-700">South Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-yellow-100 border border-yellow-400"></span>
                  <span className="text-xs text-gray-700">East Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-green-100 border border-green-400"></span>
                  <span className="text-xs text-gray-700">West Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-purple-100 border border-purple-400"></span>
                  <span className="text-xs text-gray-700">Central Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-gray-100 border border-gray-400"></span>
                  <span className="text-xs text-gray-700">Other Zone</span>
                </div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-xs text-gray-600 mb-2 uppercase tracking-wider">School Type Colors</div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-indigo-100 border border-indigo-400"></span>
                  <span className="text-xs text-gray-700">High School</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full bg-pink-100 border border-pink-400"></span>
                  <span className="text-xs text-gray-700">Elementary</span>
                </div>
              </div>
            </div>
          </div>
          {/* Table Section */}
          <div className="flex-1">
            <div className="bg-white shadow-lg border border-gray-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <div className="max-h-[600px] overflow-y-auto">
                  {sortedSchools.length === 0 ? (
                    <div className="text-center text-gray-400 py-10">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium">No schools found</p>
                      <p className="text-sm">Try adjusting your filters or search criteria</p>
                    </div>
                  ) : (
                    <table className="min-w-full bg-white">
                      <thead className="text-sm text-gray-500 border-b sticky top-0 bg-white z-10">
                        <tr>
                          <th className="px-2 py-2 text-left cursor-pointer transition-colors" onClick={() => handleSort('SchoolID')}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold uppercase tracking-wider">School ID</span>
                              {getSortIcon('SchoolID')}
                            </div>
                          </th>
                          <th className="px-4 py-2 text-left cursor-pointer transition-colors" onClick={() => handleSort('SchoolName')}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold uppercase tracking-wider">School Name</span>
                              {getSortIcon('SchoolName')}
                            </div>
                          </th>
                          <th className="px-4 py-2 text-left cursor-pointer transition-colors" onClick={() => handleSort('SchoolType')}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold uppercase tracking-wider">Type</span>
                              {getSortIcon('SchoolType')}
                            </div>
                          </th>
                          <th className="px-4 py-2 text-left cursor-pointer transition-colors" onClick={() => handleSort('Municipality')}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold uppercase tracking-wider">Municipality</span>
                              {getSortIcon('Municipality')}
                            </div>
                          </th>
                          <th className="px-4 py-2 text-left cursor-pointer transition-colors" onClick={() => handleSort('Zone')}>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold uppercase tracking-wider">Zone</span>
                              {getSortIcon('Zone')}
                            </div>
                          </th>
                          <th className="px-4 py-2 text-center">
                            <span className="font-semibold uppercase tracking-wider">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-gray-700 divide-y divide-gray-100">
                        {sortedSchools.map((school, index) => (
                          <motion.tr
                            key={school.SchoolID}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.03, duration: 0.25 }}
                            className="transition-colors duration-200 group"
                          >
                            <td className="px-4 py-2">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 font-mono transition-colors duration-200">
                                #{school.SchoolID.toString().padStart(5, '0')}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm transition-shadow duration-200">
                                  {school.SchoolName.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-800 text-sm truncate max-w-[160px] transition-colors duration-200">{school.SchoolName}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-2">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${getSchoolTypeColor(school.SchoolType)}`}>
                                {school.SchoolType}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <span className="text-sm font-medium text-gray-700 truncate max-w-[140px] transition-colors duration-200">{school.Municipality}</span>
                            </td>
                            <td className="px-4 py-2">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${getZoneColor(school.Zone)}`}>
                                Zone {school.Zone}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <div className="flex justify-center">
                                <button
                                  onClick={() => handleIssueItems(school)}
                                  className="text-purple-600 hover:text-purple-800 text-lg px-2 py-1 transition-colors duration-200"
                                  title="Issue Items to this School"
                                >
                                  <FaClipboardList />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Issue School Modal */}
      <IssueSchoolModal
        open={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        schoolId={selectedSchool?.SchoolID || 0}
        schoolName={selectedSchool?.SchoolName || ''}
        onSuccess={handleIssueSuccess}
      />
    </>
  );
}
