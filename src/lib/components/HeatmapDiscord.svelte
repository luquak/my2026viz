<!--
    WEEKLY RHYTHM
    ------------------------------------------------------------
    A grid with one row per weekday and one column per hour.
    The darker a cell, the more events happened in that hour.
-->
<script>
    import * as d3 from "d3";
    import { countByWeekdayHour } from "#lib/aggregate.js";
    import { getDiscordData } from "#lib/dataProcessors/getDataBySource.js";

    let { events = [] } = $props();

    let width = $state(800);
    let margin = { top: 22, right: 8, bottom: 8, left: 44 };
    let height = margin.top + 7 * 26 + margin.bottom;
    let dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    let discordEvents = $derived(getDiscordData(events));
    let cells = $derived(countByWeekdayHour(discordEvents));

    let xScale = $derived(
        d3
            .scaleBand()
            .domain(d3.range(24))
            .range([margin.left, width - margin.right])
            .padding(0.08)
    );
    let yScale = d3
        .scaleBand()
        .domain(d3.range(7))
        .range([margin.top, height - margin.bottom])
        .padding(0.08);

    let maxCount = $derived(d3.max(cells, (d) => d.count) || 1);
    let colorScale = $derived(
        d3.scaleLinear()
            .domain([0, maxCount])
            .range(["#38016B", "#8800FF"])
            .interpolate(d3.interpolateRgb)
    );
</script>

<div class="chart" bind:clientWidth={width}>
    <svg {width} {height} role="img" aria-label="Heatmap of events by weekday and hour">
        {#each d3.range(0, 24, 3) as hour}
            <text class="tick" x={xScale(hour) + xScale.bandwidth() / 2} y={14} text-anchor="middle">{hour}:00</text>
        {/each}
        {#each dayNames as name, i}
            <text class="tick" x={margin.left - 8} y={yScale(i) + yScale.bandwidth() / 2} dy="0.32em" text-anchor="end">{name}</text>
        {/each}

        {#each cells as d}
            <rect
                class="cell"
                x={xScale(d.hour)}
                y={yScale(d.weekday)}
                width={xScale.bandwidth()}
                height={yScale.bandwidth()}
                rx="2"
                fill={d.count ? colorScale(d.count) : "#1A0033"}
            />
        {/each}
    </svg>
    <p class="legend">Ligher Cells: more events in that hour.</p>
</div>

<style>
    .chart {
        position: relative;
        min-width: 0;
    }
    svg {
        display: block;
        overflow: visible;
    }
    .tick {
        fill: var(--muted);
        font-size: 12px;
    }
    .legend {
        margin: 6px 0 0;
        font-size: 0.85rem;
        color: var(--muted);
    }
</style>
