import axios from 'axios';
import type { Note, NewNote } from '../types/note';

interface FetchNotesParams {
  page: number;
  perPage: number;
  search: string;
}

interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

const api = axios.create({
  baseURL: 'https://notehub-public.goit.study/api',
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_NOTEHUB_TOKEN}`,
  },
});

export async function fetchNotes(
  params: FetchNotesParams,
): Promise<FetchNotesResponse> {
  const response = await api.get<FetchNotesResponse>('/notes', {
    params,
  });

  return response.data;
}

export async function createNote(note: NewNote): Promise<Note> {
  const response = await api.post<Note>('/notes', note);

  return response.data;
}

export async function deleteNote(id: Note['id']): Promise<Note> {
  const response = await api.delete<Note>(`/notes/${id}`);

  return response.data;
}
