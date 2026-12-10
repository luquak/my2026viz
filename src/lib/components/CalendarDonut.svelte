<script>
    import * as d3 from "d3";

    let { events = [] } = $props();

    const size = 260;
    const radius = size / 2;
    const innerRadius = radius * 0.52;
    const outerRadius = radius * 0.88;
    const labelRadius = radius * 0.96;

    const pieGenerator = d3.pie()
        .value((d) => d.value)
        .sort(null)
        .padAngle(0.02);

    const arcGenerator = d3.arc()
        .innerRadius(innerRadius)
        .outerRadius(outerRadius)
        .cornerRadius(4);

    const labelArc = d3.arc()
        .innerRadius(labelRadius)
        .outerRadius(labelRadius);

    let data = $derived.by(() => {
        let jannik = 0;
        let luca = 0;
        let both = 0;

        for (const e of events) {
            const rec = e.record ?? e;
            const values = Object.values(rec);
            
            // Prüft sowohl bekannte Namen als auch direkt die letzte Spalte
            const lastCol = String(rec.genre ?? rec.Genre ?? values.at(-1) ?? "")
                .trim()
                .toLowerCase();

            if (lastCol === "jannik") {
                jannik++;
            } else if (lastCol === "luca") {
                luca++;
            } else if (lastCol === "both") {
                both++;
            }
        }

        return [
            { id: "A", label: "Jannik", value: jannik, color: "#ffae00" },
            { id: "B", label: "Luca", value: luca, color: "#22ff22" },
            { id: "C", label: "Both", value: both, color: "#ff1f7a" }
        ];
    });

    let arcs = $derived(pieGenerator(data));
    let total = $derived(d3.sum(data, (d) => d.value));
    let hoveredItem = $state(null);
    let tooltipPosition = $state({ x: 8, y: 8 });

    function percent(val) {
        if (!total) return "0%";
        return `${Math.round((val / total) * 100)}%`;
    }

    function updateTooltipPosition(event) {
        const chartBox = event.currentTarget.ownerSVGElement?.parentElement;
        if (!chartBox) return;

        const bounds = chartBox.getBoundingClientRect();
        tooltipPosition = {
            x: Math.max(0, Math.min(event.clientX - bounds.left + 12, bounds.width - 220)),
            y: Math.max(0, Math.min(event.clientY - bounds.top + 12, bounds.height - 70))
        };
    }

    function showTooltip(event, item) {
        hoveredItem = item;
        updateTooltipPosition(event);
    }
</script>

<div class="calendar-donut-layout">
    <div class="chart-box">
        <svg viewBox="{-size / 2} {-size / 2} {size} {size}" role="img" aria-label="Calendar events breakdown for Jannik, Luca, and Both">
            {#if total > 0}
                {#each arcs as slice}
                    {@const [lx, ly] = labelArc.centroid(slice)}
                    {#if slice.data.value > 0}
                        <g
                            class="slice-group"
                            class:is-hovered={hoveredItem?.id === slice.data.id}
                            class:is-dimmed={hoveredItem && hoveredItem.id !== slice.data.id}
                            role="img"
                            aria-label="{slice.data.label}: {slice.data.value} events ({percent(slice.data.value)})"
                            onpointerenter={(event) => showTooltip(event, slice.data)}
                            onpointermove={updateTooltipPosition}
                            onpointerleave={() => (hoveredItem = null)}
                        >
                            <title>{slice.data.label}: {slice.data.value} events ({percent(slice.data.value)})</title>
                            <path d={arcGenerator(slice)} fill={slice.data.color} />
                            <text
                                x={lx}
                                y={ly}
                                text-anchor="middle"
                                dominant-baseline="central"
                                class="arc-letter"
                            >
                                {slice.data.id}
                            </text>
                        </g>
                    {/if}
                {/each}
            {:else}
                <circle
                    r={(innerRadius + outerRadius) / 2}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.15)"
                    stroke-width={outerRadius - innerRadius}
                />
            {/if}
        </svg>
        {#if hoveredItem}
            <div class="tooltip" style:left="{tooltipPosition.x}px" style:top="{tooltipPosition.y}px" role="tooltip">
                <strong>{hoveredItem.label}</strong>
                <div>{hoveredItem.value} events ({percent(hoveredItem.value)})</div>
            </div>
        {/if}
    </div>

    <ul class="legend">
        {#each data as item}
            <li>
                <span class="badge" style:border-color={item.color} style:color={item.color}>
                    {item.id}
                </span>
                <span class="legend-text">
                    {item.label}
                    <span class="pct">({percent(item.value)})</span>
                </span>
            </li>
        {/each}
    </ul>
</div>

<style>
    .calendar-donut-layout {
        display: grid;
        grid-template-columns: minmax(220px, 260px) 1fr;
        align-items: center;
        gap: 2.5rem;
        padding-block: 1rem;
    }

    .chart-box {
        position: relative;
        width: 100%;
        max-width: 260px;
        margin: 0 auto;
    }

    svg {
        width: 100%;
        height: auto;
        overflow: visible;
    }

    .arc-letter {
        fill: #ffffff;
        font-family: var(--font-mono, monospace);
        font-size: 0.85rem;
        font-weight: 700;
        pointer-events: none;
    }

    .slice-group {
        cursor: help;
        outline: none;
    }

    .slice-group path {
        transition: opacity 120ms ease, filter 120ms ease;
    }

    .slice-group.is-hovered path {
        filter: brightness(1.15);
    }

    .slice-group.is-dimmed path {
        opacity: 0.55;
    }

    .tooltip {
        position: absolute;
        z-index: 1;
        width: min(220px, calc(100% - 0.5rem));
        box-sizing: border-box;
        padding: 8px 10px;
        border: 1px solid var(--line);
        border-radius: 6px;
        background: var(--bg-light);
        color: var(--ink);
        font-family: var(--font-mono, monospace);
        font-size: 0.75rem;
        line-height: 1.4;
        overflow-wrap: anywhere;
        pointer-events: none;
    }

    .legend {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 1.15rem;
    }

    .legend li {
        display: flex;
        align-items: flex-start;
        gap: 0.85rem;
    }

    .badge {
        flex-shrink: 0;
        width: 1.7rem;
        height: 1.7rem;
        border: 2px solid;
        border-radius: 6px;
        display: grid;
        place-items: center;
        font-family: var(--font-mono, monospace);
        font-size: 0.85rem;
        font-weight: 700;
        margin-top: 2px;
    }

    .legend-text {
        font-family: var(--font-mono, monospace);
        font-size: 0.95rem;
        line-height: 1.45;
        color: #ffffff;
    }

    .pct {
        color: var(--muted, #a89ec9);
        font-size: 0.85rem;
        margin-left: 0.35rem;
    }
</style>