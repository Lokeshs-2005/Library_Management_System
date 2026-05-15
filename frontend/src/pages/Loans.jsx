import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loansAPI } from '../api/loans';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import IssueLoanModal from '../components/IssueLoanModal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Loans = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showReturnDialog, setShowReturnDialog] = useState(false);
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const { isLibrarian } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['loans', { status, page }],
    queryFn: () => loansAPI.getLoans({ status, page, limit: 10 }),
  });

  const returnMutation = useMutation({
    mutationFn: loansAPI.returnLoan,
    onSuccess: () => {
      queryClient.invalidateQueries(['loans']);
      toast.success('Book returned successfully');
      setShowReturnDialog(false);
      setSelectedLoan(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to return book');
      setShowReturnDialog(false);
      setSelectedLoan(null);
    },
  });

  const renewMutation = useMutation({
    mutationFn: loansAPI.renewLoan,
    onSuccess: () => {
      queryClient.invalidateQueries(['loans']);
      toast.success('Loan renewed successfully');
      setShowRenewDialog(false);
      setSelectedLoan(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to renew loan');
      setShowRenewDialog(false);
      setSelectedLoan(null);
    },
  });

  const handleReturn = (loan) => {
    setSelectedLoan(loan);
    setShowReturnDialog(true);
  };

  const confirmReturn = () => {
    if (selectedLoan) {
      returnMutation.mutate(selectedLoan.id);
    }
  };

  const handleRenew = (loan) => {
    setSelectedLoan(loan);
    setShowRenewDialog(true);
  };

  const confirmRenew = () => {
    if (selectedLoan) {
      renewMutation.mutate(selectedLoan.id);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      ACTIVE: 'badge-success',
      RETURNED: 'badge-info',
      OVERDUE: 'badge-danger',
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
          <h1 className="text-3xl font-bold text-gray-900">Loans</h1>
          {isLibrarian && (
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              Issue Book
            </button>
          )}
        </div>

        <div className="mb-6 flex gap-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="OVERDUE">Overdue</option>
            <option value="RETURNED">Returned</option>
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
                      Book
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Issued Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Renewals
                    </th>
                    {isLibrarian && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.data.map((loan) => (
                    <tr key={loan.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {loan.book.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {loan.book.author}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {loan.member.user.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {loan.member.user.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(loan.issuedAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(loan.dueDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${getStatusBadge(loan.status)}`}>
                          {loan.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {loan.renewCount} / 2
                      </td>
                      {isLibrarian && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {loan.status === 'ACTIVE' && (
                            <>
                              <button
                                onClick={() => handleReturn(loan)}
                                className="text-primary-600 hover:text-primary-900 mr-3 transition-colors"
                                disabled={returnMutation.isPending}
                              >
                                Return
                              </button>
                              {loan.renewCount < 2 && (
                                <button
                                  onClick={() => handleRenew(loan)}
                                  className="text-green-600 hover:text-green-900 transition-colors"
                                  disabled={renewMutation.isPending}
                                >
                                  Renew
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

        {showModal && (
          <IssueLoanModal
            onClose={() => setShowModal(false)}
            onSuccess={() => {
              queryClient.invalidateQueries(['loans']);
              setShowModal(false);
            }}
          />
        )}

        {showReturnDialog && (
          <ConfirmDialog
            title="Return Book"
            message={`Are you sure you want to return "${selectedLoan?.book?.title}" borrowed by ${selectedLoan?.member?.user?.name}?`}
            confirmText="Return"
            cancelText="Cancel"
            onConfirm={confirmReturn}
            onCancel={() => {
              setShowReturnDialog(false);
              setSelectedLoan(null);
            }}
            isLoading={returnMutation.isPending}
          />
        )}

        {showRenewDialog && (
          <ConfirmDialog
            title="Renew Loan"
            message={`Are you sure you want to renew the loan for "${selectedLoan?.book?.title}"? This will extend the due date by 14 days.`}
            confirmText="Renew"
            cancelText="Cancel"
            onConfirm={confirmRenew}
            onCancel={() => {
              setShowRenewDialog(false);
              setSelectedLoan(null);
            }}
            isLoading={renewMutation.isPending}
          />
        )}
      </div>
    </Layout>
  );
};

export default Loans;
