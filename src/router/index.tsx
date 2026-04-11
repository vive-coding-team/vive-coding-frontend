import { createBrowserRouter } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import PdfPage from '@/pages/PdfPage';
import SolutionPage from '@/pages/SolutionPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/pdf',
    element: <PdfPage />,
  },
  {
    path: '/solution',
    element: <SolutionPage />,
  },
]);
