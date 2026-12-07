/*
    FORMATTING
    ------------------------------------------------------------
    Turns numbers and dates into readable text.
    Change the language here: "en-GB" → "de-DE" writes "3. Okt. 2025".
*/
const locale = "en-GB";

/** 12345 → "12,345" */
export const formatNumber = (number) => number.toLocaleString(locale);

/** → "3 Oct 2025" */
export const formatDate = (date) => date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });

/** → "Fri 3 Oct 2025" */
export const formatDay = (date) =>
    date.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

/** → "October 2025" */
export const formatMonth = (date) => date.toLocaleDateString(locale, { month: "long", year: "numeric" });

/** → "21:14" */
export const formatTime = (date) => date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

/** A day, a week or a month, e.g. "Week of 6 Oct 2025" */
export function formatPeriod(start, bucket) {
    if (bucket === "month") return formatMonth(start);
    if (bucket === "week") return `Week of ${formatDate(start)}`;
    return formatDay(start);
}

/** An hour of the day: 21 → "21:00–22:00" */
export const formatHour = (hour) =>
    `${String(hour).padStart(2, "0")}:00–${String((hour + 1) % 24).padStart(2, "0")}:00`;

export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
