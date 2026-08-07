'use client';

import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import toast, { Toaster } from 'react-hot-toast';

import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';
import Modal from '@/components/Modal/Modal';
import NoteList from '@/components/NoteList/NoteList';
import NoteForm from '@/components/NoteForm/NoteForm';
import Loader from '@/components/Loader/Loader';

import { fetchNotes } from '@/lib/api';

import css from './NotesPage.module.css';

type Props = {
  tag: string;
};

export default function Notes({ tag }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const apiTag = tag === 'all' ? undefined : tag;

  const debouncedSetSearchQuery = useDebouncedCallback(
    (value: string) => {
      setSearchQuery(value);
      setCurrentPage(1);
    },
    500
  );

  const { data, isError, isLoading } = useQuery({
    queryKey: ['notes', tag, searchQuery, currentPage],
    queryFn: () =>
      fetchNotes(searchQuery, currentPage, apiTag),
    placeholderData: keepPreviousData,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  useEffect(() => {
    if (
      searchQuery &&
      data &&
      data.notes.length === 0
    ) {
      toast.error('No notes found for your request.');
    }
  }, [data, searchQuery]);

  return (
    <>
      <Toaster />

      <div className={css.toolbar}>
        <SearchBox
          text={searchQuery}
          onSearch={debouncedSetSearchQuery}
        />

        <button
          type="button"
          className={css.button}
          onClick={() => setIsModalOpen(true)}
        >
          Create note +
        </button>
      </div>

      {totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      )}

      {isModalOpen && (
        <Modal onClose={() => setIsModalOpen(false)}>
          <NoteForm
            onCancel={() => setIsModalOpen(false)}
          />
        </Modal>
      )}

      {isLoading && <Loader />}

      {isError && <p>Something went wrong.</p>}

      {data && notes.length > 0 && (
        <NoteList notes={notes} />
      )}
    </>
  );
}