import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { loansAPI } from '../api/loans';
import { booksAPI } from '../api/books';
import { membersAPI } from '../api/members';
import Select from 'react-select';
import toast from 'react-hot-toast';
import LoadingSpinner from './LoadingSpinner';

const IssueLoanModal = ({ onClose, onSuccess }) => {
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);

  // Fetch books with available copies
  const { data: booksData, isLoading: booksLoading } = useQuery({
    queryKey: ['books-available'],
    queryFn: () => booksAPI.getBooks({ limit: 100 }),
  });

  // Fetch active members
  const { data: membersData, isLoading: membersLoading } = useQuery({
    queryKey: ['members-active'],
    queryFn: () => membersAPI.getMembers({ status: 'ACTIVE', limit: 100 }),
  });

  const issueMutation = useMutation({
    mutationFn: loansAPI.issueLoan,
    onSuccess: () => {
      toast.success('Book issued successfully!');
      onSuccess();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to issue book');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedBook || !selectedMember) {
      toast.error('Please select both book and member');
      return;
    }
    issueMutation.mutate({
      bookId: selectedBook.value,
      memberId: selectedMember.value,
    });
  };

  // Prepare book options
  const bookOptions = booksData?.data
    ?.filter((book) => book.availableCopies > 0)
    .map((book) => ({
      value: book.id,
      label: `${book.title} by ${book.author} (${book.availableCopies} available)`,
      book: book,
    })) || [];

  // Prepare member options
  const memberOptions = membersData?.data?.map((member) => ({
    value: member.id,
    label: `${member.user.name} (${member.memberId}) - ${member.user.email}`,
    member: member,
  })) || [];

  const customStyles = {
    control: (base) => ({
      ...base,
      minHeight: '42px',
      borderColor: '#d1d5db',
      '&:hover': {
        borderColor: '#0ea5e9',
      },
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected ? '#0ea5e9' : state.isFocused ? '#e0f2fe' : 'white',
      color: state.isSelected ? 'white' : '#1f2937',
    }),
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Issue Book</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Book *
            </label>
            {booksLoading ? (
              <LoadingSpinner size="sm" className="py-4" />
            ) : (
              <Select
                options={bookOptions}
                value={selectedBook}
                onChange={setSelectedBook}
                styles={customStyles}
                placeholder="Search and select a book..."
                isClearable
                isSearchable
                noOptionsMessage={() => 'No available books found'}
              />
            )}
            {selectedBook && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">{selectedBook.book.title}</p>
                <p className="text-sm text-gray-600">by {selectedBook.book.author}</p>
                <p className="text-sm text-gray-600">ISBN: {selectedBook.book.isbn}</p>
                <p className="text-sm text-green-600 font-medium">
                  Available: {selectedBook.book.availableCopies} / {selectedBook.book.totalCopies}
                </p>
              </div>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Member *
            </label>
            {membersLoading ? (
              <LoadingSpinner size="sm" className="py-4" />
            ) : (
              <Select
                options={memberOptions}
                value={selectedMember}
                onChange={setSelectedMember}
                styles={customStyles}
                placeholder="Search and select a member..."
                isClearable
                isSearchable
                noOptionsMessage={() => 'No active members found'}
              />
            )}
            {selectedMember && (
              <div className="mt-3 p-3 bg-green-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">{selectedMember.member.user.name}</p>
                <p className="text-sm text-gray-600">{selectedMember.member.user.email}</p>
                <p className="text-sm text-gray-600">Member ID: {selectedMember.member.memberId}</p>
                <p className="text-sm text-gray-600">Type: {selectedMember.member.membershipType}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="btn btn-primary flex-1 flex items-center justify-center gap-2"
              disabled={issueMutation.isPending || !selectedBook || !selectedMember}
            >
              {issueMutation.isPending ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Issuing...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Issue Book</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary flex-1"
              disabled={issueMutation.isPending}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IssueLoanModal;
