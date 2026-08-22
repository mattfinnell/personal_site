import raw from './work_graph.md?raw';

export interface WorkGraphNode {
  id: string;
  label: string;
  depth: number;
  branch: string;
  children: WorkGraphNode[];
}

function parseWorkGraph(text: string): WorkGraphNode {
  const lines = text.split('\n');
  let counter = 0;
  const container: WorkGraphNode = { id: 'container', label: '', depth: -1, branch: '', children: [] };
  const stack: { indent: number; node: WorkGraphNode }[] = [{ indent: -1, node: container }];

  for (const line of lines) {
    const match = /^(\s*)-\s*(.+?)\s*$/.exec(line);
    if (!match) continue;
    const [, indentStr, label] = match;
    if (!label) continue;

    const indent = indentStr.length;
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].node;
    const node: WorkGraphNode = {
      id: `n${counter++}`,
      label,
      depth: parent.depth + 1,
      branch: '',
      children: [],
    };
    parent.children.push(node);
    stack.push({ indent, node });
  }

  const root = container.children[0];
  root.id = 'root';
  root.branch = 'root';

  function assignBranch(node: WorkGraphNode) {
    for (const child of node.children) {
      child.branch = child.depth === 1 ? child.label : node.branch;
      assignBranch(child);
    }
  }
  assignBranch(root);

  return root;
}

export const workGraphRoot = parseWorkGraph(raw);

export interface FlatGraphNode {
  id: string;
  label: string;
  depth: number;
  branch: string;
}

export interface FlatGraphLink {
  source: string;
  target: string;
}

export function flattenWorkGraph(root: WorkGraphNode) {
  const nodes: FlatGraphNode[] = [];
  const links: FlatGraphLink[] = [];

  function visit(node: WorkGraphNode) {
    nodes.push({ id: node.id, label: node.label, depth: node.depth, branch: node.branch });
    for (const child of node.children) {
      links.push({ source: node.id, target: child.id });
      visit(child);
    }
  }

  visit(root);
  return { nodes, links };
}
