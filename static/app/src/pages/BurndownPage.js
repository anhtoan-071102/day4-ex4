/**
 * BurndownPage.js — Sprint burndown chart using Recharts.
 *
 * A burndown chart shows how much work remains versus the ideal (perfect
 * linear progress). The X-axis is sprint days; the Y-axis is story points
 * remaining. Two lines are drawn:
 *   • Ideal  — straight line from total points on day 0 to 0 on the last day.
 *   • Actual — real work remaining, updated each day (mock data here).
 *
 * Recharts v3 API used:
 *   LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
 * All of these are stable exports unchanged from v2.
 */

import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

/* ─── Mock burndown data ─────────────────────────────────────────────────── */

/*
 * Sprint is 14 days, starting at 84 story points.
 * The "ideal" column is computed by linearly decreasing 84 → 0.
 * The "actual" column simulates a realistic team: slow start, then
 * picking up pace, then a blocker near the end.
 */
const TOTAL_POINTS = 84;
const SPRINT_DAYS = 14;

const BURNDOWN_DATA = [
    { day: 'Day 0',  ideal: 84, actual: 84 },
    { day: 'Day 1',  ideal: 78, actual: 82 },
    { day: 'Day 2',  ideal: 72, actual: 79 },
    { day: 'Day 3',  ideal: 66, actual: 74 },
    { day: 'Day 4',  ideal: 60, actual: 68 },
    { day: 'Day 5',  ideal: 54, actual: 60 },
    { day: 'Day 6',  ideal: 48, actual: 55 },  /* weekend — no progress */
    { day: 'Day 7',  ideal: 42, actual: 55 },  /* weekend — no progress */
    { day: 'Day 8',  ideal: 36, actual: 48 },
    { day: 'Day 9',  ideal: 30, actual: 40 },
    { day: 'Day 10', ideal: 24, actual: 35 },  /* blocker found */
    { day: 'Day 11', ideal: 18, actual: 35 },  /* blocker continues */
    { day: 'Day 12', ideal: 12, actual: 28 },
    { day: 'Day 13', ideal: 6,  actual: 32 },  /* remaining work not finished */
    { day: 'Day 14', ideal: 0,  actual: 32 },  /* sprint ended with scope remaining */
];

/* ─── Styles ─────────────────────────────────────────────────────────────── */

const styles = {
    page: { maxWidth: '900px' },
    heading: {
        fontSize: '24px',
        fontWeight: 700,
        color: '#172b4d',
        marginBottom: '8px',
    },
    subheading: {
        fontSize: '14px',
        color: '#6b778c',
        marginBottom: '24px',
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '16px',
    },
    cardTitle: {
        fontSize: '12px',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        color: '#6b778c',
        marginBottom: '20px',
    },
    legend: {
        display: 'flex',
        gap: '24px',
        marginTop: '16px',
        fontSize: '13px',
    },
    legendItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    legendDot: {
        width: '12px',
        height: '12px',
        borderRadius: '50%',
    },
};

/* ─── Custom Tooltip ─────────────────────────────────────────────────────── */

/**
 * Recharts lets you override the tooltip with a custom React component.
 * This one shows both lines' values at the hovered data point.
 */
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload || payload.length === 0) return null;

    return (
        <div style={{
            backgroundColor: '#fff',
            border: '1px solid #dfe1e6',
            borderRadius: '6px',
            padding: '10px 14px',
            fontSize: '13px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        }}>
            <p style={{ fontWeight: 600, marginBottom: '6px', color: '#172b4d' }}>{label}</p>
            {payload.map((entry) => (
                <p key={entry.dataKey} style={{ color: entry.color, margin: '2px 0' }}>
                    {entry.name}: <strong>{entry.value} pts</strong>
                </p>
            ))}
        </div>
    );
}

/* ─── Component ──────────────────────────────────────────────────────────── */

function BurndownPage() {
    return (
        <div style={styles.page}>
            <h1 style={styles.heading}>Burndown Chart</h1>
            <p style={styles.subheading}>
                Sprint 42 — {TOTAL_POINTS} story points over {SPRINT_DAYS} days.
                The chart compares ideal linear progress against actual remaining work.
            </p>

            <div style={styles.card}>
                <div style={styles.cardTitle}>Story Points Remaining</div>

                {/*
                 * ResponsiveContainer makes the chart fill its parent's width.
                 * A fixed height keeps the chart readable. Width="100%" is
                 * standard for fluid layouts.
                 */}
                <ResponsiveContainer width="100%" height={380}>
                    <LineChart
                        data={BURNDOWN_DATA}
                        margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                    >
                        {/* Subtle grid lines help readers trace values. */}
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />

                        <XAxis
                            dataKey="day"
                            tick={{ fontSize: 12, fill: '#6b778c' }}
                            interval={1}
                            angle={-30}
                            textAnchor="end"
                            height={50}
                        />

                        <YAxis
                            domain={[0, TOTAL_POINTS + 10]}
                            tick={{ fontSize: 12, fill: '#6b778c' }}
                            label={{
                                value: 'Story Points',
                                angle: -90,
                                position: 'insideLeft',
                                style: { fontSize: 12, fill: '#6b778c' },
                            }}
                        />

                        <Tooltip content={<CustomTooltip />} />

                        {/* Legend is rendered by Recharts based on Line `name` props. */}
                        <Legend
                            wrapperStyle={{ fontSize: '13px', paddingTop: '12px' }}
                        />

                        {/* Ideal line: dashed grey, shows perfect linear progress. */}
                        <Line
                            type="monotone"
                            dataKey="ideal"
                            name="Ideal"
                            stroke="#6b778c"
                            strokeWidth={2}
                            strokeDasharray="6 3"
                            dot={false}
                            activeDot={{ r: 5 }}
                        />

                        {/* Actual line: solid blue, shows real team progress. */}
                        <Line
                            type="monotone"
                            dataKey="actual"
                            name="Actual"
                            stroke="#0052cc"
                            strokeWidth={2.5}
                            dot={{ r: 3, fill: '#0052cc' }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Callout box explaining what the chart shows. */}
            <div style={{
                ...styles.card,
                backgroundColor: '#fffae6',
                borderLeft: '4px solid #f79009',
            }}>
                <strong style={{ color: '#172b4d' }}>Reading this chart:</strong>
                <ul style={{ margin: '8px 0 0', paddingLeft: '20px', fontSize: '14px', color: '#172b4d' }}>
                    <li>When the <strong>Actual</strong> line is <em>above</em> the Ideal line, the team is behind schedule.</li>
                    <li>When the <strong>Actual</strong> line is <em>below</em> the Ideal line, the team is ahead of schedule.</li>
                    <li>This sprint ended with 32 story points remaining — the scope was not fully completed.</li>
                </ul>
            </div>
        </div>
    );
}

export default BurndownPage;
