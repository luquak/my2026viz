<!--
    ALL EVENTS
    ------------------------------------------------------------
    A scatterplot with one dot per event: the date on the x axis,
    the time of day on the y axis. Built like the temperature example
    from the intro session: data → scales → one circle per data point.
-->
<script>
    import * as d3 from "d3";

    let { events } = $props();

    const sourceColors = {
        Spotify: '#11FF00',
        Steam: '#FF007F',
        Calendar: '#00FFCC',
        Discord: '#8800FF',
        Maps: '#FFE600',
        Missing: '#94a3b8'
        };

    // bind:clientWidth (below) keeps `width` equal to the width of the page
    let width = $state(800);
    let height = 420;
    let margin = { top: 16, right: 16, bottom: 30, left: 52 };
    let canvas = $state();

    // The time of day as a number: 21:30 → 21.5
    let timeOfDay = (date) => date.getHours() + date.getMinutes() / 60;

    let xScale = $derived(
        d3
            .scaleTime()
            .domain(d3.extent(events, (d) => d.date))
            .range([margin.left, width - margin.right])
    );

    // Midnight at the top, the evening at the bottom, like a calendar
    let yScale = d3
        .scaleLinear()
        .domain([0, 24])
        .range([margin.top, height - margin.bottom]);

    let sources = $derived(
        [...new Set(events.map((d) => d.record.Standard_Source ?? "Missing"))].sort()
    );
    let colorScale = (source) => sourceColors[source] ?? '#94a3b8';

    $effect(() => {
        if (!canvas) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const context = canvas.getContext("2d");
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.clearRect(0, 0, width, height);

        for (const event of events) {
            context.beginPath();
            context.arc(
                xScale(event.date),
                yScale(timeOfDay(event.date)),
                2.5,
                0,
                Math.PI * 2
            );
            context.fillStyle = colorScale(event.record.Standard_Source ?? "Missing");
            context.globalAlpha = 0.45;
            context.fill();
        }
        context.globalAlpha = 1;
    });
</script>

<div class="chart" bind:clientWidth={width}>
    <svg {width} {height} role="img" aria-label="Scatterplot: every event by date and time of day">
        <!-- y axis: a line and a label every 3 hours -->
        {#each d3.range(0, 25, 3) as hour}
            <line class="grid" x1={margin.left} x2={width - margin.right} y1={yScale(hour)} y2={yScale(hour)} />
            <text class="tick" x={margin.left - 8} y={yScale(hour)} dy="0.32em" text-anchor="end">{hour}:00</text>
        {/each}

        <!-- x axis: dates -->
        {#each xScale.ticks(Math.floor(width / 120)) as tick}
            <text class="tick" x={xScale(tick)} y={height - margin.bottom + 18} text-anchor="middle">{xScale.tickFormat()(tick)}</text>
        {/each}

    </svg>
    <canvas bind:this={canvas} aria-hidden="true"></canvas>
    <div class="legend">
        <span>One dot per event. Times are in your computer’s time zone.</span><br>
        {#each sources as source}
            <span class="legend-item">
                <span class="swatch" style:background-color={colorScale(source)}></span>
                {source}
            </span>
        {/each}
    </div>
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
    canvas {
        position: absolute;
        inset: 0;
        pointer-events: none;
    }
    .grid {
        stroke: var(--grid);
    }
    .tick {
        fill: var(--muted);
        font-size: 12px;
    }
    .legend {
        margin: 6px 0 0;
        font-size: 0.85rem;
        color: var(--muted);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 14px;
    }
    .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 5px;
    }
    .swatch {
        width: 10px;
        height: 10px;
        border-radius: 50%;
    }
</style>
