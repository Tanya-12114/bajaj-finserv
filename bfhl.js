// ─── Constants ────────────────────────────────────────────────────────────────
const VALID_EDGE = /^[A-Z]->[A-Z]$/;

// ─── Validation ───────────────────────────────────────────────────────────────
function validateEntry(raw) {
  const entry = raw.trim();
  if (!entry) return { valid: false, entry: raw.trim() || raw };
  if (!VALID_EDGE.test(entry)) return { valid: false, entry };
  const [src, dst] = [entry[0], entry[3]];
  if (src === dst) return { valid: false, entry }; // self-loop
  return { valid: true, entry, src, dst };
}

// ─── Graph Construction ───────────────────────────────────────────────────────
function buildGraph(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const childParentMap = new Map(); // child -> first parent (diamond rule)
  const adjList = new Map();        // parent -> [children]
  const allNodes = new Set();

  for (const raw of data) {
    const result = validateEntry(raw);
    if (!result.valid) {
      invalid_entries.push(result.entry);
      continue;
    }
    const { entry, src, dst } = result;

    // Duplicate check
    if (seenEdges.has(entry)) {
      if (!duplicate_edges.includes(entry)) duplicate_edges.push(entry);
      continue;
    }
    seenEdges.add(entry);

    // Diamond: child already has a parent → discard silently
    if (childParentMap.has(dst)) {
      continue;
    }
    childParentMap.set(dst, src);

    if (!adjList.has(src)) adjList.set(src, []);
    adjList.get(src).push(dst);
    allNodes.add(src);
    allNodes.add(dst);
  }

  return { invalid_entries, duplicate_edges, adjList, childParentMap, allNodes };
}

// ─── Connected Components ─────────────────────────────────────────────────────
function getComponents(adjList, childParentMap, allNodes) {
  const visited = new Set();
  const components = [];

  // Build undirected adjacency for grouping
  const undirected = new Map();
  for (const [node] of allNodes.entries ? allNodes.entries() : [...allNodes].map(n => [n])) {
    if (!undirected.has(node)) undirected.set(node, new Set());
  }
  for (const [node] of [...allNodes].map(n => [n])) {
    if (!undirected.has(node)) undirected.set(node, new Set());
  }
  for (const [parent, children] of adjList) {
    for (const child of children) {
      if (!undirected.has(parent)) undirected.set(parent, new Set());
      if (!undirected.has(child)) undirected.set(child, new Set());
      undirected.get(parent).add(child);
      undirected.get(child).add(parent);
    }
  }

  function bfs(start) {
    const group = new Set();
    const queue = [start];
    while (queue.length) {
      const node = queue.shift();
      if (group.has(node)) continue;
      group.add(node);
      for (const neighbor of (undirected.get(node) || [])) {
        if (!group.has(neighbor)) queue.push(neighbor);
      }
    }
    return group;
  }

  for (const node of allNodes) {
    if (!visited.has(node)) {
      const group = bfs(node);
      for (const n of group) visited.add(n);
      components.push(group);
    }
  }

  return components;
}

// ─── Cycle Detection (DFS) ────────────────────────────────────────────────────
function hasCycle(root, adjList, groupNodes) {
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = {};
  for (const n of groupNodes) color[n] = WHITE;

  function dfs(node) {
    color[node] = GRAY;
    for (const child of (adjList.get(node) || [])) {
      if (!groupNodes.has(child)) continue;
      if (color[child] === GRAY) return true;
      if (color[child] === WHITE && dfs(child)) return true;
    }
    color[node] = BLACK;
    return false;
  }

  return dfs(root);
}

// ─── Tree Builder ─────────────────────────────────────────────────────────────
function buildTree(node, adjList) {
  const children = adjList.get(node) || [];
  const obj = {};
  for (const child of children) {
    obj[child] = buildTree(child, adjList);
  }
  return obj;
}

// ─── Depth Calculation ────────────────────────────────────────────────────────
function calcDepth(node, adjList) {
  const children = adjList.get(node) || [];
  if (!children.length) return 1;
  return 1 + Math.max(...children.map(c => calcDepth(c, adjList)));
}

// ─── Process ──────────────────────────────────────────────────────────────────
function process(data) {
  const { invalid_entries, duplicate_edges, adjList, childParentMap, allNodes } = buildGraph(data);

  const hierarchies = [];

  if (allNodes.size === 0) {
    return { invalid_entries, duplicate_edges, hierarchies, summary: { total_trees: 0, total_cycles: 0, largest_tree_root: "" } };
  }

  const components = getComponents(adjList, childParentMap, allNodes);

  for (const group of components) {
    // Determine roots: nodes that never appear as a child
    const roots = [...group].filter(n => !childParentMap.has(n));

    let root;
    if (roots.length > 0) {
      root = roots.sort()[0]; // lex smallest root
    } else {
      // Pure cycle — no natural root
      root = [...group].sort()[0];
    }

    const cycleDetected = hasCycle(root, adjList, group);

    if (cycleDetected) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const tree = { [root]: buildTree(root, adjList) };
      const depth = calcDepth(root, adjList);
      hierarchies.push({ root, tree, depth });
    }
  }

  // Sort hierarchies for deterministic output (by root lex)
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  const cyclic = hierarchies.filter(h => h.has_cycle);

  let largest_tree_root = "";
  if (nonCyclic.length > 0) {
    const sorted = [...nonCyclic].sort((a, b) => {
      if (b.depth !== a.depth) return b.depth - a.depth;
      return a.root.localeCompare(b.root);
    });
    largest_tree_root = sorted[0].root;
  }

  const summary = {
    total_trees: nonCyclic.length,
    total_cycles: cyclic.length,
    largest_tree_root,
  };

  return { invalid_entries, duplicate_edges, hierarchies, summary };
}

module.exports = { process };
