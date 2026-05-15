import { useQuery } from '@tanstack/react-query';
import { reportsAPI } from '../api/reports';
import Layout from '../components/Layout';

const Dashboard = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: reportsAPI.getDashboard,
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading dashboard: {error.message}
        </div>
      </Layout>
    );
  }

  const stats = data?.data || {};

  const statCards = [
    { label: 'Total Books', value: stats.totalBooks, color: 'bg-blue-500' },
    { label: 'Total Copies', value: stats.totalCopies, color: 'bg-indigo-500' },
    { label: 'Available Copies', value: stats.availableCopies, color: 'bg-green-500' },
    { label: 'Total Members', value: stats.totalMembers, color: 'bg-purple-500' },
    { label: 'Active Loans', value: stats.activeLoans, color: 'bg-yellow-500' },
    { label: 'Overdue Loans', value: stats.overdueLoans, color: 'bg-red-500' },
    { label: 'Pending Reservations', value: stats.pendingReservations, color: 'bg-pink-500' },
    { label: 'Fine Revenue', value: `₹${stats.fineRevenue || 0}`, color: 'bg-teal-500' },
  ];

  return (
    <Layout>
      <div className="px-4 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <div key={index} className="card">
              <div className="flex items-center">
                <div className={`${stat.color} rounded-lg p-3 mr-4`}>
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <a href="/loans" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <span className="font-medium">Issue Book</span>
              </a>
              <a href="/loans" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <span className="font-medium">Return Book</span>
              </a>
              <a href="/members" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <span className="font-medium">Add Member</span>
              </a>
              <a href="/books" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <span className="font-medium">Add Book</span>
              </a>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                <span className="text-gray-600">System running smoothly</span>
              </div>
              <div className="flex items-center text-sm">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                <span className="text-gray-600">{stats.overdueLoans} overdue loans</span>
              </div>
              <div className="flex items-center text-sm">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                <span className="text-gray-600">{stats.activeLoans} active loans</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
