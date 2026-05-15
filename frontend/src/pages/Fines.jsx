import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { finesAPI } from '../api/fines';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Fines = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [showPayDialog, setShowPayDialog] = useState(false);
  const [showWaiveDialog, setShowWaiveDialog] = useState(false);
  const [selectedFine, setSelectedFine] = useState(null);
  const { isAdmin, isLibrarian } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['fines', { status, page }],
    queryFn: () => finesAPI.getFines({ status, page, limit: 10 }),
  });

  const payMutation = useMutation({
    mutationFn: finesAPI.payFine,
    onSuccess: () => {
      queryClient.invalidateQueries(['fines']);
      toast.success('Fine marked as paid');
      setShowPayDialog(false);
      setSelectedFine(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to pay fine');
      setShowPayDialog(false);
      setSelectedFine(null);
    },
  });

  const waiveMutation = useMutation({
    mutationFn: finesAPI.waiveFine,
    onSuccess: () => {
      queryClient.invalidateQueries(['fines']);
      toast.success('Fine waived successfully');
      setShowWaiveDialog(false);
      setSelectedFine(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to waive fine');
      setShowWaiveDialog(false);
      setSelectedFine(null);
    },
  });

  const handlePay = (fine) => {
    setSelectedFine(fine);
    setShowPayDialog(true);
  };

  const confirmPay = () => {
    if (selectedFine) {
      payMutation.mutate(selectedFine.id);
    }
  };

  const handleWaive = (fine) => {
    setSelectedFine(fine);
    setShowWaiveDialog(true);
  };

  const confirmWaive = () => {
    if (selectedFine) {
      waiveMutation.mutate(selectedFine.id);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      UNPAID: 'badge-danger',
      PAID: 'badge-success',
      WAIVED: 'badge-info',
    };
    return badges[status] || 'badge-info';
  };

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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Fines</h1>
        </div>

        <div className="mb-6">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input"
          >
            <option value="">All Status</option>
            <option value="UNPAID">Unpaid</option>
            <option value="PAID">Paid</option>
            <option value="WAIVED">Waived</option>
          </select>
        </div>

        {isLoading && <LoadingSpinner />}

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded shadow-md">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>Error: {error.message}</span>
            </div>
          </div>
        )}

        {data && (
          <>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Book
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reason
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    {isLibrarian && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.data.map((fine) => (
                    <tr key={fine.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {fine.member.user.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {fine.member.user.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {fine.loan.book.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {fine.loan.book.author}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ₹{fine.amount}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {fine.reason}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${getStatusBadge(fine.status)}`}>
                          {fine.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(fine.createdAt)}
                      </td>
                      {isLibrarian && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {fine.status === 'UNPAID' && (
                            <>
                              <button
                                onClick={() => handlePay(fine)}
                                className="text-green-600 hover:text-green-900 mr-3 transition-colors"
                                disabled={payMutation.isPending}
                              >
                                Mark Paid
                              </button>
                              {isAdmin && (
                                <button
                                  onClick={() => handleWaive(fine)}
                                  className="text-primary-600 hover:text-primary-900 transition-colors"
                                  disabled={waiveMutation.isPending}
                                >
                                  Waive
                                </button>
                              )}
                            </>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.pagination && (
              <div className="mt-6 flex justify-center items-center gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={!data.pagination.hasPrev}
                  className="btn btn-secondary flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-gray-700">
                  Page <span className="font-semibold">{data.pagination.page}</span> of <span className="font-semibold">{data.pagination.totalPages}</span>
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={!data.pagination.hasNext}
                  className="btn btn-secondary flex items-center gap-1"
                >
                  Next
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}

        {showPayDialog && (
          <ConfirmDialog
            title="Mark Fine as Paid"
            message={`Are you sure you want to mark this fine of ₹${selectedFine?.amount} as paid for ${selectedFine?.member?.user?.name}?`}
            confirmText="Mark Paid"
            cancelText="Cancel"
            onConfirm={confirmPay}
            onCancel={() => {
              setShowPayDialog(false);
              setSelectedFine(null);
            }}
            isLoading={payMutation.isPending}
          />
        )}

        {showWaiveDialog && (
          <ConfirmDialog
            title="Waive Fine"
            message={`Are you sure you want to waive this fine of ₹${selectedFine?.amount} for ${selectedFine?.member?.user?.name}? This action cannot be undone.`}
            confirmText="Waive Fine"
            cancelText="Cancel"
            onConfirm={confirmWaive}
            onCancel={() => {
              setShowWaiveDialog(false);
              setSelectedFine(null);
            }}
            isLoading={waiveMutation.isPending}
          />
        )}
      </div>
    </Layout>
  );
};

export default Fines;
