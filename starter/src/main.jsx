import { createRoot } from 'react-dom/client';
import { ClassicProvider } from 'classic-admin';
import 'classic-admin/style.css';
import { App } from './App.jsx';

createRoot(document.getElementById('root')).render(
  <ClassicProvider>
    <App />
  </ClassicProvider>,
);
