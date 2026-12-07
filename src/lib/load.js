/*
    LOADING YOUR DATA
    ------------------------------------------------------------
    loadEvents() reads one or more files from the folder "static" and
    turns them into a list of EVENTS, sorted by time:

      { date: Date, label: "Lena", record: { timestamp: "…", contact: "Lena", … } }

      date    when it happened (read from the time field)
      label   the value of the label field (artist, contact, …), or null
      record  the complete original entry

    Exports are shaped very differently: some are simple lists or CSV tables,
    others hide their entries deep inside nested objects. So we look at EVERY
    object in the file and keep the ones that have the time field.

    You don't need to change this file.
*/
import * as d3 from "d3";

/**
 * Loads files from "static" and returns the events.
 * @param {string | string[]} files  e.g. "data/my-export.json" or ["data/a.json", "data/b.json"]
 * @param {string} timeField         the field that holds the time, e.g. "timestamp"
 * @param {string | null} labelField a text field to group and filter by, e.g. "artist"
 */
export async function loadEvents(files, timeField = "timestamp", labelField = null) {
    const list = Array.isArray(files) ? files : [files];

    const data = [];
    for (const file of list) {
        let text;
        try {
            text = await d3.text(file);
        } catch {
            throw new Error(`Could not load "${file}". Is the file in the folder static/${file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ""}?`);
        }
        data.push(parseFile(text, file));
    }

    const records = collectRecords(data, timeField);
    if (!records.length) {
        const found = findTimeFields(data);
        throw new Error(
            `No field "${timeField}" found in ${list.join(", ")}. ` +
                (found.length ? `Fields that contain times: ${found.join(", ")}` : "No field with dates or times found.")
        );
    }
    return toEvents(records, timeField, labelField);
}

/** Text of a file → JavaScript data (arrays and objects) */
export function parseFile(text, fileName) {
    const name = fileName.toLowerCase();
    const clean = text.replace(/^﻿/, ""); // some exports start with an invisible "BOM" character

    if (name.endsWith(".csv")) return d3.csvParse(clean);
    if (name.endsWith(".tsv")) return d3.tsvParse(clean);
    if (name.endsWith(".jsonl") || name.endsWith(".ndjson")) {
        return clean
            .split("\n")
            .filter((line) => line.trim())
            .map((line) => JSON.parse(line));
    }
    // Some archives wrap their JSON in JavaScript, e.g. "window.YTD.tweets.part0 = [ … ]"
    const start = clean.search(/[[{]/);
    return JSON.parse(start > 0 ? clean.slice(start) : clean);
}

/**
 * Visits every object inside nested data.
 * `inherited` holds the simple values (text, numbers) of all parent objects,
 * so a nested entry keeps the context it was found in.
 */
function walk(node, inherited, visit) {
    if (Array.isArray(node)) {
        for (const item of node) walk(item, inherited, visit);
    } else if (node && typeof node === "object") {
        const own = simpleValues(node);
        visit(own, inherited);
        const next = { ...inherited, ...own };
        for (const value of Object.values(node)) {
            if (value && typeof value === "object") walk(value, next, visit);
        }
    }
}

/** Only the text, number and true/false values of an object */
function simpleValues(object) {
    const result = {};
    for (const [key, value] of Object.entries(object)) {
        if (value === null || typeof value !== "object") result[key] = value;
    }
    return result;
}

/** All entries that have the time field, as simple flat objects */
export function collectRecords(data, timeField) {
    const records = [];
    walk(data, {}, (own, inherited) => {
        if (own[timeField] !== undefined) records.push({ ...inherited, ...own });
    });
    return records;
}

/** Names of fields that contain times, the most frequent first */
export function findTimeFields(data) {
    const counts = new Map();
    walk(data, {}, (own) => {
        for (const [key, value] of Object.entries(own)) {
            if (/time|date|^ts$|stamp|created/i.test(key) && parseTime(value)) {
                counts.set(key, (counts.get(key) ?? 0) + 1);
            }
        }
    });
    return [...counts].sort((a, b) => b[1] - a[1]).map(([key]) => key);
}

/** Records → events, sorted by time. Entries without a valid time are left out. */
export function toEvents(records, timeField, labelField) {
    const events = [];
    for (const record of records) {
        const date = parseTime(record[timeField]);
        if (!date) continue;
        const label = labelField && record[labelField] != null ? String(record[labelField]) : null;
        events.push({ date, label, record });
    }
    return events.sort((a, b) => a.date - b.date);
}

/*
    TIME
    Every service writes time differently. parseTime() understands:

      "2025-10-03T21:14:05Z"        ISO 8601 (Spotify, YouTube, most APIs)
      "2025-10-03 21:14:05"         space instead of T (Netflix, many CSV files)
      "2025-10-03 21:14:05 UTC"     with a time zone name at the end
      "03.10.2025 21:14"            German style
      1759518845                    Unix time in seconds (Instagram, Facebook)
      1759518845000                 Unix time in milliseconds (messages)

    Times without a time zone ("2025-10-03 21:14") are read as the time
    zone of your computer. Spotify's older "endTime" field is in UTC,
    so those times can be off by one or two hours.
*/
export function parseTime(value) {
    if (value instanceof Date) return check(value);
    if (typeof value === "number") return fromNumber(value);
    if (typeof value !== "string" || value === "") return null;

    const text = value.trim();

    // A number written as text: "1759518845"
    if (/^\d+(\.\d+)?$/.test(text)) return fromNumber(Number(text));

    // German style: 03.10.2025 or 03.10.25, optionally with a time
    const german = text.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4}),?(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (german) {
        const [, day, month, yearText, hours = "0", minutes = "0", seconds = "0"] = german;
        const year = yearText.length === 2 ? 2000 + Number(yearText) : Number(yearText);
        return check(new Date(year, month - 1, day, hours, minutes, seconds));
    }

    // "2025-10-03 21:14:05" → "2025-10-03T21:14:05", and " UTC" → "Z"
    const iso = text.replace(/^(\d{4}-\d{2}-\d{2}) (\d{1,2}:\d{2})/, "$1T$2").replace(/\s?UTC$/, "Z");
    return check(new Date(iso));
}

/** Unix time: big numbers are milliseconds, smaller ones seconds */
function fromNumber(number) {
    if (number > 1e11) return check(new Date(number));
    if (number > 1e8) return check(new Date(number * 1000));
    return null;
}

/** Only accept real dates between 1990 and 2100 */
function check(date) {
    if (Number.isNaN(date.getTime())) return null;
    const year = date.getFullYear();
    return year >= 1990 && year <= 2100 ? date : null;
}
