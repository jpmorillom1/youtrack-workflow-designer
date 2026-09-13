import React from 'react';
import ReactDOM from 'react-dom/client';
import '@jetbrains/ring-ui-built/components/style.css';
import '@xyflow/react/dist/style.css';
import {ControlsHeightContext, ControlsHeight} from '@jetbrains/ring-ui-built/components/global/controls-height';

import {App} from './App';
import {YouTrackHostProvider} from './contexts/YouTrackHostProvider';
import './app.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ControlsHeightContext.Provider value={ControlsHeight.S}>
      <YouTrackHostProvider>
        <App />
      </YouTrackHostProvider>
    </ControlsHeightContext.Provider>
  </React.StrictMode>
);
