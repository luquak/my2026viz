/*
    COUNTING EVENTS
    ------------------------------------------------------------
    Small helpers that count events per day, week or month,
    per hour of the week, and per label. They all use D3.
*/
import * as d3 from "d3";

/** The time steps we can count by. Weeks start on Monday. */
export const intervals = {
    day: d3.timeDay,
    week: d3.timeMonday,
    month: d3.timeMonth
};

/**
 * A sensible time step for the data: days for up to half a year,
 * weeks for up to three years, months for anything longer.
 */
export function chooseBucket(events) {
    if (events.length < 2) return "day";
    const days = (events.at(-1).date - events[0].date) / 86_400_000;
    if (days <= 190) return "day";
    if (days <= 3 * 365) return "week";
    return "month";
}

/**
 * Counts events per day/week/month between span[0] and span[1].
 * Periods without events are included with count 0.
 * Returns [{ start: Date, end: Date, count: 42 }, …]
 */
export function countByPeriod(events, bucket, span) {
    const interval = intervals[bucket];
    const counts = d3.rollup(
        events,
        (group) => group.length,
        (d) => interval.floor(d.date).getTime()
    );
    const first = interval.floor(span[0]);
    const last = interval.offset(interval.floor(span[1]), 1);
    return interval.range(first, last).map((start) => ({
        start,
        end: interval.offset(start, 1),
        count: counts.get(start.getTime()) ?? 0
    }));
}

/**
 * Counts events for each hour of each weekday: 7 × 24 = 168 cells.
 * Returns [{ weekday: 0, hour: 0, count: 3 }, …], weekday 0 is Monday.
 */
export function countByWeekdayHour(events) {
    const cells = [];
    for (let weekday = 0; weekday < 7; weekday++) {
        for (let hour = 0; hour < 24; hour++) cells.push({ weekday, hour, count: 0 });
    }
    for (const d of events) {
        const weekday = (d.date.getDay() + 6) % 7; // JavaScript starts the week on Sunday
        cells[weekday * 24 + d.date.getHours()].count += 1;
    }
    return cells;
}

/** The most frequent labels: [{ label: "Lena", count: 455 }, …] */
export function topLabels(events, n = 5) {
    const counts = d3.rollup(
        events.filter((d) => d.label !== null),
        (group) => group.length,
        (d) => d.label
    );
    return [...counts]
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, n);
}
