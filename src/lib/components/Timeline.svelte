<!--
    TIMELINE
    ------------------------------------------------------------
    A bar chart: how many events happened per day, week or month.
    This is the component we extend most during the code-along.

    Props (the inputs of this component)
      events     the events to count
      bucket     "day", "week" or "month"
      span       optional [start, end]: the time range to show
                 (default: from the first to the last event)
-->
<script>
    import * as d3 from "d3";
    import { countByPeriod } from "#lib/aggregate.js";

    let { events, bucket = "day", span = null } = $props();

    // ---- SIZE ----
    // bind:clientWidth (below) keeps `width` equal to the width of the page,
    // so we draw in real pixels.
    let width = $state(800);
    let height = 260;
    let margin = { top: 24, right: 16, bottom: 30, left: 48 };

    // ---- DATA: one bin per day, week or month ----
    let bins = $derived(countByPeriod(events, bucket, span ?? d3.extent(events, (d) => d.date)));

    // ---- SCALES: data values → pixels ----
    let xScale = $derived(
        d3
            .scaleTime()
            .domain([bins[0].start, bins.at(-1).end])
            .range([margin.left, width - margin.right])
    );
    let yScale = $derived(
        d3
            .scaleLinear()
            .domain([0, d3.max(bins, (d) => d.count) || 1])
            .nice()
            .range([height - margin.bottom, margin.top])
    );

    // Date labels for the x axis, at least 44px apart so they don't overlap
    let xTicks = $derived(
        xScale.ticks(Math.floor(width / 110)).filter((tick, i, all) => i === 0 || xScale(tick) - xScale(all[i - 1]) > 44)
    );

    // Leave a 1px gap between bars when there is room for it
    let gap = $derived(xScale(bins[0].end) - xScale(bins[0].start) > 4 ? 1 : 0);
</script>

<div class="chart" bind:clientWidth={width}>
    <svg {width} {height} role="img" aria-label="Bar chart: events per {bucket}">
        <!-- y axis: grid lines and numbers -->
        {#each yScale.ticks(4) as tick}
            <line class="grid" x1={margin.left} x2={width - margin.right} y1={yScale(tick)} y2={yScale(tick)} />
            <text class="tick" x={margin.left - 8} y={yScale(tick)} dy="0.32em" text-anchor="end">{tick}</text>
        {/each}
        <text class="tick" x={0} y={margin.top - 12}>events per {bucket}</text>

        <!-- x axis: dates -->
        {#each xTicks as tick}
            <text class="tick" x={xScale(tick)} y={height - margin.bottom + 18} text-anchor="middle">{xScale.tickFormat()(tick)}</text>
        {/each}

        <!-- one bar per day, week or month -->
        {#each bins as d}
            <rect
                class="bar"
                x={xScale(d.start)}
                y={yScale(d.count)}
                width={Math.max(0.5, xScale(d.end) - xScale(d.start) - gap)}
                height={yScale(0) - yScale(d.count)}
            />
        {/each}

        <line class="baseline" x1={margin.left} x2={width - margin.right} y1={yScale(0)} y2={yScale(0)} />
    </svg>
</div>

<style>
    .chart {
        position: relative;
        min-width: 0;
    }
    svg {
        display: block;
        overflow: visible;
        user-select: none;
    }
    .grid {
        stroke: var(--grid);
    }
    .tick {
        fill: var(--muted);
        font-size: 12px;
    }
    .baseline {
        stroke: var(--muted);
    }
    .bar {
        fill: var(--accent);
    }
</style>
