import { motion } from 'framer-motion';
import { BsExclamationTriangle, BsCheckCircle, BsXCircle } from 'react-icons/bs';

interface Alert {
  id: number;
  type: 'warning' | 'success' | 'error';
  message: string;
  icon: React.ComponentType<any>;
  outOfStockList?: { name: string }[];
  lowStockList?: { name: string; unit?: number }[];
}

interface AlertsProps {
  alerts: Alert[];
}

const MaterialCard = ({ material, type, unit }: { material: string; type: 'outOfStock' | 'lowStock'; unit?: number }) => {
  const getCardStyles = () => {
    switch (type) {
      case 'outOfStock':
        return 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200 text-red-800 shadow-sm hover:shadow-md';
      case 'lowStock':
        return 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 text-yellow-800 shadow-sm hover:shadow-md';
      default:
        return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200 text-gray-800 shadow-sm hover:shadow-md';
    }
  };

  const getIconColor = () => {
    switch (type) {
      case 'outOfStock':
        return 'text-red-600';
      case 'lowStock':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'outOfStock':
        return BsXCircle;
      case 'lowStock':
        return BsExclamationTriangle;
      default:
        return BsExclamationTriangle;
    }
  };

  const Icon = getIcon();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      whileHover={{ scale: 1.02 }}
      className={`p-3 rounded-lg border transition-all duration-200 ${getCardStyles()}`}
    >
      <div className="flex items-center gap-2">
        <div className={`flex-shrink-0 p-1.5 rounded-full bg-white/50 backdrop-blur-sm`}>
          <Icon className={`w-4 h-4 ${getIconColor()}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold leading-relaxed truncate">{material}</span>
            {type === 'lowStock' && unit !== undefined && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ml-2">
                {unit} left
              </span>
            )}
          </div>
          <span className="text-xs text-gray-600 capitalize">
            {type === 'outOfStock' ? 'Out of Stock' : 'Low Stock'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default function Alerts({ alerts }: AlertsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-1.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
          <BsExclamationTriangle className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Stock Alerts</h2>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
            {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'} active
          </p>
        </div>
      </div>
      
      {alerts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8"
        >
          <div className="w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
            <BsCheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-sm text-gray-500 font-medium">All systems operational</p>
          <p className="text-xs text-gray-400 mt-1">No stock alerts at this time</p>
        </motion.div>
      ) : (
        <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <motion.div 
            className="space-y-2"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.05
                }
              }
            }}
          >
            {alerts.map((alert) => {
              const materialCards: JSX.Element[] = [];
              
              // Create individual cards for out of stock materials
              if (alert.outOfStockList) {
                alert.outOfStockList.forEach((item, idx) => {
                  materialCards.push(
                    <motion.div
                      key={`out-${alert.id}-${idx}`}
                      variants={{
                        hidden: { opacity: 0, y: 10 },
                        visible: { opacity: 1, y: 0 }
                      }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                      <MaterialCard 
                        material={item.name} 
                        type="outOfStock" 
                      />
                    </motion.div>
                  );
                });
              }
              
              // Create individual cards for low stock materials
              if (alert.lowStockList) {
                alert.lowStockList.forEach((item, idx) => {
                  materialCards.push(
                    <motion.div
                      key={`low-${alert.id}-${idx}`}
                      variants={{
                        hidden: { opacity: 0, y: 10 },
                        visible: { opacity: 1, y: 0 }
                      }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                      <MaterialCard 
                        material={item.name} 
                        type="lowStock" 
                        unit={item.unit}
                      />
                    </motion.div>
                  );
                });
              }
              
              return materialCards;
            })}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
} 