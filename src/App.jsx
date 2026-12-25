import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout';
import Broken from './pages/Broken';
import CaseStudy from './pages/CaseStudy';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import { SECTION_IDS } from './utils/scroll';

// The only heavy page: it brings a PDF renderer with it.
const Resume = lazy(() => import('./pages/Resume'));

const sectionRoutes = SECTION_IDS.filter((id) => id !== 'home').map((id) => ({ path: `/${id}`, element: <Home /> }));

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <Broken />,
    children: [
      {
        // A page that breaks keeps the menu and the chat around it.
        errorElement: <Broken />,
        children: [
          { path: '/', element: <Home /> },
          ...sectionRoutes,
          { path: '/work/:slug', element: <CaseStudy /> },
          { path: '/resume', element: <Resume /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

const App = () => <RouterProvider router={router} />;

export default App;
