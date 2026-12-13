import { useState, useCallback } from 'react';
import { useQuery, useIsMutating } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import SearchBox from '../SearchBox/SearchBox';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import { fetchNotes } from '../../services/noteService';
import css from './App.module.css';

const PER_PAGE = 12;

interface NotesFilter {
  page: number;
  search: string;
}

export default function App() {
  const [filter, setFilter] = useState<NotesFilter>({
    page: 1,
    search: '',
  });
  const [search, setSearch] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const { page, search: debouncedSearch } = filter;

  const isCreating =
    useIsMutating({
      mutationKey: ['notes', 'create'],
    }) > 0;

  const updateSearch = useDebouncedCallback((value: string) => {
    setFilter({
      page: 1,
      search: value.trim(),
    });
  }, 500);

  const handleSearch = (value: string): void => {
    setSearch(value);
    updateSearch(value);
  };

  const handlePageChange = (nextPage: number): void => {
    setFilter((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  const { data, isPending, isError, isFetching, isPlaceholderData, isSuccess } =
    useQuery({
      queryKey: ['notes', page, debouncedSearch],
      queryFn: () =>
        fetchNotes({
          page,
          perPage: PER_PAGE,
          search: debouncedSearch,
        }),
      placeholderData: (previousData, previousQuery) =>
        previousQuery?.queryKey[2] === debouncedSearch
          ? previousData
          : undefined,
    });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleLastNoteDeleted = (): void => {
    if (page <= 1 || page !== totalPages) {
      return;
    }

    setFilter((previous) => {
      if (previous.page !== page || previous.search !== debouncedSearch) {
        return previous;
      }

      return {
        ...previous,
        page: Math.max(1, previous.page - 1),
      };
    });
  };

  const handleOpenModal = (): void => {
    setIsModalOpen(true);
  };

  const handleCloseModal = useCallback((): void => {
    setIsModalOpen(false);
  }, []);

  const handleModalDismiss = useCallback((): void => {
    if (!isCreating) {
      handleCloseModal();
    }
  }, [isCreating, handleCloseModal]);

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={search} onChange={handleSearch} />

        {!isError && totalPages > 1 && page <= totalPages && (
          <Pagination
            totalPages={totalPages}
            page={page}
            onPageChange={handlePageChange}
          />
        )}

        <button type="button" className={css.button} onClick={handleOpenModal}>
          Create note +
        </button>
      </header>

      {(isPending || isFetching) && <p role="status">Loading notes...</p>}

      {isError && <p role="alert">Failed to load notes.</p>}

      {!isError && !isPlaceholderData && notes.length > 0 && (
        <NoteList notes={notes} onLastNoteDeleted={handleLastNoteDeleted} />
      )}

      {isSuccess && !isPlaceholderData && notes.length === 0 && (
        <p>No notes found.</p>
      )}

      {isModalOpen && (
        <Modal onClose={handleModalDismiss}>
          <NoteForm onClose={handleCloseModal} />
        </Modal>
      )}
    </div>
  );
}
