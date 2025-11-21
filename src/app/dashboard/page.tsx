"use client"

import { useState, useEffect } from 'react';
import { BsExclamationTriangle, BsCheckCircle } from 'react-icons/bs';
import { FaSchool, FaBook, FaClipboardList, FaChartBar } from 'react-icons/fa';
import Sidebar from "../components/ui/sidebar";

// Import dashboard components
import MetricCard from "../components/dashboard/MetricCard";
import QuickActions from "../components/dashboard/QuickActions";
import RecentIssues from "../components/dashboard/RecentIssues";
import RecentMaterials from "../components/dashboard/RecentMaterials";
import Alerts from "../components/dashboard/Alerts";
import LoadingSpinner from "../components/dashboard/LoadingSpinner";
import ErrorMessage from "../components/dashboard/ErrorMessage";

// Types for dashboard data
interface DashboardData {
  totalMaterials: number;
  totalSchools: number;
  totalIssues: number;
  availableMaterials: number;
  recentIssues: Array<{
    id: number;
    school: string;
    material: string;
    date: string;
    quantity: number;
  }>;
  recentMaterials: Array<{
    id: number;
    name: string;
    category: string;
    subject: string;
    date: string;
  }>;
  alerts: Array<{
    id: number;
    type: 'warning' | 'success' | 'error';
    message: string;
    icon: any;
  }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    totalMaterials: 0,
    totalSchools: 0,
    totalIssues: 0,
    availableMaterials: 0,
    recentIssues: [],
    recentMaterials: [],
    alerts: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch dashboard data from API
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all data in parallel
      const [materialsRes, schoolsRes, issuesRes] = await Promise.all([
        fetch('/api/materials'),
        fetch('/api/schools'),
        fetch('/api/issue')
      ]);

      if (!materialsRes.ok || !schoolsRes.ok || !issuesRes.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const [materials, schools, issues] = await Promise.all([
        materialsRes.json(),
        schoolsRes.json(),
        issuesRes.json()
      ]);

      // Calculate metrics
      const totalMaterials = materials.length;
      const totalSchools = schools.length;
      const totalIssues = issues.length;
      
      // Calculate available materials (materials with Unit > 0)
      const availableMaterials = materials.filter((material: any) => material.Unit > 0).length;

      // Get recent issues (last 5) - sorted by date (most recent first)
      const recentIssues = issues
        .sort((a: any, b: any) => new Date(b.DateIssued).getTime() - new Date(a.DateIssued).getTime())
        .slice(0, 5)
        .map((issue: any) => ({
          id: issue.IssueID,
          school: issue.School?.SchoolName || 'Unknown School',
          material: issue.Material?.ItemName || 'Unknown Material',
          date: new Date(issue.DateIssued).toLocaleDateString(),
          quantity: issue.QuantityIssued
        }));

      // Get recent materials (last 6) - sorted by date (most recent first)
      const recentMaterials = materials
        .sort((a: any, b: any) => new Date(b.DateAcquired).getTime() - new Date(a.DateAcquired).getTime())
        .slice(0, 6)
        .map((material: any) => ({
          id: material.ItemID,
          name: material.ItemName,
          category: material.Category,
          subject: material.Subject?.Name || 'Unknown Subject',
          date: new Date(material.DateAcquired).toLocaleDateString()
        }));

      // Find all low stock materials
      const lowStockMaterials = materials.filter((material: any) => material.Unit < 10);

      const alerts = [];
      if (lowStockMaterials.length > 0) {
        alerts.push({
          id: 1,
          type: 'warning' as const,
          message: `Low on stock:`,
          icon: BsExclamationTriangle,
          lowStockList: lowStockMaterials.map((m: any) => ({
            name: m.ItemName,
            unit: m.Unit,
          })),
        });
      }

      setData({
        totalMaterials,
        totalSchools,
        totalIssues,
        availableMaterials,
        recentIssues,
        recentMaterials,
        alerts
      });

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen bg-white">
        <Sidebar />
        <div className="flex flex-col flex-1">
          <section className="bg-zinc-700 sticky top-0 z-50 w-full shadow-sm border-b">
            <div className="max-w-screen-xl mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
              <h1 className="text-xl font-semibold text-gray-50 hidden sm:block">
                Dashboard
              </h1>
            </div>
          </section>
          <main className="flex-1 overflow-auto bg-zinc-300 p-6">
            <LoadingSpinner />
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-white">
        <Sidebar />
        <div className="flex flex-col flex-1">
          <section className="bg-zinc-700 sticky top-0 z-50 w-full shadow-sm border-b">
            <div className="max-w-screen-xl mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
              <h1 className="text-xl font-semibold text-gray-50 hidden sm:block">
                Dashboard
              </h1>
            </div>
          </section>
          <main className="flex-1 overflow-auto bg-zinc-300 p-6">
            <ErrorMessage message={error} onRetry={fetchDashboardData} />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        {/* Topbar */}
        <section className="bg-zinc-700 sticky top-0 z-50 w-full shadow-sm border-b">
          <div className="max-w-screen-xl mx-auto px-6 sm:px-10 h-14 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-50 hidden sm:block">
              Dashboard
            </h1>
          </div>
        </section>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-auto bg-zinc-300 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard 
                title="Total Materials" 
                value={data.totalMaterials} 
                icon={FaBook} 
                color="bg-blue-500"
              />
              <MetricCard 
                title="Total Schools" 
                value={data.totalSchools} 
                icon={FaSchool} 
                color="bg-green-500"
              />
              <MetricCard 
                title="Total Issues" 
                value={data.totalIssues} 
                icon={FaClipboardList} 
                color="bg-purple-500"
              />
              <MetricCard 
                title="Available Materials" 
                value={data.availableMaterials} 
                icon={FaChartBar} 
                color="bg-orange-500"
              />
            </div>

            {/* Pass refreshDashboard to QuickActions */}
            <QuickActions refreshDashboard={fetchDashboardData} />

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Recent Issues */}
              <div className="lg:col-span-2">
                <RecentIssues issues={data.recentIssues} />
              </div>

              {/* Alerts & Notifications */}
              <div>
                <Alerts alerts={data.alerts} />
              </div>
            </div>

            {/* Recent Materials Added */}
            <RecentMaterials materials={data.recentMaterials} />

          </div>
        </main>
      </div>
    </div>
  );
}