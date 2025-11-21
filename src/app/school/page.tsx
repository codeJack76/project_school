"use client"

import { useState } from "react";
import { AiOutlinePlus } from "react-icons/ai";
import Sidebar from "../components/ui/sidebar";
import SchoolTable from "../components/school/schoolTable";

export default function School() {
  const [searchType, setSearchType] = useState<'schoolId' | 'name'>('schoolId');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        {/* Topbar */}
        <section className="bg-zinc-700 sticky top-0 z-50 w-full shadow-sm border-b">
          <div className="max-w-screen-xl mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-50 hidden sm:block">
              Schools
            </h1>

            <div className="flex items-center space-x-4">
              {/* Search Section */}
              <div className="flex items-center space-x-2">
                <div className="w-30">
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value as 'schoolId' | 'name')}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white text-xs"
                  >
                    <option value="schoolId">School ID</option>
                    <option value="name">Name</option>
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
            </div>
          </div>
        </section>

        {/* Content */}
        <main className="flex-1 overflow-auto bg-zinc-300">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6 relative min-h-[70vh]">
            <SchoolTable searchType={searchType} searchQuery={searchQuery} />
          </div>
        </main>
      </div>
    </div>
  );
}