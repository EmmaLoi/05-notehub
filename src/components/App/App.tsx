import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import SearchBox from '../SearchBox/SearchBox';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import { fetchNotes, createNote, deleteNote } from '../../services/noteService';
import type { NewNote, Note } from '../../types/note';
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
  const queryClient = useQueryClient();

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

  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['notes'],
      });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onMutate: () => ({
      filter,
      shouldMoveBack:
        !isPlaceholderData &&
        page > 1 &&
        page === totalPages &&
        notes.length === 1,
    }),
    onSuccess: async (_deletedNote, _id, context) => {
      if (context?.shouldMoveBack) {
        setFilter((previous) => {
          if (
            previous.page !== context.filter.page ||
            previous.search !== context.filter.search
          ) {
            return previous;
          }

          return {
            ...previous,
            page: Math.max(1, previous.page - 1),
          };
        });
      }

      await queryClient.invalidateQueries({
        queryKey: ['notes'],
      });
    },
  });

  const handleOpenModal = (): void => {
    createMutation.reset();
    setIsModalOpen(true);
  };

  const handleCloseModal = useCallback((): void => {
    if (!createMutation.isPending) {
      setIsModalOpen(false);
    }
  }, [createMutation.isPending]);

  const handleCreate = async (note: NewNote): Promise<void> => {
    await createMutation.mutateAsync(note);
  };

  const handleDelete = (id: Note['id']): void => {
    if (!deleteMutation.isPending) {
      deleteMutation.mutate(id);
    }
  };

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

      {deleteMutation.isError && (
        <p role="alert">Failed to delete note. Please try again.</p>
      )}

      {!isError && !isPlaceholderData && notes.length > 0 && (
        <NoteList
          notes={notes}
          onDelete={handleDelete}
          deletingId={
            deleteMutation.isPending ? deleteMutation.variables : undefined
          }
        />
      )}

      {isSuccess && !isPlaceholderData && notes.length === 0 && (
        <p>No notes found.</p>
      )}

      {isModalOpen && (
        <Modal onClose={handleCloseModal}>
          <NoteForm onSubmit={handleCreate} onCancel={handleCloseModal} />
        </Modal>
      )}
    </div>
  );
}
