'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose } from 'react-icons/io5';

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
};

interface ViewSideIssueProps {
  isOpen: boolean;
  issue: Issue | null;
  onClose: () => void;
}

const ViewSideIssue: React.FC<ViewSideIssueProps> = ({ isOpen, issue, onClose }) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!issue) return null;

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
                opacity: { duration: 0.3, ease: 'easeInOut' },
              },
            }}
            transition={{
              x: { duration: 0.4, ease: [0.4, 0.0, 0.2, 1] },
              opacity: { duration: 0.3, ease: 'easeInOut' },
            }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto"
          >
            {/* Header */}
            <motion.div
              className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">Issue Details</h2>
                <motion.button
                  onClick={onClose}
                  className="p-2 rounded-full transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <IoClose className="w-6 h-6 text-gray-600" />
                </motion.button>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              className="p-6 space-y-6"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              {/* Issue Icon and Title */}
              <motion.div
                className="flex items-center gap-4"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ delay: 0.3, duration: 0.3 }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                  {issue.Material.ItemName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{issue.Material.ItemName}</h3>
                  <p className="text-sm text-gray-500">Issue ID: #{issue.IssueID}</p>
                </div>
              </motion.div>

              {/* Basic Information */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ delay: 0.4, duration: 0.3 }}
              >
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Basic Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Material</label>
                    <p className="text-gray-800 font-medium">{issue.Material.ItemName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">LR Type</label>
                    <p className="text-gray-800 font-medium">{issue.Material.Category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Grade Level</label>
                    <p className="text-gray-800 font-medium">Grade {issue.Material.GradeLevel}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Quantity Issued</label>
                    <p className="text-gray-800 font-medium">{issue.QuantityIssued}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Date Issued</label>
                  <p className="text-gray-800">{formatDate(issue.DateIssued)}</p>
                </div>
              </motion.div>

              {/* School Information */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ delay: 0.5, duration: 0.3 }}
              >
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  School Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">School Name</label>
                    <p className="text-gray-800 font-medium">{issue.School.SchoolName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">School Type</label>
                    <p className="text-gray-800 font-medium">{issue.School.SchoolType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Municipality</label>
                    <p className="text-gray-800">{issue.School.Municipality}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Zone</label>
                    <p className="text-gray-800">{issue.School.Zone}</p>
                  </div>
                </div>
              </motion.div>

              {/* Material Subject Details */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ delay: 0.6, duration: 0.3 }}
              >
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Subject Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Subject</label>
                    <p className="text-gray-800">{issue.Material.Subject.Name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Subject Category</label>
                    <p className="text-gray-800">{issue.Material.Subject.Category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Education Stage</label>
                    <p className="text-gray-800">{issue.Material.Subject.EducationStage}</p>
                  </div>
                  {issue.Material.Subject.Strand && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Strand</label>
                      <p className="text-gray-800">{issue.Material.Subject.Strand}</p>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Additional Information */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ delay: 0.7, duration: 0.3 }}
              >
                <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Additional Information
                </h4>
                <div className="space-y-3">
                  {issue.Material.PublisherSource && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Publisher Source</label>
                      <p className="text-gray-800">{issue.Material.PublisherSource}</p>
                    </div>
                  )}
                  {issue.Material.FundingSource && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Funding Source</label>
                      <p className="text-gray-800">{issue.Material.FundingSource}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-500">Date Issued</label>
                    <p className="text-gray-800">{formatDate(issue.Material.DateAcquired)}</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ViewSideIssue;
