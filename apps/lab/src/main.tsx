import '@weasel-js/labkit/styles.css';
import './app.css';
import { IconRegistryProvider } from '@weasel-js/icons/react';
import { registerCanvasFont } from '@weasel-js/font';
import { bareOf } from '@weasel-js/labkit';
import { kitIcons } from '@weasel-js/ui-canvas/kit-icons';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { Bare } from './bare/Bare';

// The diagram's labels are canvas text in sans-serif; unregistered, they render blank.
registerCanvasFont('sans-serif');

const bare = bareOf();
if (bare) {
  document.documentElement.classList.add('fd-bare');
  // An embedder's backdrop, read from the URL, so it can only reach the page as a runtime value.
  if (bare.bg) document.documentElement.style.setProperty('--fd-bare-bg', bare.bg);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IconRegistryProvider icons={kitIcons}>{bare ? <Bare still={bare.still !== null} /> : <App />}</IconRegistryProvider>
  </StrictMode>,
);
