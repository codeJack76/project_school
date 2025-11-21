import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Define the types for the issue and props
interface Material {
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
}

interface School {
  SchoolID: number;
  SchoolName: string;
  SchoolType: string;
  Municipality: string;
  CongDist: number;
  Zone: string;
}

interface Issue {
  IssueID: number;
  DateIssued: string;
  SchoolID: number;
  ItemID: number;
  QuantityIssued: number;
  School: School;
  Material: Material;
}

interface CompletedIssuanceModalProps {
  open: boolean;
  issue: Issue | null;
  onClose: () => void;
  onComplete: (dateDelivered: string) => Promise<void>;
}

// Modal for completing an issuance (moving it to CompletedIssuance)
export default function CompletedIssuanceModal({ open, issue, onClose, onComplete }: CompletedIssuanceModalProps) {
  // State for the date delivered, defaulting to today in YYYY-MM-DD format
  const [dateDelivered, setDateDelivered] = useState(() => new Date().toISOString().slice(0, 10));
  // State to show loading while the completion is being processed
  const [loading, setLoading] = useState(false);

  // If the modal is not open or no issue is selected, render nothing
  if (!open || !issue) return null;

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true); // Show loading state
    await onComplete(dateDelivered); // Call the parent handler with the selected date
    setLoading(false); // Reset loading state
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose} // <-- Close on overlay click
        >
          <motion.div
            className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            onClick={e => e.stopPropagation()} // <-- Prevent close when clicking inside modal
          >
            <h2 className="text-lg font-bold mb-4">Complete Issuance</h2>
            {/* Display basic issue information */}
            <div className="mb-4">
              <div><b>Material:</b> {issue.Material.ItemName}</div>
              <div><b>School:</b> {issue.School.SchoolName}</div>
              <div><b>Quantity:</b> {issue.QuantityIssued}</div>
            </div>
            {/* Form for selecting the completion date */}
            <form onSubmit={handleSubmit}>
              <label className="block mb-2 font-medium">Date Delivered</label>
              <input
                type="date"
                value={dateDelivered}
                onChange={e => setDateDelivered(e.target.value)}
                className="border rounded px-2 py-1 w-full mb-4"
                required
              />
              {/* Action buttons */}
              <div className="flex justify-end gap-2">
                {/* Cancel button closes the modal */}
                <button type="button" onClick={onClose} className="px-4 py-1 rounded border">Cancel</button>
                {/* Complete button submits the form */}
                <button type="submit" className="px-4 py-1 rounded bg-blue-600 text-white" disabled={loading}>
                  {loading ? "Completing..." : "Complete"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 