<!--
    SUMMARY
    ------------------------------------------------------------
    A few sentences about the data. Text is the simplest visualization:
    rewrite it in your own words for your story.
-->
<script>
    import * as d3 from "d3";
    import { countByWeekdayHour, topLabels } from "#lib/aggregate.js";
    import { formatNumber, formatDate, formatDay, formatHour, weekdays } from "#lib/format.js";

    let { events, labelField = null } = $props();

    let first = $derived(events[0]?.date);
    let last = $derived(events.at(-1)?.date);
    let days = $derived(first ? d3.timeDay.count(d3.timeDay.floor(first), last) + 1 : 1);

    // The day with the most events: [time, count]
    let busiestDay = $derived(
        d3.greatest(
            d3.rollup(
                events,
                (group) => group.length,
                (d) => d3.timeDay.floor(d.date).getTime()
            ),
            ([, count]) => count
        )
    );

    // The hour of the week with the most events
    let busiestHour = $derived(d3.greatest(countByWeekdayHour(events), (d) => d.count));

    let top = $derived(topLabels(events, 3));
</script>

{#if events.length}
    <p class="lead">
        <strong>{formatNumber(events.length)} events</strong> between {formatDate(first)} and {formatDate(last)}:
        about <strong>{formatNumber(Math.round(events.length / days))} a day</strong>.
    </p>
    <ul>
        <li>Busiest day: <strong>{formatDay(new Date(busiestDay[0]))}</strong> with {formatNumber(busiestDay[1])} events</li>
        <li>Busiest hour of the week: <strong>{weekdays[busiestHour.weekday]}s, {formatHour(busiestHour.hour)}</strong></li>
        {#if top.length}
            <li>
                Most frequent {labelField}:
                {top.map((d) => `${d.label} (${formatNumber(d.count)})`).join(", ")}
            </li>
        {/if}
    </ul>
{:else}
    <p class="lead">No events to show.</p>
{/if}

<style>
    .lead {
        font-size: 1.15rem;
        margin: 0;
        max-width: 60ch;
    }
    ul {
        margin: 0;
        padding-left: 1.2em;
    }
</style>
