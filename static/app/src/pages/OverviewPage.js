/**
 * OverviewPage.js — Sprint overview with name, dates, and issue counts.
 *
 * In a real app these values would come from the Jira Agile REST API
 * (e.g. GET /rest/agile/1.0/sprint/{sprintId}). For this exercise we
 * use static mock data so the dashboard works without API credentials.
 */

import React from 'react';

/* ─── Mock data ──────────────────────────────────────────────────────────── */

const SPRINT = {
    name: 'Sprint 42 – Q2 Feature Push',
    startDate: '2026-05-26',
    endDate: '2026-06-08',
    goal: 'Ship the new dashboard module and fix critical billing bugs.',
    totalIssues: 12,
    completed: 7,
    inProgress: 3,
    toDo: 2,
    storyPoints: {
        total: 84,
        completed: 52,
        remaining: 32,
    },
};

/* ─── Styles ─────────────────────────────────────────────────────────────── */

const styles = {
    page: { maxWidth: '800px' },
    heading: {
        fontSize: '24px',
        fontWeight: 700,
        color: '#172b4d',
        marginBottom: '8px',
    },
    subheading: {
        fontSize: '16px',
        color: '#6b778c',
        marginBottom: '24px',
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        padding: '20px 24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '16px',
    },
    cardTitle: {
        fontSize: '12px',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        color: '#6b778c',
        marginBottom: '12px',
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
    },
    statBox: {
        backgroundColor: '#f4f5f7',
        borderRadius: '6px',
        padding: '16px',
        textAlign: 'center',
    },
    statValue: {
        fontSize: '32px',
        fontWeight: 700,
        color: '#0052cc',
    },
    statLabel: {
        fontSize: '12px',
        color: '#6b778c',
        marginTop: '4px',
    },
    infoRow: {
        display: 'flex',
        gap: '8px',
        marginBottom: '8px',
        fontSize: '14px',
        color: '#172b4d',
    },
    infoLabel: {
        fontWeight: 600,
        minWidth: '100px',
        color: '#6b778c',
    },
    progressBar: {
        height: '8px',
        borderRadius: '4px',
        backgroundColor: '#dfe1e6',
        marginTop: '12px',
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: '4px',
        backgroundColor: '#36b37e',
    },
};

/* ─── Component ──────────────────────────────────────────────────────────── */

function OverviewPage() {
    /* Calculate what percentage of story points are done. */
    const completionPct = Math.round(
        (SPRINT.storyPoints.completed / SPRINT.storyPoints.total) * 100
    );

    return (
        <div style={styles.page}>
            <h1 style={styles.heading}>{SPRINT.name}</h1>
            <p style={styles.subheading}>{SPRINT.goal}</p>

            {/* Sprint date information */}
            <div style={styles.card}>
                <div style={styles.cardTitle}>Sprint Details</div>

                <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Start date</span>
                    <span>{formatDate(SPRINT.startDate)}</span>
                </div>
                <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>End date</span>
                    <span>{formatDate(SPRINT.endDate)}</span>
                </div>
                <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Duration</span>
                    <span>{daysBetween(SPRINT.startDate, SPRINT.endDate)} days</span>
                </div>
                <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Total issues</span>
                    <span>{SPRINT.totalIssues}</span>
                </div>

                {/* Story point progress bar */}
                <div style={{ marginTop: '16px', fontSize: '14px', color: '#6b778c' }}>
                    Story Points: {SPRINT.storyPoints.completed} / {SPRINT.storyPoints.total} ({completionPct}%)
                </div>
                <div style={styles.progressBar}>
                    <div style={{ ...styles.progressFill, width: `${completionPct}%` }} />
                </div>
            </div>

            {/* Issue status breakdown */}
            <div style={styles.card}>
                <div style={styles.cardTitle}>Issues by Status</div>
                <div style={styles.statsGrid}>
                    <div style={styles.statBox}>
                        <div style={styles.statValue}>{SPRINT.completed}</div>
                        <div style={styles.statLabel}>Done</div>
                    </div>
                    <div style={styles.statBox}>
                        <div style={{ ...styles.statValue, color: '#0065ff' }}>{SPRINT.inProgress}</div>
                        <div style={styles.statLabel}>In Progress</div>
                    </div>
                    <div style={styles.statBox}>
                        <div style={{ ...styles.statValue, color: '#6b778c' }}>{SPRINT.toDo}</div>
                        <div style={styles.statLabel}>To Do</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/** Format an ISO date string to "May 26, 2026" style. */
function formatDate(isoString) {
    return new Date(isoString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/** Return the number of calendar days between two ISO date strings. */
function daysBetween(start, end) {
    const ms = new Date(end) - new Date(start);
    return Math.round(ms / (1000 * 60 * 60 * 24));
}

export default OverviewPage;
