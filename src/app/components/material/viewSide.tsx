'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose } from 'react-icons/io5';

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

interface ViewSideProps {
  isOpen: boolean;
  material: Material | null;
  onClose: () => void;
}

const ViewSide: React.FC<ViewSideProps> = ({ isOpen, material, onClose }) => {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when slider is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!material) return null;

  const getStatusColor = (unit: number) => {
    return unit > 0 ? 'text-green-600 bg-green-100' : 'text-yellow-600 bg-yellow-100';
  };

  const getStatusText = (unit: number) => {
    return unit > 0 ? 'Available' : 'Pending';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={onClose}
          />
          
          {/* Slider */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ 
              x: '100%', 
              opacity: 0,
              transition: { 
                x: { duration: 0.8, ease: [0.4, 0.0, 0.2, 1] },
                opacity: { duration: 0.3, ease: 'easeInOut' }
              }
            }}
            transition={{ 
              x: { duration: 0.4, ease: [0.4, 0.0, 0.2, 1] },
              opacity: { duration: 0.3, ease: 'easeInOut' }
            }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto"
          >
            {/* Header */}
            <div 
              className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">Material Details</h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full transition-colors"
                >
                  <IoClose className="w-6 h-6 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Content (no animation) */}
            <div className="p-6 space-y-6">
              {/* Material Icon and Title */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                  {material.Category.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{material.ItemName}</h3>
                  <p className="text-sm text-gray-500">ID: #{material.ItemID}</p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(material.Unit)}`}> 
                  {getStatusText(material.Unit)}
                </span>
                <span className="text-sm text-gray-500">
                  {material.Unit} unit{material.Unit !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Basic Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">LR Type</label>
                    <p className="text-gray-800 font-medium">{material.Category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Grade Level</label>
                    <p className="text-gray-800 font-medium">Grade {material.GradeLevel}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Subject</label>
                  <p className="text-gray-800 font-medium">{material.Subject.Name}</p>
                </div>
              </div>

              {/* Subject Details */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Subject Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Subject Category</label>
                    <p className="text-gray-800">{material.Subject.Category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Education Stage</label>
                    <p className="text-gray-800">{material.Subject.EducationStage}</p>
                  </div>
                </div>
                {material.Subject.Strand && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Strand</label>
                    <p className="text-gray-800">{material.Subject.Strand}</p>
                  </div>
                )}
              </div>

              {/* Additional Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Additional Information
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Date Acquired</label>
                    <p className="text-gray-800">{formatDate(material.DateAcquired)}</p>
                  </div>
                  {material.PublisherSource && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Publisher Source</label>
                      <p className="text-gray-800">{material.PublisherSource}</p>
                    </div>
                  )}
                  {material.FundingSource && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Funding Source</label>
                      <p className="text-gray-800">{material.FundingSource}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-gray-200">
                {/* Add action buttons here if needed */}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ViewSide;
