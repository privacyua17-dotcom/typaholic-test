import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  window.location.protocol !== 'file:' &&
  !Boolean(
    (window as { ytgame?: { IN_PLAYABLES_ENV?: boolean } }).ytgame?.IN_PLAYABLES_ENV
  )
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
