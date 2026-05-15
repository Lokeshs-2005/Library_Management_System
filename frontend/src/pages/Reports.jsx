import { useQuery } from '@tanstack/react-query';
import { reportsAPI } from '../api/reports';
import Layout from '../components/Layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const { data: topBooks } = useQuery({
    queryKey: ['topBooks'],
    queryFn: () => reportsAPI.getTopBooks(10),
  });

  const { data: overdueReport } = useQuery({
    queryKey: ['overdueReport'],
    queryFn: reportsAPI.getOverdueReport,
  });

  const { data: fineRevenue } = useQuery({
    queryKey: ['fineRevenue'],
    queryFn: () => reportsAPI.getFineRevenue(),
  });

  const { data: newMembers } = useQuery({
    queryKey: ['newMembers'],
    queryFn: () => reportsAPI.getNewMembers(),
  });

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="px-4 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Reports</h1>

        {/* Top Books */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Top 10 Most Borrowed Books
          </h2>
          {topBooks && topBooks.data.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topBooks.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="book.title"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="borrowCount" fill="#0ea5e9" name="Borrow Count" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">No data available</p>
          )}
        </div>

        {/* Overdue Books */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Overdue Books ({overdueReport?.data?.summary?.totalOverdue || 0})
          </h2>
          {overdueReport && overdueReport.data.overdueLoans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Book
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Days Overdue
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {overdueReport.data.overdueLoans.map((loan) => {
                    const daysOverdue = Math.ceil(
                      (new Date() - new Date(loan.dueDate)) / (1000 * 60 * 60 * 24)
                    );
                    return (
                      <tr key={loan.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {loan.book.title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {loan.member.user.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {formatDate(loan.dueDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                          {daysOverdue} days
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No overdue books</p>
          )}
        </div>

        {/* Fine Revenue */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Fine Revenue</h2>
          {fineRevenue && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{fineRevenue.data.summary.totalRevenue}
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Fines Paid</p>
                <p className="text-2xl font-bold text-blue-600">
                  {fineRevenue.data.summary.totalFines}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* New Members */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            New Members ({newMembers?.data?.summary?.total || 0})
          </h2>
          {newMembers && newMembers.data.summary.byType && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Students</p>
                <p className="text-2xl font-bold text-purple-600">
                  {newMembers.data.summary.byType.STUDENT || 0}
                </p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Faculty</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {newMembers.data.summary.byType.FACULTY || 0}
                </p>
              </div>
              <div className="bg-pink-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Public</p>
                <p className="text-2xl font-bold text-pink-600">
                  {newMembers.data.summary.byType.PUBLIC || 0}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Reports;
