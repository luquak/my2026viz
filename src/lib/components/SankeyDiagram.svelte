<script>
  import { buildMapsBranches } from "#lib/dataProcessors/sankeyMapProcessor.js";

  let { events = [] } = $props();

  const PALETTE = {
    trunk: '#FFAE00',
    violet: '#FFE600',
    pink: '#F5E763',
    green: '#FD8718',
    yellow: '#AE2405',
    orange: '#8D0F0F',
    amber: '#FF7A00'
  };

  // Alle 7 Genres + 'other' zulassen
  let rawBranches = $derived(buildMapsBranches(events, 7));
  let totalCount = $derived(rawBranches.reduce((sum, b) => sum + b.count, 0));

  let layout = $derived.by(() => {
    if (!rawBranches.length || totalCount === 0) return null;

    const startX = 115;
    const startY = 180;
    const scale = 120 / totalCount;

    const mainItems = rawBranches.filter((b) => b.label !== 'other');
    const otherItem = rawBranches.find((b) => b.label === 'other');
    const ordered = otherItem ? [...mainItems, otherItem] : mainItems;

    const itemsWithWidth = ordered.map((item) => ({
      ...item,
      w: Math.max(4, item.count * scale)
    }));

    const totalHeight = itemsWithWidth.reduce((sum, item) => sum + item.w, 0);

    let topY = startY;
    let bottomY = startY + totalHeight;

    let midTopY = startY;
    let midBottomY = startY + totalHeight;

    // 4 Slots oben, 3 Slots unten, 1 gerader Ausgang für 'other' (8 Äste gesamt)
    const slotOrder = ['up-1', 'down-1', 'up-2', 'down-2', 'up-3', 'down-3', 'up-4', 'straight'];

    const computed = itemsWithWidth.map((item, idx) => {
      const w = item.w;
      const slot = idx === itemsWithWidth.length - 1 ? 'straight' : slotOrder[idx];

      if (slot === 'up-1') {
        const y = topY + w / 2;
        topY += w;
        midTopY = topY;
        return {
          ...item,
          color: PALETTE.violet,
          x1: 195,
          y1: y,
          x2: 265,
          y2: 88,
          path: `M 195 ${y} H 220 Q 265 ${y} 265 ${y - 45} V 90`,
          arrow: `265,76 ${265 - w / 2 - 3},90 ${265 + w / 2 + 3},90`,
          labelX: 265,
          labelY: 58,
          anchor: 'middle'
        };
      }

      if (slot === 'down-1') {
        const y = bottomY - w / 2;
        bottomY -= w;
        midBottomY = bottomY;
        return {
          ...item,
          color: PALETTE.green,
          x1: 195,
          y1: y,
          x2: 285,
          y2: 375,
          path: `M 195 ${y} H 235 Q 285 ${y} 285 ${y + 50} V 375`,
          arrow: `285,389 ${285 - w / 2 - 3},375 ${285 + w / 2 + 3},375`,
          labelX: 285,
          labelY: 408,
          anchor: 'middle'
        };
      }

      if (slot === 'up-2') {
        const y = topY + w / 2;
        topY += w;
        return {
          ...item,
          color: PALETTE.pink,
          x1: 340,
          y1: y,
          x2: 375,
          y2: 122,
          path: `M 340 ${y} H 345 Q 375 ${y} 375 ${y - 30} V 122`,
          arrow: `375,109 ${375 - w / 2 - 3},122 ${375 + w / 2 + 3},122`,
          labelX: 375,
          labelY: 94,
          anchor: 'middle'
        };
      }

      if (slot === 'down-2') {
        const y = bottomY - w / 2;
        bottomY -= w;
        return {
          ...item,
          color: PALETTE.yellow,
          x1: 340,
          y1: y,
          x2: 405,
          y2: 340,
          path: `M 340 ${y} H 370 Q 405 ${y} 405 ${y + 35} V 340`,
          arrow: `405,353 ${405 - w / 2 - 3},340 ${405 + w / 2 + 3},340`,
          labelX: 405,
          labelY: 372,
          anchor: 'middle'
        };
      }

      if (slot === 'up-3') {
        const y = topY + w / 2;
        topY += w;
        return {
          ...item,
          color: PALETTE.orange,
          x1: 340,
          y1: y,
          x2: 475,
          y2: 148,
          path: `M 340 ${y} H 440 Q 475 ${y} 475 ${y - 35} V 148`,
          arrow: `475,135 ${475 - w / 2 - 3},148 ${475 + w / 2 + 3},148`,
          labelX: 475,
          labelY: 120,
          anchor: 'middle'
        };
      }

      if (slot === 'down-3') {
        const y = bottomY - w / 2;
        bottomY -= w;
        return {
          ...item,
          color: PALETTE.pink,
          x1: 340,
          y1: y,
          x2: 515,
          y2: 315,
          path: `M 340 ${y} H 480 Q 515 ${y} 515 ${y + 35} V 315`,
          arrow: `515,328 ${515 - w / 2 - 3},315 ${515 + w / 2 + 3},315`,
          labelX: 515,
          labelY: 346,
          anchor: 'middle'
        };
      }

      if (slot === 'up-4') {
        const y = topY + w / 2;
        topY += w;
        return {
          ...item,
          color: PALETTE.amber,
          x1: 340,
          y1: y,
          x2: 575,
          y2: 170,
          path: `M 340 ${y} H 545 Q 575 ${y} 575 ${y - 30} V 170`,
          arrow: `575,157 ${575 - w / 2 - 3},170 ${575 + w / 2 + 3},170`,
          labelX: 575,
          labelY: 142,
          anchor: 'middle'
        };
      }

      // 'straight' (Remaining center trunk exiting right for 'other')
      const remainingH = Math.max(4, bottomY - topY);
      const y = topY + remainingH / 2;
      return {
        ...item,
        w: remainingH,
        color: PALETTE.green,
        x1: 340,
        y1: y,
        x2: 615,
        y2: y,
        path: `M 340 ${y} H 615`,
        arrow: `630,${y} 615,${topY - 3} 615,${bottomY + 3}`,
        labelX: 642,
        labelY: y,
        anchor: 'start'
      };
    });

    return {
      startX,
      startY,
      totalHeight,
      midTopY,
      midHeight: Math.max(0, midBottomY - midTopY),
      branches: computed
    };
  });
</script>

<div class="maps-flow-container">
  {#if layout}
    <svg viewBox="0 0 780 450" class="maps-flow-svg">
      <defs>
        {#each layout.branches as branch, idx (branch.label)}
          <linearGradient
            id="branch-grad-{idx}"
            gradientUnits="userSpaceOnUse"
            x1={branch.x1}
            y1={branch.y1}
            x2={branch.x2}
            y2={branch.y2}
          >
            <stop offset="0%" stop-color={PALETTE.trunk} />
            <stop offset="75%" stop-color={branch.color} />
          </linearGradient>
        {/each}
      </defs>

      <!-- 1. Initial Trunk Segment (x: 115 -> 195) -->
      <rect
        x={layout.startX}
        y={layout.startY}
        width="80.5"
        height={layout.totalHeight}
        fill={PALETTE.trunk}
      />
      <text
        x={layout.startX - 14}
        y={layout.startY + layout.totalHeight / 2}
        dy="0.35em"
        text-anchor="end"
        fill="#ffffff"
        font-weight="700"
        font-size="14"
      >
        Maps ({totalCount})
      </text>

      <!-- 2. Stepped Middle Trunk Segment (x: 195 -> 340) -->
      {#if layout.midHeight > 0}
        <rect
          x="195"
          y={layout.midTopY}
          width="145.5"
          height={layout.midHeight}
          fill={PALETTE.trunk}
        />
      {/if}

      <!-- 3. All Branches & Arrowheads -->
      {#each layout.branches as branch, idx (branch.label)}
        <g class="branch-group" role="group">
          <path
            d={branch.path}
            fill="none"
            stroke="url(#branch-grad-{idx})"
            stroke-width={branch.w}
          />
          <polygon points={branch.arrow} fill={branch.color} />

          <text
            x={branch.labelX}
            y={branch.labelY}
            dy="0.35em"
            text-anchor={branch.anchor}
            fill="#ffffff"
            font-size="13"
            font-weight="600"
          >
            {branch.label} ({branch.count})
          </text>
        </g>
      {/each}
    </svg>
  {:else}
    <p class="empty-msg">Keine Navigationsdaten gefunden.</p>
  {/if}
</div>

<style>
  .maps-flow-container {
    width: 100%;
    max-width: 52rem;
  }

  .maps-flow-svg {
    width: 100%;
    height: auto;
    display: block;
  }
</style>