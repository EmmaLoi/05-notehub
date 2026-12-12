# NoteHub

NoteHub is a React application for creating, viewing, searching,
and deleting personal notes using a REST API.

## Features

- Viewing personal notes
- Server-side pagination
- Debounced search
- Creating and deleting notes
- Form validation
- Automatic cache invalidation after mutations
- Loading, error, and empty states

## Technologies

- React
- TypeScript
- Vite
- TanStack Query
- Axios
- Formik
- Yup
- React Paginate
- use-debounce
- CSS Modules
- modern-normalize
- ESLint
- Prettier

## Getting Started

1. Install dependencies:

   npm install

2. Create a `.env` file using `.env.example` as a template
   and provide your personal NoteHub API token.

3. Start the development server:

   npm run dev

## Available Scripts

| Command         | Description                          |
| --------------- | ------------------------------------ |
| npm run dev     | Start the development server         |
| npm run build   | Build the application for production |
| npm run preview | Preview the production build         |
| npm run lint    | Check code with ESLint               |
| npm run format  | Format code with Prettier            |

## API

The application uses the NoteHub REST API.

API documentation: https://notehub-public.goit.study/api/docs

## Live Demo

https://05-notehub-rosy-gamma.vercel.app/
