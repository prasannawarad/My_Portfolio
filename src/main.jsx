import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css'; // First, so a component's own CSS can override it.
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
