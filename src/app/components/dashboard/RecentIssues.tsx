import { motion } from 'framer-motion';

interface RecentIssue {
  id: number;
  school: string;
  material: string;
  date: string;
  quantity: number;
}

interface RecentIssuesProps {
  issues: RecentIssue[];
}

export default function RecentIssues({ issues }: RecentIssuesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
    >
      <motion.h2 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="text-lg font-semibold text-gray-800 mb-4"
      >
        Recent Issues
      </motion.h2>
      {issues.length === 0 ? (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="text-gray-500 text-center py-8"
        >
          No recent issues found
        </motion.p>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-3"
        >
          {issues.map((issue, index) => (
            <motion.div
              key={issue.id}
              initial={{ opacity: 0, x: -30, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ 
                delay: 0.4 + (index * 0.1), 
                duration: 0.4,
                ease: "easeOut"
              }}
              whileHover={{ 
                scale: 1.01,
                x: 5,
                transition: { duration: 0.2 }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all duration-200 cursor-pointer"
            >
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (index * 0.1), duration: 0.3 }}
                className="flex-1"
              >
                <motion.p 
                  whileHover={{ color: "#7c3aed" }}
                  className="font-medium text-gray-800 transition-colors duration-200"
                >
                  {issue.school}
                </motion.p>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 + (index * 0.1), duration: 0.3 }}
                  className="text-sm text-gray-600"
                >
                  {issue.material}
                </motion.p>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + (index * 0.1), duration: 0.3 }}
                className="text-right"
              >
                <motion.p 
                  whileHover={{ scale: 1.05 }}
                  className="text-sm font-medium text-gray-800 bg-purple-100 text-purple-800 px-2 py-1 rounded-full"
                >
                  {issue.quantity} units
                </motion.p>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 + (index * 0.1), duration: 0.3 }}
                  className="text-xs text-gray-500 mt-1"
                >
                  {issue.date}
                </motion.p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
} 