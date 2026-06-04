/**
 * Entry point for the React application.
 *
 * React 18 uses createRoot() instead of ReactDOM.render() (which was React 16/17).
 * react-router-dom v7 requires React 18 as a peer dependency, so we must use the
 * new createRoot API here.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

import '@atlaskit/css-reset';

/* Find the DOM node that Forge injects our app into, then mount React 18 root. */
const container = document.getElementById('root');
const root = createRoot(container);

root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
