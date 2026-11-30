import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import Layout from './components/Layout.jsx';
import WelcomePage from './pages/WelcomePage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ErrorPage from './pages/ErrorPage.jsx';

// The reveal (confetti), TV board (QR code) and host panel load on demand, so
// guests' phones download less up front.
const lazyPage = (load) => async () => ({ Component: (await load()).default });

// GitHub Pages serves the app under /bumpbets/ (vite.config.js `base`), so every
// route lives under that prefix. "/bumpbets/" → "/bumpbets".
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

// `handle.title` sets document.title (see Layout). `handle.fullWidth` drops the
// 480px phone column, which only the TV board needs.
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <WelcomePage /> },
      { path: 'quiz', element: <QuizPage />, handle: { title: 'Your guesses' } },
      { path: 'results', element: <ResultsPage />, handle: { title: 'Your results' } },
      {
        path: 'reveal',
        lazy: lazyPage(() => import('./pages/RevealPage.jsx')),
        handle: { title: 'The reveal' },
      },
      {
        path: 'board',
        lazy: lazyPage(() => import('./pages/BoardPage.jsx')),
        handle: { title: 'TV board', fullWidth: true },
      },
      {
        path: 'admin',
        lazy: lazyPage(() => import('./pages/AdminPage.jsx')),
        handle: { title: 'Host panel' },
      },
      { path: '*', element: <NotFoundPage />, handle: { title: 'Page not found' } },
    ],
  },
], { basename });

const App = () => <RouterProvider router={router} />;

export default App;
