import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const msg = typeof reason === 'string' ? reason : reason?.message || '';
  const stack = typeof reason === 'object' && reason?.stack ? String(reason.stack) : '';
  if (stack.includes('chrome-extension://') || msg.includes('Failed to connect to MetaMask')) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
