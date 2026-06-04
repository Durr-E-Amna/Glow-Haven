import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#FDFAF6',
            color: '#2C3E2D',
            border: '1px solid #EDD5C8',
            borderRadius: '12px',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '13px',
            boxShadow: '0 8px 30px rgba(60,45,30,0.12)',
          },
          success: { iconTheme: { primary: '#3D5A47', secondary: '#FDFAF6' } },
          error:   { iconTheme: { primary: '#C4845A', secondary: '#FDFAF6' } },
          duration: 3000,
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
