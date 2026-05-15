import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { booksAPI } from '../api/books';
import { reservationsAPI } from '../api/reservations';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import BookModal from '../components/BookModal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Books = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, bookId: null, action: null });
  const { isLibrarian, isMember } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['books', { search, page }],
    queryFn: () => booksAPI.getBooks({ search, page, limit: 12 }),
  });

  const deleteMutation = useMutation({
    mutationFn: booksAPI.deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries(['books']);
      toast.success('Book deleted successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete book');
    },
  });

  const reserveMutation = useMutation({
    mutationFn: reservationsAPI.createReservation,
    onSuccess: () => {
      queryClient.invalidateQueries(['books']);
      toast.success('Book reserved successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to reserve book');
    },
  });

  const handleDelete = (id) => {
    setConfirmDialog({
      isOpen: true,
      bookId: id,
      action: 'delete',
    });
  };

  const handleReserve = (bookId) => {
    reserveMutation.mutate(bookId);
  };

  const handleEdit = (book) => {
    setSelectedBook(book);
    setShowModal(true);
  };

  const handleAdd = () => {
    setSelectedBook(null);
    setShowModal(true);
  };

  const confirmAction = () => {
    if (confirmDialog.action === 'delete') {
      deleteMutation.mutate(confirmDialog.bookId);
    }
  };

  return (
    <Layout>
      <div className="px-4 sm:px-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Books Collection</h1>
            <p className="text-gray-600 mt-1">Browse and manage library books</p>
          </div>
          {isLibrarian && (
            <button onClick={handleAdd} className="btn btn-primary flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Book
            </button>
          )}
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search books by title, author, or ISBN..."
              className="input pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-20">
            <LoadingSpinner size="lg" />
            <p className="text-gray-600 mt-4">Loading books...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">Error: {error.message}</p>
              </div>
            </div>
          </div>
        )}

        {/* Books Grid */}
        {data && (
          <>
            {data.data.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No books found</h3>
                <p className="text-gray-600">Try adjusting your search or add a new book</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.data.map((book) => (
                  <div key={book.id} className="card hover:shadow-xl transition-shadow duration-300 group">
                    {/* Book Cover */}
                    <div className="relative mb-4 overflow-hidden rounded-lg bg-gradient-to-br from-primary-50 to-primary-100">
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center">
                          <svg className="w-20 h-20 text-primary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                      )}
                      {/* Book ID Badge */}
                      <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded-full text-xs font-mono text-gray-600 shadow">
                        #{book.id.slice(0, 8)}
                      </div>
                    </div>

                    {/* Book Info */}
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 min-h-[3.5rem]">
                      {book.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-1">by {book.author}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {book.genre}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">ISBN: {book.isbn}</p>

                    {/* Availability */}
                    <div className="flex justify-between items-center mb-4 p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">
                        <span className="font-medium">Available:</span>{' '}
                        <span className="font-bold">{book.availableCopies}</span>/{book.totalCopies}
                      </span>
                      <span
                        className={`badge ${
                          book.availableCopies > 0
                            ? 'badge-success'
                            : 'badge-danger'
                        }`}
                      >
                        {book.availableCopies > 0 ? '✓ Available' : '✗ Unavailable'}
                      </span>
                    </div>

                    {/* Actions */}
                    {isLibrarian && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleEdit(book)} 
                          className="btn btn-secondary flex-1 text-sm flex items-center justify-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(book.id)}
                          className="btn btn-danger flex-1 text-sm flex items-center justify-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </button>
                      </div>
                    )}

                    {/* Reserve Button for Members */}
                    {isMember && book.availableCopies === 0 && (
                      <button
                        onClick={() => handleReserve(book.id)}
                        disabled={reserveMutation.isPending}
                        className="btn btn-primary w-full text-sm flex items-center justify-center gap-2"
                      >
                        {reserveMutation.isPending ? (
                          <>
                            <LoadingSpinner size="sm" />
                            Reserving...
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                            Reserve Book
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {data.pagination && data.pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={!data.pagination.hasPrev}
                  className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="px-4 py-2 bg-white rounded-lg shadow">
                  Page <span className="font-bold">{data.pagination.page}</span> of{' '}
                  <span className="font-bold">{data.pagination.totalPages}</span>
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={!data.pagination.hasNext}
                  className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}

        {/* Modals */}
        {showModal && (
          <BookModal
            book={selectedBook}
            onClose={() => {
              setShowModal(false);
              setSelectedBook(null);
            }}
            onSuccess={() => {
              queryClient.invalidateQueries(['books']);
              setShowModal(false);
              setSelectedBook(null);
            }}
          />
        )}

        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={() => setConfirmDialog({ isOpen: false, bookId: null, action: null })}
          onConfirm={confirmAction}
          title="Delete Book"
          message="Are you sure you want to delete this book? This action cannot be undone."
          confirmText="Delete"
          type="danger"
        />
      </div>
    </Layout>
  );
};

export default Books;
