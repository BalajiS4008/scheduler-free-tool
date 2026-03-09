import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerLicense } from '@syncfusion/ej2-base';
import './index.css';
import App from './App.tsx';

// Register Syncfusion community license (replace with your key)
registerLicense('YOUR_SYNCFUSION_LICENSE_KEY');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
