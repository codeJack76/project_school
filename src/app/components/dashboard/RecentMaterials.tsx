import { motion } from 'framer-motion';

interface RecentMaterial {
  id: number;
  name: string;
  category: string;
  subject: string;
  date: string;
}

interface RecentMaterialsProps {
  materials: RecentMaterial[];
}

export default function RecentMaterials({ materials }: RecentMaterialsProps) {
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
        Recent Materials Added
      </motion.h2>
      {materials.length === 0 ? (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="text-gray-500 text-center py-8"
        >
          No recent materials found
        </motion.p>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {materials.map((material, index) => (
            <motion.div
              key={material.id}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                delay: 0.4 + (index * 0.1), 
                duration: 0.4,
                ease: "easeOut"
              }}
              whileHover={{ 
                scale: 1.02,
                y: -2,
                transition: { duration: 0.2 }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer"
            >
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + (index * 0.1), duration: 0.3 }}
                className="flex items-center justify-between mb-2"
              >
                <motion.span 
                  whileHover={{ scale: 1.05 }}
                  className="text-xs font-medium text-gray-500 bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
                >
                  {material.category}
                </motion.span>
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 + (index * 0.1), duration: 0.3 }}
                  className="text-xs text-gray-500"
                >
                  {material.date}
                </motion.span>
              </motion.div>
              <motion.h3 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + (index * 0.1), duration: 0.3 }}
                className="font-medium text-gray-800 mb-1 hover:text-blue-700 transition-colors duration-200"
              >
                {material.name}
              </motion.h3>
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + (index * 0.1), duration: 0.3 }}
                className="text-sm text-gray-600"
              >
                {material.subject}
              </motion.p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
} 