<script>
  import { onMount } from 'svelte';
  import { asset } from '$app/paths';
  import { csvParse } from 'd3-dsv';
  import { forceSimulation, forceX, forceY, forceCollide } from 'd3-force';
  import { select } from 'd3-selection';
  import { zoom, zoomIdentity } from 'd3-zoom';
  import { 
    buildFrameMainGenres, 
    buildFrameSubGenres,
    buildFrameTotalTime,
    buildFrameArtistsAndTitles
  } from '../dataProcessors/genreProcessor';

  const width = 1000;
  const height = 640;
  const minZoom = 1;
  const maxZoom = 8;
  const bubbleFillRatio = 0.35;
  const clusterFillRatio = 0.55;
  const screens = ['total', 'main', 'sub', 'names'];

  let categoryContainers = $state({
    Music:  { x: 310, y: 460, r: 275 },
    Gaming: { x: 795, y: 460, r: 190 }
  });

  let activeStateIndex = $state(0);
  let activeFrame = $derived(screens[activeStateIndex]);

  let simulatedFrames = $state({ total: [], main: [], sub: [], names: [] });
  let nodes = $derived(simulatedFrames[activeFrame] ?? []);

  let clusterCenters = new Map();
  let hoveredNode = $state(null);
  let svgElement;
  let zoomLayer;
  let zoomBehavior;
  let currentZoom = zoomIdentity;
  let hoverZoom = $state({ x: 0, y: 0, k: 1 });
  let atMinZoom = $state(true);
  let atMaxZoom = $state(false);

  const nodeColors = {
    Gaming: '#FF007F',
    Music: '#11FF00',

    rock: '#FA1451',
    pop: '#FF007F',
    alternative: '#8800FF',
    'hip-hop': '#00FFCC',
    'lo-fi': '#FF5100',
    metal: '#840234',
    electronica: '#FD8718',
    'k-pop': '#FB00FF',
    soundtrack: '#AE00FF',
    'classical':'#0000CB',
    'Music other': '#11FF00',

    multiplayer: '#FFAE00',
    singleplayer: '#7300FF',
    application: '#FA1451',
    'Gaming other': '#11FF00'
  };

  async function renderBubblesMain() {
    const response = await fetch(asset('data/timeline_final.csv'));
    const csvText = await response.text();
    const rawRows = csvParse(csvText);

    // 1. Zuerst Daten aufbauen
    const builtFrames = {
      total: buildFrameTotalTime(rawRows),
      main: buildFrameMainGenres(rawRows),
      sub: buildFrameSubGenres(rawRows),
      names: buildFrameArtistsAndTitles(rawRows)
    };

    // 2. Danach Container-Größen berechnen
    const musicMs = builtFrames.total.find((d) => d.category === 'Music')?.ms_played ?? 1;
    const gamingMs = builtFrames.total.find((d) => d.category === 'Gaming')?.ms_played ?? 1;
    const totalMs = musicMs + gamingMs;

    const maxCombinedDiameter = width - 80;
    const shareMusic = Math.sqrt(musicMs / totalMs);
    const shareGaming = Math.sqrt(gamingMs / totalMs);
    const scale = (maxCombinedDiameter - 25) / (2 * (shareMusic + shareGaming));

    const rMusic = Math.max(90, shareMusic * scale);
    const rGaming = Math.max(90, shareGaming * scale);

    categoryContainers = {
      Music:  { x: 40 + rMusic, y: height / 2, r: rMusic },
      Gaming: { x: 40 + rMusic * 2 + 25 + rGaming, y: height / 2, r: rGaming }
    };

    // 3. Danach Cluster-Zentren berechnen
    clusterCenters = computeClusterCenters([
      builtFrames.main,
      builtFrames.sub,
      builtFrames.names
    ]);

    // 4. Ganz zum Schluss alle 4 Frames einmalig vorberechnen
    simulatedFrames = {
      total: computePositions(builtFrames.total),
      main: computePositions(builtFrames.main),
      sub: computePositions(builtFrames.sub),
      names: computePositions(builtFrames.names)
    };
  }

  function getBubbleSizing(data) {
    const isDense = data.length > 150;
    const maxMs = data.reduce((max, d) => Math.max(max, d.ms_played), 0);

    let globalScale = Infinity;

    for (const [cat, box] of Object.entries(categoryContainers)) {
      const catNodes = data.filter((d) => d.category === cat);
      if (catNodes.length === 0) continue;

      const rawRadii = catNodes.map((d) => Math.sqrt(d.ms_played / maxMs));
      const rawAreaSum = rawRadii.reduce((sum, r) => sum + Math.PI * r * r, 0);
      const maxAllowedArea = Math.PI * box.r * box.r * bubbleFillRatio;

      const scaleForCat = Math.sqrt(maxAllowedArea / rawAreaSum);
      globalScale = Math.min(globalScale, scaleForCat);
    }

    for (const d of data) {
      const box = categoryContainers[d.category];
      if (!box) continue;
      const rawR = Math.sqrt(d.ms_played / maxMs);
      if (rawR > 0) {
        globalScale = Math.min(globalScale, (box.r * 0.45) / rawR);
      }
    }

    const minR = isDense ? 1.2 : 3.5;
    return { isDense, maxMs, globalScale, minR };
  }

  function computePositions(data) {
    if (!data || data.length === 0) return [];

    const { isDense, maxMs, globalScale, minR } = getBubbleSizing(data);
    const ticks = isDense ? 220 : 250;
    const collideIters = isDense ? 4 : 5;
    const collidePad = isDense ? 1.0 : 2.5;

    const simNodes = data.map((d) => {
      const target =
        clusterCenters.get(d.group || d.category) ||
        categoryContainers[d.category] ||
        { x: width / 2, y: height / 2 };
      const r = Math.max(minR, Math.sqrt(d.ms_played / maxMs) * globalScale);

      return {
        ...d,
        r,
        x: target.x + (Math.random() - 0.5) * 10,
        y: target.y + (Math.random() - 0.5) * 10
      };
    });

    const simulation = forceSimulation(simNodes)
      .force(
        'x',
        forceX(
          (d) =>
            clusterCenters.get(d.group || d.category)?.x ??
            categoryContainers[d.category]?.x ??
            width / 2
        ).strength(0.18)
      )
      .force(
        'y',
        forceY(
          (d) =>
            clusterCenters.get(d.group || d.category)?.y ??
            categoryContainers[d.category]?.y ??
            height / 2
        ).strength(0.18)
      )
      .force('collide', forceCollide((d) => d.r + collidePad).iterations(collideIters))
      .force('containGroup', () => {
        const innerPadding = 4;
        for (const d of simNodes) {
          const box =
            clusterCenters.get(d.group || d.category) || categoryContainers[d.category];
          if (!box) continue;

          const maxDist = Math.max(0, (box.r ?? 0) - d.r - innerPadding);
          const dx = d.x - box.x;
          const dy = d.y - box.y;
          const dist = Math.hypot(dx, dy);

          if (dist > maxDist && dist > 0) {
            d.x = box.x + (dx / dist) * maxDist;
            d.y = box.y + (dy / dist) * maxDist;
          }
        }
      })
      .force('containCategory', () => {
        for (const d of simNodes) {
          const box = categoryContainers[d.category];
          if (!box) continue;

          const maxDist = Math.max(0, box.r - d.r - 2);
          const dx = d.x - box.x;
          const dy = d.y - box.y;
          const dist = Math.hypot(dx, dy);

          if (dist > maxDist && dist > 0) {
            d.x = box.x + (dx / dist) * maxDist;
            d.y = box.y + (dy / dist) * maxDist;
          }
        }
      })
      .stop();

    for (let i = 0; i < ticks; i++) {
      simulation.tick();
    }

    return simNodes;
  }

  function computeClusterCenters(frames) {
    const groupStats = new Map();

    for (const data of frames) {
      if (data.length === 0) continue;

      const { maxMs, globalScale, minR } = getBubbleSizing(data);
      const frameStats = new Map();
      for (const d of data) {
        const key = d.group || d.category;
        const radius = Math.max(minR, Math.sqrt(d.ms_played / maxMs) * globalScale);
        const group = frameStats.get(key) ?? {
          id: key,
          category: d.category,
          radiusSquaredSum: 0
        };
        group.radiusSquaredSum += radius * radius;
        frameStats.set(key, group);
      }

      for (const [key, frameGroup] of frameStats) {
        const group = groupStats.get(key);
        if (!group) {
          groupStats.set(key, frameGroup);
        } else {
          group.radiusSquaredSum = Math.max(
            group.radiusSquaredSum,
            frameGroup.radiusSquaredSum
          );
        }
      }
    }

    const clusterNodes = Array.from(groupStats.values()).map((g, i) => {
      const box = categoryContainers[g.category];
      return {
        ...g,
        clusterR: Math.sqrt(g.radiusSquaredSum / clusterFillRatio) + 8,
        x: box.x + ((i % 3) - 1) * 30,
        y: box.y + ((i % 4) - 1.5) * 30
      };
    });

    const clusterSim = forceSimulation(clusterNodes)
      .force('x', forceX((d) => categoryContainers[d.category].x).strength(0.15))
      .force('y', forceY((d) => categoryContainers[d.category].y).strength(0.15))
      .force('collide', forceCollide((d) => d.clusterR + 6).iterations(6))
      .force('containCluster', () => {
        for (const c of clusterNodes) {
          const box = categoryContainers[c.category];
          const maxDist = Math.max(0, box.r - c.clusterR - 12);
          const dx = c.x - box.x;
          const dy = c.y - box.y;
          const dist = Math.hypot(dx, dy);
          if (dist > maxDist) {
            c.x = box.x + (dx / dist) * maxDist;
            c.y = box.y + (dy / dist) * maxDist;
          }
        }
      })
      .stop();

    for (let i = 0; i < 250; i++) {
      clusterSim.tick();
    }

    const centers = new Map();
    for (const [category, box] of Object.entries(categoryContainers)) {
      centers.set(category, box);
    }

    for (const c of clusterNodes) {
      centers.set(c.id, { x: c.x, y: c.y, r: c.clusterR });
    }

    return centers;
  }

  function zoomBy(factor) {
    if (svgElement && zoomBehavior) {
      select(svgElement).call(zoomBehavior.scaleBy, factor);
    }
  }

  function resetZoom() {
    if (svgElement && zoomBehavior) {
      select(svgElement).call(zoomBehavior.transform, zoomIdentity);
    }
  }

  function showHover(node) {
    hoveredNode = node;
    hoverZoom = { x: currentZoom.x, y: currentZoom.y, k: currentZoom.k };
  }

  onMount(() => {
    renderBubblesMain();

    zoomBehavior = zoom()
      .scaleExtent([minZoom, maxZoom])
      .extent([[0, 0], [width, height]])
      .translateExtent([[0, 0], [width, height]])
      .on('zoom', ({ transform }) => {
        currentZoom = transform;
        atMinZoom = transform.k <= minZoom + 1e-3;
        atMaxZoom = transform.k >= maxZoom - 1e-3;
        if (hoveredNode) {
          hoverZoom = { x: transform.x, y: transform.y, k: transform.k };
        }
        select(zoomLayer).attr('transform', transform.toString());
      });

    select(svgElement).call(zoomBehavior);

    return () => select(svgElement).on('.zoom', null);
  });
</script>

<div class="chart-window">
  <svg bind:this={svgElement} viewBox="0 0 {width} {height}" class="bubble-chart">
    <g bind:this={zoomLayer}>
  <!-- Outline Bubbles um Music & Gaming -->
  {#if activeFrame !== 'total'}
    {#each Object.entries(categoryContainers) as [category, box] (category)}
      <g transform="translate({box.x}, {box.y})" style="pointer-events: none;">
        <circle
          r={box.r}
          fill="none"
          stroke={nodeColors[category] || '#ffffff'}
          stroke-width="2"
          stroke-dasharray="6 6"
          opacity="0.6"
        />
        <text
          y={-box.r - 12}
          text-anchor="middle"
          fill={nodeColors[category] || '#ffffff'}
          font-size="15"
          font-weight="600"
        >
          {category}
        </text>
      </g>
    {/each}
  {/if}

  <!-- Eigentliche Daten-Bubbles -->
  {#each nodes as node (node.id)}
    {@const maxTextWidth = node.r * 1.65}
    {@const fittedFontSize = Math.min(12, maxTextWidth / (node.id.length * 0.68))}

    <g 
      transform="translate({node.x},{node.y})"
      onmouseenter={() => showHover(node)}
      onmouseleave={() => (hoveredNode = null)}
      role="group"
    >
      <circle r={node.r} fill={nodeColors[node.group] || nodeColors[node.category] || '#94a3b8'} />

      {#if fittedFontSize >= 4.5}
        <text
          fill='#1A0033'
          text-anchor="middle"
          dy="0.35em"
          font-size={fittedFontSize}
          font-weight="600"
        >
          {node.id}
        </text>
      {/if}
    </g>
  {/each}
    </g>

  <!-- Hover Tag remains outside the zoomed layer so its text stays readable. -->
  {#if hoveredNode}
    {@const labelText =
      (activeFrame === 'sub' || activeFrame === 'names') && hoveredNode.group
        ? `${hoveredNode.id} (${hoveredNode.group})`
        : hoveredNode.id}
    {@const tagHeight = 24}
    {@const tagWidth = Math.min(labelText.length * 8.5 + 24, width - 32)}
    {@const maxLabelLength = Math.max(1, Math.floor((tagWidth - 24) / 8.5))}
    {@const visibleLabel =
      labelText.length > maxLabelLength
        ? `${labelText.slice(0, maxLabelLength - 1)}…`
        : labelText}
    {@const nodeX = hoverZoom.x + hoveredNode.x * hoverZoom.k}
    {@const nodeY = hoverZoom.y + hoveredNode.y * hoverZoom.k}
    {@const nodeRadius = hoveredNode.r * hoverZoom.k}
    {@const tagX = Math.max(
      tagWidth / 2 + 16,
      Math.min(nodeX, width - tagWidth / 2 - 16)
    )}
    {@const tagBelowY = nodeY + nodeRadius + 6}
    {@const tagY =
      tagBelowY + tagHeight <= height - 8
        ? tagBelowY
        : Math.max(8, nodeY - nodeRadius - tagHeight - 6)}

    <g 
      transform="translate({tagX}, {tagY})"
      style="pointer-events: none;"
    >
      <rect
        x={-tagWidth / 2}
        width={tagWidth}
        height={tagHeight}
        fill="#1A0033"
        rx="8"
        ry="8"
      />
      <text 
        text-anchor="middle" 
        y="12" 
        dominant-baseline="central"
        fill="white"
        font-size="13"
      >{visibleLabel}</text>
    </g>
  {/if}
  </svg>
  <div class="frame-controls" role="group" aria-label="Bubble chart detail level">
    <button
      type="button"
      class="detail-prev"
      aria-label="Less Details"
      disabled={activeStateIndex === 0}
      class:active={activeFrame === 'total'} onclick={() => (activeStateIndex = Math.max(0, activeStateIndex - 1))}>
      ←
    </button>
    <button
      type="button"
      class="detail-next"
      aria-label="More Details"
      disabled={activeStateIndex === screens.length - 1}
      onclick={() => (activeStateIndex = Math.min(screens.length - 1, activeStateIndex + 1))}>
      →
    </button>
  </div>
  <div class="zoom-controls" role="group" aria-label="Bubble chart zoom controls">
    <button type="button" aria-label="Zoom in" disabled={atMaxZoom} onclick={() => zoomBy(1.5)}>+</button>
    <button type="button" aria-label="Zoom out" disabled={atMinZoom} onclick={() => zoomBy(1 / 1.5)}>−</button>
    <button type="button" class="reset-zoom" onclick={resetZoom}>Reset</button>
  </div>
</div>

<div>
  <div class="controls">
    <span class="zoom-hint">Scroll to zoom · drag to pan</span>
  </div>
</div>


<style>
  .bubble-chart {
    width: 100%;
    max-width: 900px;
    height: auto;
    background-color: var(--bg-light);
    border-radius: 10px;
    cursor: grab;
    touch-action: none;
  }

  .chart-window {
    position: relative;
    width: 100%;
    max-width: 900px;
  }

  .bubble-chart:active {
    cursor: grabbing;
  }

  .controls,
  .frame-controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .controls {
    justify-content: flex-end;
    margin-top: 8px;
  }

  .frame-controls {
    position: absolute;
    bottom: 24px;
    left: 50%;
    z-index: 2;
    justify-content: center;
    transform: translateX(-50%);
  }

  .frame-controls button {
    min-width: 42px;
    min-height: 42px;
    padding: 0 8px;
  }

  .zoom-controls {
    position: absolute;
    right: 12px;
    bottom: 12px;
    z-index: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--bg-light);
    box-shadow: 0 2px 8px rgb(0 0 0 / 30%);
  }

  .zoom-controls button {
    min-width: 30px;
    min-height: 30px;
    padding: 0 6px;
    border: 0;
    border-radius: 0;
    background: transparent;
    font-size: 1.1rem;
  }

  .zoom-controls button + button {
    border-top: 1px solid var(--line);
  }

  .zoom-controls button:hover:not(:disabled) {
    background: var(--surface);
  }

  .zoom-controls .reset-zoom {
    font-size: 0.65rem;
  }

  .zoom-hint {
    color: var(--muted);
    font-size: 0.8rem;
  }

</style>