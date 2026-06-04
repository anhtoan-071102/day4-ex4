/**
 * IssuesPage.js — Sprint issues list with sortable Key column.
 *
 * The requirement allows either a plain HTML table or TanStack Table.
 * We use a plain HTML table here because:
 *  1. No extra dependency needed.
 *  2. Straightforward to implement sort logic.
 *  3. Easier to read for developers new to the codebase.
 *
 * Sorting: clicking the "Key" column header toggles asc/desc order.
 * Other columns are not sortable (could be added the same way).
 */

import React, { useState, useMemo } from 'react';

/* ─── Mock issues data ───────────────────────────────────────────────────── */

/*
 * In a production app you would fetch this from the Jira REST API:
 *   GET /rest/agile/1.0/sprint/{sprintId}/issue
 * and map the response to this shape.
 */
const MOCK_ISSUES = [
    { key: 'PROJ-12', summary: 'Fix billing calculation rounding error',       status: 'Done',        assignee: 'Alice Nguyen',  points: 5  },
    { key: 'PROJ-8',  summary: 'Add dark mode toggle to settings page',         status: 'Done',        assignee: 'Bob Tran',      points: 8  },
    { key: 'PROJ-15', summary: 'Dashboard widget slow on large datasets',        status: 'In Progress', assignee: 'Carol Le',      points: 13 },
    { key: 'PROJ-3',  summary: 'Export report to PDF',                          status: 'Done',        assignee: 'Alice Nguyen',  points: 8  },
    { key: 'PROJ-17', summary: 'Sprint burndown chart — Custom UI',             status: 'In Progress', assignee: 'Dave Pham',     points: 13 },
    { key: 'PROJ-5',  summary: 'Audit log for admin actions',                   status: 'Done',        assignee: 'Bob Tran',      points: 5  },
    { key: 'PROJ-19', summary: 'React upgrade to v18',                          status: 'In Progress', assignee: 'Carol Le',      points: 3  },
    { key: 'PROJ-21', summary: 'Integrate with Slack for notifications',        status: 'To Do',       assignee: 'Unassigned',    points: 8  },
    { key: 'PROJ-22', summary: 'Write unit tests for auth module',              status: 'To Do',       assignee: 'Dave Pham',     points: 5  },
    { key: 'PROJ-1',  summary: 'Migrate database schema to new user model',     status: 'Done',        assignee: 'Alice Nguyen',  points: 8  },
    { key: 'PROJ-9',  summary: 'Fix CORS headers on public API endpoints',      status: 'Done',        assignee: 'Bob Tran',      points: 3  },
    { key: 'PROJ-11', summary: 'Performance profiling for onboarding flow',     status: 'Done',        assignee: 'Carol Le',      points: 5  },
];

/* ─── Styles ─────────────────────────────────────────────────────────────── */

const STATUS_COLORS = {
    'Done':        { bg: '#e3fcef', color: '#006644' },
    'In Progress': { bg: '#deebff', color: '#0052cc' },
    'To Do':       { bg: '#f4f5f7', color: '#5e6c84' },
};

const styles = {
    page: { maxWidth: '960px' },
    heading: { fontSize: '24px', fontWeight: 700, color: '#172b4d', marginBottom: '8px' },
    subheading: { fontSize: '14px', color: '#6b778c', marginBottom: '24px' },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '14px',
    },
    thead: {
        backgroundColor: '#f4f5f7',
    },
    th: {
        padding: '12px 16px',
        textAlign: 'left',
        fontWeight: 600,
        fontSize: '12px',
        color: '#5e6c84',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        borderBottom: '2px solid #dfe1e6',
        whiteSpace: 'nowrap',
    },
    thSortable: {
        cursor: 'pointer',
        userSelect: 'none',
    },
    thSortActive: {
        color: '#0052cc',
    },
    td: {
        padding: '12px 16px',
        borderBottom: '1px solid #f4f5f7',
        color: '#172b4d',
        verticalAlign: 'middle',
    },
    keyLink: {
        color: '#0052cc',
        fontWeight: 600,
        textDecoration: 'none',
        fontFamily: 'monospace',
        fontSize: '13px',
    },
    badge: {
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 600,
    },
};

/* ─── Component ──────────────────────────────────────────────────────────── */

function IssuesPage() {
    /*
     * sortDir: 'asc' | 'desc'
     * Only the "Key" column is sortable in this implementation.
     * Jira keys have the format PROJECT-NUMBER, so we sort them by their
     * numeric suffix to get the natural ordering (PROJ-1, PROJ-3, PROJ-5 …).
     */
    const [sortDir, setSortDir] = useState('asc');

    /* Toggle between ascending and descending on each header click. */
    function toggleSort() {
        setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    }

    /*
     * useMemo ensures we only re-sort when sortDir changes, not on every render.
     * We spread the array before sorting to avoid mutating the original MOCK_ISSUES.
     */
    const sortedIssues = useMemo(() => {
        return [...MOCK_ISSUES].sort((a, b) => {
            const numA = extractNumber(a.key);
            const numB = extractNumber(b.key);
            return sortDir === 'asc' ? numA - numB : numB - numA;
        });
    }, [sortDir]);

    /* Arrow indicator displayed next to the sortable column header. */
    const sortArrow = sortDir === 'asc' ? ' ▲' : ' ▼';

    return (
        <div style={styles.page}>
            <h1 style={styles.heading}>Issues</h1>
            <p style={styles.subheading}>
                {MOCK_ISSUES.length} issues in Sprint 42. Click <strong>Key</strong> to sort.
            </p>

            <div style={styles.card}>
                <table style={styles.table}>
                    <thead style={styles.thead}>
                        <tr>
                            {/* Clicking "Key" triggers sort. */}
                            <th
                                style={{ ...styles.th, ...styles.thSortable, ...styles.thSortActive }}
                                onClick={toggleSort}
                                title="Click to sort by key number"
                            >
                                Key{sortArrow}
                            </th>
                            <th style={styles.th}>Summary</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Assignee</th>
                            <th style={{ ...styles.th, textAlign: 'right' }}>Points</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedIssues.map((issue) => {
                            const statusStyle = STATUS_COLORS[issue.status] || STATUS_COLORS['To Do'];
                            return (
                                <tr key={issue.key} style={{ transition: 'background 0.1s' }}>
                                    <td style={styles.td}>
                                        {/* In a real Forge app you could use router navigate
                                            or open a Jira issue modal here. */}
                                        <span style={styles.keyLink}>{issue.key}</span>
                                    </td>
                                    <td style={styles.td}>{issue.summary}</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.badge,
                                            backgroundColor: statusStyle.bg,
                                            color: statusStyle.color,
                                        }}>
                                            {issue.status}
                                        </span>
                                    </td>
                                    <td style={styles.td}>{issue.assignee}</td>
                                    <td style={{ ...styles.td, textAlign: 'right', fontWeight: 600, color: '#5e6c84' }}>
                                        {issue.points}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/**
 * Extract the numeric part from a Jira issue key like "PROJ-12" → 12.
 * Used for natural sort order (PROJ-1 < PROJ-2 < PROJ-12, not PROJ-1 < PROJ-12 < PROJ-2).
 */
function extractNumber(key) {
    const parts = key.split('-');
    return parseInt(parts[parts.length - 1], 10);
}

export default IssuesPage;
