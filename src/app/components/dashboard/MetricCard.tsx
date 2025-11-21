import { motion } from "framer-motion";

interface MetricCardProps {
    title: string;
    value: number;
    icon: React.ComponentType<any>;
    color: string;
}

export default function MetricCard({ title, value, icon: Icon, color }: MetricCardProps) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1}}
            transition={{ duration: 0.5, ease: "easeOut" }}
            whileHover={{ scale: 1.02, y: -2, transition: { duration: 0.2 } }}
            whileTap={{ scale: 0.98, transition: { duration: 0.1 } }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                </div>
                <div className={`p-3 rounded-full ${color}`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
            </div>
        </motion.div>
    );
}