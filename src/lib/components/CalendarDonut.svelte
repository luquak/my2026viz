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

    function percent(val) {
        if (!total) return "0%";
        return `${Math.round((val / total) * 100)}%`;
    }
</script>

<div class="calendar-donut-layout">
    <div class="chart-box">
        <svg viewBox="{-size / 2} {-size / 2} {size} {size}" role="img" aria-label="Calendar events breakdown for Jannik, Luca, and Both">
            {#if total > 0}
                {#each arcs as slice}
                    {@const [lx, ly] = labelArc.centroid(slice)}
                    {#if slice.data.value > 0}
                        <g>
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