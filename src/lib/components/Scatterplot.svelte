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
    let selectedSource = $state(null);
    let visibleEvents = $derived(
        selectedSource === null
            ? events
            : events.filter((event) => (event.record.Standard_Source ?? "Missing") === selectedSource)
    );
    let hoveredEvent = $state(null);
    let tooltipPosition = $state({ x: 0, y: 0 });
    let tooltipDetails = $derived(
        hoveredEvent
            ? Object.entries(hoveredEvent.record ?? {})
                  .filter(
                      ([key, value]) =>
                          key !== "Standard_Source" &&
                          key !== "Standard_Timestamp" &&
                          value !== "" &&
                          value != null
                  )
                  .slice(0, 4)
            : []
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

        for (const event of visibleEvents) {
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

    function toggleSource(source) {
        selectedSource = selectedSource === source ? null : source;
        hoveredEvent = null;
    }

    function handlePointerMove(event) {
        const bounds = event.currentTarget.getBoundingClientRect();
        const pointerX = event.clientX - bounds.left;
        const pointerY = event.clientY - bounds.top;
        let closestEvent = null;
        let closestDistance = 64;

        for (const item of visibleEvents) {
            const dx = xScale(item.date) - pointerX;
            const dy = yScale(timeOfDay(item.date)) - pointerY;
            const distance = dx * dx + dy * dy;
            if (distance < closestDistance) {
                closestEvent = item;
                closestDistance = distance;
            }
        }

        hoveredEvent = closestEvent;
        if (closestEvent) {
            tooltipPosition = {
                x: Math.max(0, Math.min(pointerX + 12, width - 252)),
                y: Math.max(0, Math.min(pointerY + 12, height - 150))
            };
        }
    }

    function formatDate(date) {
        return new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(date);
    }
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
    <canvas
        bind:this={canvas}
        aria-hidden="true"
        onpointermove={handlePointerMove}
        onpointerleave={() => (hoveredEvent = null)}
    ></canvas>
    {#if hoveredEvent}
        <div
            class="tooltip"
            style:left="{tooltipPosition.x}px"
            style:top="{tooltipPosition.y}px"
            role="tooltip"
        >
            <strong>{hoveredEvent.record.Standard_Source ?? "Missing"}</strong>
            <div>{formatDate(hoveredEvent.date)}</div>
            {#each tooltipDetails as [key, value]}
                <div><span class="tooltip-key">{key}:</span> {value}</div>
            {/each}
        </div>
    {/if}
    <div class="legend">
        <span>Click to pick source:</span><br>
        {#each sources as source}
            <button
                type="button"
                class="legend-item"
                class:selected={selectedSource === source}
                class:dimmed={selectedSource !== null && selectedSource !== source}
                aria-pressed={selectedSource === source}
                onclick={() => toggleSource(source)}
            >
                <span class="swatch" style:background-color={colorScale(source)}></span>
                {source}
            </button>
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
        pointer-events: auto;
        touch-action: pan-y;
        cursor: crosshair;
    }
    .tooltip {
        position: absolute;
        z-index: 1;
        width: min(240px, calc(100% - 1rem));
        padding: 8px 10px;
        border: 1px solid var(--line);
        border-radius: 6px;
        background: var(--bg-light);
        color: var(--ink);
        font-size: 0.75rem;
        line-height: 1.4;
        overflow-wrap: anywhere;
        pointer-events: none;
    }
    .tooltip-key {
        color: var(--muted);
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
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
    }
    .legend-item.selected {
        color: var(--ink);
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    .legend-item.dimmed {
        opacity: 0.45;
    }
    .swatch {
        width: 10px;
        height: 10px;
        border-radius: 50%;
    }
</style>
