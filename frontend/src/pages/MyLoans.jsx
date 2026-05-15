import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loansAPI } from '../api/loans';
import Layout from '../components/Layout';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const MyLoans = () => {
  const [page, setPage] = useState(1);
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['myLoans', { page }],
    queryFn: () => loansAPI.getMyLoans({ page, limit: 10 }),
  });

  const renewMutation = useMutation({
    mutationFn: loansAPI.renewLoan,
    onSuccess: () => {
      queryClient.invalidateQueries(['myLoans']);
      toast.success('Loan renewed successfully! New due date applied.');
      setShowRenewDialog(false);
      setSelectedLoan(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to renew loan');
      setShowRenewDialog(false);
      setSelectedLoan(null);
    },
  });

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

  const getDaysRemaining = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <Layout>
      <div className="px-4 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Loans</h1>
          <p className="text-gray-600">View and manage your borrowed books</p>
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

        {data && data.data.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No active loans</h3>
            <p className="mt-2 text-gray-500">You haven't borrowed any books yet.</p>
            <a href="/books" className="mt-4 inline-block btn btn-primary">
              Browse Books
            </a>
          </div>
        )}

        {data && data.data.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.data.map((loan) => {
                const daysRemaining = getDaysRemaining(loan.dueDate);
                const isOverdue = daysRemaining < 0;
                const isDueSoon = daysRemaining >= 0 && daysRemaining <= 3;

                return (
                  <div key={loan.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
                    {/* Book Cover */}
                    <div className="h-48 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                      {loan.book.coverImage ? (
                        <img
                          src={loan.book.coverImage}
                          alt={loan.book.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <svg className="w-20 h-20 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      )}
                    </div>

                    {/* Book Details */}
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                          {loan.book.title}
                        </h3>
                        <span className={`badge ${getStatusBadge(loan.status)} ml-2 flex-shrink-0`}>
                          {loan.status}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 mb-4">by {loan.book.author}</p>

                      {/* Loan Info */}
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Issued:</span>
                          <span className="font-medium text-gray-900">{formatDate(loan.issuedAt)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Due Date:</span>
                          <span className={`font-medium ${isOverdue ? 'text-red-600' : isDueSoon ? 'text-yellow-600' : 'text-gray-900'}`}>
                            {formatDate(loan.dueDate)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Renewals:</span>
                          <span className="font-medium text-gray-900">{loan.renewCount} / 2</span>
                        </div>
                      </div>

                      {/* Status Alert */}
                      {loan.status === 'ACTIVE' && (
                        <>
                          {isOverdue && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-3 mb-3">
                              <p className="text-sm text-red-700 font-medium">
                                ⚠️ Overdue by {Math.abs(daysRemaining)} days
                              </p>
                              <p className="text-xs text-red-600 mt-1">
                                Please return this book to avoid fines
                              </p>
                            </div>
                          )}
                          {isDueSoon && !isOverdue && (
                            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 mb-3">
                              <p className="text-sm text-yellow-700 font-medium">
                                ⏰ Due in {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'}
                              </p>
                              <p className="text-xs text-yellow-600 mt-1">
                                Consider renewing if you need more time
                              </p>
                            </div>
                          )}
                          {!isOverdue && !isDueSoon && (
                            <div className="bg-green-50 border-l-4 border-green-500 p-3 mb-3">
                              <p className="text-sm text-green-700 font-medium">
                                ✓ {daysRemaining} days remaining
                              </p>
                            </div>
                          )}
                        </>
                      )}

                      {/* Actions */}
                      {loan.status === 'ACTIVE' && loan.renewCount < 2 && (
                        <button
                          onClick={() => handleRenew(loan)}
                          className="w-full btn btn-primary flex items-center justify-center gap-2"
                          disabled={renewMutation.isPending}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Renew Loan
                        </button>
                      )}

                      {loan.status === 'ACTIVE' && loan.renewCount >= 2 && (
                        <div className="text-center text-sm text-gray-500 py-2">
                          Maximum renewals reached
                        </div>
                      )}

                      {loan.status === 'RETURNED' && (
                        <div className="text-center text-sm text-green-600 py-2 font-medium">
                          ✓ Returned on {formatDate(loan.returnedAt)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {data.pagination && data.pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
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

        {showRenewDialog && (
          <ConfirmDialog
            title="Renew Loan"
            message={`Are you sure you want to renew "${selectedLoan?.book?.title}"? This will extend your due date by 14 days.`}
            confirmText="Renew Loan"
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

export default MyLoans;
