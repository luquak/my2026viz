<script>
    //AI generated
    import * as d3 from "d3";

    let {
        data = [
            { id: "A", label: "In voice while playing together", value: 45, color: "#ff1f7a" },
            { id: "B", label: "In voice while playing single player", value: 33, color: "#22ff22" },
            { id: "C", label: "Just in voice", value: 22, color: "#ffae00" }
        ]
    } = $props();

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

    let arcs = $derived(pieGenerator(data));
    let total = $derived(d3.sum(data, (d) => d.value));

    function percent(val) {
        if (!total) return "0%";
        return `${Math.round((val / total) * 100)}%`;
    }
</script>

<div class="voice-donut-layout">
    <div class="chart-box">
        <svg viewBox="{-size / 2} {-size / 2} {size} {size}" role="img" aria-label="Discord voice activity breakdown">
            {#each arcs as slice}
                {@const [lx, ly] = labelArc.centroid(slice)}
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
            {/each}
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
    .voice-donut-layout {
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

    @media (max-width: 650px) {
        .voice-donut-layout {
            grid-template-columns: 1fr;
            gap: 1.5rem;
        }
    }
</style>