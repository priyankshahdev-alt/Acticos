import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { CmsProvider } from './cms/CmsProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <CmsProvider>
    <App />
  </CmsProvider>
);
