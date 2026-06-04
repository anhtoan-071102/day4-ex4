/**
 * App.js — Root component for the Sprint Dashboard.
 *
 * HOW FORGE ROUTING WORKS:
 * In a regular browser app you would use BrowserRouter, which reads the URL from
 * window.location. Forge Custom UI runs inside an <iframe> embedded in Jira;
 * the iframe doesn't own the browser address bar. Forge solves this with
 * `view.createHistory()` — it returns a History object (history v5 API) that
 * Forge keeps in sync with the parent Jira page. When the user hits F5, Jira
 * restores the last known path, so deep-links survive page refresh.
 *
 * We feed that Forge history object into react-router-dom's `unstable_HistoryRouter`,
 * which is exactly the low-level router that accepts an external History instance.
 */

import React, { useState, useEffect } from 'react';
import { unstable_HistoryRouter as HistoryRouter, Routes, Route, NavLink } from 'react-router-dom';
import { view } from '@forge/bridge';

import OverviewPage from './pages/OverviewPage';
import BurndownPage from './pages/BurndownPage';
import IssuesPage from './pages/IssuesPage';

/* ─── Inline styles ──────────────────────────────────────────────────────── */

const styles = {
    app: {
        display: 'flex',
        minHeight: '100vh',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        backgroundColor: '#f4f5f7',
    },
    sidebar: {
        width: '200px',
        backgroundColor: '#0052cc',
        padding: '24px 0',
        flexShrink: 0,
    },
    sidebarTitle: {
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: 600,
        padding: '0 20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.2)',
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
    },
    navLink: {
        display: 'block',
        padding: '10px 20px',
        color: 'rgba(255,255,255,0.8)',
        textDecoration: 'none',
        fontSize: '14px',
        transition: 'background 0.15s',
    },
    navLinkActive: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        color: '#ffffff',
        fontWeight: 600,
    },
    main: {
        flex: 1,
        padding: '32px',
        overflowY: 'auto',
    },
    loading: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        color: '#6b778c',
        fontSize: '16px',
    },
};

/* ─── Sidebar ────────────────────────────────────────────────────────────── */

/**
 * NavLink from react-router-dom v7 accepts a className function:
 *   className={({ isActive }) => isActive ? activeClass : inactiveClass}
 * We spread inline styles instead, using the same callback pattern with style={}
 */
function Sidebar() {
    const linkStyle = ({ isActive }) =>
        isActive
            ? { ...styles.navLink, ...styles.navLinkActive }
            : styles.navLink;

    return (
        <nav style={styles.sidebar}>
            <div style={styles.sidebarTitle}>Sprint Dashboard</div>
            <NavLink to="/" end style={linkStyle}>Overview</NavLink>
            <NavLink to="/burndown" style={linkStyle}>Burndown Chart</NavLink>
            <NavLink to="/issues" style={linkStyle}>Issues</NavLink>
        </nav>
    );
}

/* ─── App ────────────────────────────────────────────────────────────────── */

function App() {
    /*
     * view.createHistory() is asynchronous because Forge needs to communicate
     * with the parent Jira page to retrieve the current navigation state.
     * We store the resolved History object in local state; once it's ready
     * we render the router.
     */
    const [history, setHistory] = useState(null);

    useEffect(() => {
        view.createHistory().then((forgeHistory) => {
            /*
             * BUG FIX: Forge's history.listen() calls back with just (location),
             * but react-router-dom v7's unstable_HistoryRouter expects the
             * History v5 format: ({ action, location }).
             *
             * Without this fix, every navigation replaces the entire router state
             * with just the location object, making state.location undefined on
             * the next render → "Cannot read properties of undefined (reading 'pathname')".
             *
             * We wrap listen() to normalize the callback shape before
             * react-router-dom registers its own listener.
             */
            const _originalListen = forgeHistory.listen.bind(forgeHistory);
            forgeHistory.listen = (callback) => {
                return _originalListen((location) => {
                    callback({
                        action: forgeHistory.action || 'POP',
                        location,
                    });
                });
            };

            setHistory(forgeHistory);
        });
    }, []);

    /* Show a simple loading indicator while history is initialising. */
    if (!history) {
        return <div style={styles.loading}>Loading dashboard…</div>;
    }

    return (
        /*
         * unstable_HistoryRouter accepts any History v5 compatible object.
         * `useTransitions={false}` disables React.startTransition wrapping on
         * navigation state updates — this keeps the routing synchronous and
         * avoids any issues with Forge's bridge timing.
         */
        <HistoryRouter history={history} useTransitions={false}>
            <div style={styles.app}>
                <Sidebar />
                <main style={styles.main}>
                    <Routes>
                        {/* "/" is the Overview page (exact match via `end` on NavLink above). */}
                        <Route path="/" element={<OverviewPage />} />
                        <Route path="/burndown" element={<BurndownPage />} />
                        <Route path="/issues" element={<IssuesPage />} />

                        {/* Catch-all: redirect unknown paths back to Overview. */}
                        <Route path="*" element={<OverviewPage />} />
                    </Routes>
                </main>
            </div>
        </HistoryRouter>
    );
}

export default App;
