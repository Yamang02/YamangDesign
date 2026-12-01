import { createRoot } from 'react-dom/client';
import { Playground } from './playground';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Playground standalone root element was not found.');
createRoot(rootElement).render(<Playground />);
