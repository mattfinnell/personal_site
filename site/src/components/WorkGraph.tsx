import { useEffect, useRef } from 'react';
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';
import { drag } from 'd3-drag';
import { select } from 'd3-selection';
import { zoom, zoomIdentity } from 'd3-zoom';
import { flattenWorkGraph, workGraphRoot, type FlatGraphLink, type FlatGraphNode } from '../data/workGraph';
import styles from './WorkGraph.module.scss';

interface GraphNode extends SimulationNodeDatum, FlatGraphNode {}
interface GraphLink extends SimulationLinkDatum<GraphNode> {}

const WIDTH = 640;
const HEIGHT = 480;

const RADIUS_BY_DEPTH = [14, 9, 6.5, 5, 4, 3.2];
const LINK_DISTANCE_BY_DEPTH = [0, 90, 50, 32, 22, 16];

const BRANCH_CLASS: Record<string, string> = {
  root: styles.branchRoot,
  Food: styles.branchFood,
  Snowboarding: styles.branchSnowboarding,
  'Software Engineering': styles.branchSoftwareEngineering,
  Music: styles.branchMusic,
};

function radiusOf(depth: number) {
  return RADIUS_BY_DEPTH[Math.min(depth, RADIUS_BY_DEPTH.length - 1)];
}

function branchClass(branch: string) {
  return BRANCH_CLASS[branch] ?? styles.branchRoot;
}

function baseLabelOpacity(depth: number) {
  if (depth <= 1) return 1;
  if (depth === 2) return 0.75;
  return 0;
}

function endpointId(end: SimulationLinkDatum<GraphNode>['source']) {
  return typeof end === 'object' ? (end as GraphNode).id : (end as string);
}

export function WorkGraph() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = select(svgRef.current);
    svg.selectAll('*').remove();

    const { nodes, links } = flattenWorkGraph(workGraphRoot) as { nodes: GraphNode[]; links: FlatGraphLink[] };

    const root = nodes.find((n) => n.depth === 0)!;
    root.fx = WIDTH / 2;
    root.fy = HEIGHT / 2;

    const zoomLayer = svg.append('g');

    svg
      .append('rect')
      .attr('class', styles.bg)
      .attr('width', WIDTH)
      .attr('height', HEIGHT);

    svg
      .append('defs')
      .append('marker')
      .attr('id', 'wg-arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 9)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto-start-reverse')
      .append('path')
      .attr('d', 'M0,0 L10,5 L0,10 Z')
      .attr('class', styles.arrowHead);

    const linkSel = zoomLayer
      .append('g')
      .selectAll('line')
      .data(links as GraphLink[])
      .join('line')
      .attr('class', styles.link)
      .attr('marker-end', 'url(#wg-arrow)')
      .style('stroke-width', (d) => Math.max(0.6, 2 - (d.target as GraphNode).depth * 0.3))
      .style('opacity', (d) => Math.max(0.25, 0.9 - (d.target as GraphNode).depth * 0.12));

    const nodeSel = zoomLayer
      .append('g')
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes)
      .join('g')
      .attr('class', styles.node)
      .on('mouseenter', (_event, d) => highlight(d.id))
      .on('mouseleave', () => highlight(null))
      .call(
        drag<SVGGElement, GraphNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event) => {
            if (!event.active) simulation.alphaTarget(0);
          }),
      );

    nodeSel
      .append('circle')
      .attr('r', (d) => radiusOf(d.depth))
      .attr('class', (d) => branchClass(d.branch));

    const textSel = nodeSel
      .append('text')
      .text((d) => d.label)
      .attr('class', (d) => (d.depth === 0 ? styles.labelRoot : styles.label))
      .attr('text-anchor', (d) => (d.depth === 0 ? 'middle' : 'start'))
      .attr('x', (d) => (d.depth === 0 ? 0 : radiusOf(d.depth) + 5))
      .attr('y', (d) => (d.depth === 0 ? radiusOf(d.depth) + 14 : 0))
      .attr('dy', (d) => (d.depth === 0 ? 0 : 3))
      .style('opacity', (d) => baseLabelOpacity(d.depth));

    function highlight(id: string | null) {
      const connected = new Set<string>();
      if (id) {
        connected.add(id);
        links.forEach((link) => {
          const s = endpointId(link.source as string);
          const t = endpointId(link.target as string);
          if (s === id) connected.add(t);
          if (t === id) connected.add(s);
        });
      }
      nodeSel.classed(styles.dim, (d) => id !== null && !connected.has(d.id));
      linkSel.classed(styles.dim, (link) => {
        if (!id) return false;
        return !(connected.has(endpointId(link.source)) && connected.has(endpointId(link.target)));
      });
      textSel.style('opacity', (d) => {
        if (!id) return baseLabelOpacity(d.depth);
        return connected.has(d.id) ? 1 : 0;
      });
    }

    const simulation = forceSimulation<GraphNode>(nodes)
      .force(
        'link',
        forceLink<GraphNode, GraphLink>(links as GraphLink[])
          .id((d) => d.id)
          .distance((d) => LINK_DISTANCE_BY_DEPTH[Math.min((d.target as GraphNode).depth, LINK_DISTANCE_BY_DEPTH.length - 1)])
          .strength(0.85),
      )
      .force('charge', forceManyBody<GraphNode>().strength((d) => -160 / (1 + d.depth * 0.5)))
      .force('collide', forceCollide<GraphNode>().radius((d) => radiusOf(d.depth) + 6))
      .force('x', forceX(WIDTH / 2).strength(0.02))
      .force('y', forceY(HEIGHT / 2).strength(0.02))
      .on('tick', ticked);

    function ticked() {
      linkSel
        .attr('x1', (d) => (d.source as GraphNode).x!)
        .attr('y1', (d) => (d.source as GraphNode).y!)
        .attr('x2', (d) => {
          const source = d.source as GraphNode;
          const target = d.target as GraphNode;
          const dx = target.x! - source.x!;
          const dy = target.y! - source.y!;
          const len = Math.hypot(dx, dy) || 1;
          const gap = radiusOf(target.depth) + 3;
          return target.x! - (dx / len) * gap;
        })
        .attr('y2', (d) => {
          const source = d.source as GraphNode;
          const target = d.target as GraphNode;
          const dx = target.x! - source.x!;
          const dy = target.y! - source.y!;
          const len = Math.hypot(dx, dy) || 1;
          const gap = radiusOf(target.depth) + 3;
          return target.y! - (dy / len) * gap;
        });

      nodeSel.attr('transform', (d) => `translate(${d.x},${d.y})`);
    }

    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 2.5])
      .on('zoom', (event) => {
        zoomLayer.attr('transform', event.transform);
      });

    svg.call(zoomBehavior).call(zoomBehavior.transform, zoomIdentity.translate(0, 0).scale(0.85));

    return () => {
      simulation.stop();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className={styles.graph}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Interactive graph of interests and skills, showing broad breadth across food, snowboarding, software engineering, and music"
    />
  );
}
