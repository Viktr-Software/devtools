function updateZoomIndicator() {
  const indicator = document.getElementById("zoomIndicator");
  if (!indicator) {
    return;
  }

  indicator.textContent = `${Math.round(FlowViewport.zoom * 100)}%`;
}

function updateViewport() {
  const viewport = document.getElementById("flow-viewport");
  const wrapper = document.getElementById("flow-viewport-wrapper");

  viewport.style.transform = `translate(${FlowViewport.x}px, ${FlowViewport.y}px) scale(${FlowViewport.zoom})`;

  const smallGrid = 32 * FlowViewport.zoom;
  const bigGrid = 160 * FlowViewport.zoom;

  wrapper.style.backgroundSize = `
          ${smallGrid}px ${smallGrid}px,
          ${smallGrid}px ${smallGrid}px,
          ${bigGrid}px ${bigGrid}px,
          ${bigGrid}px ${bigGrid}px`;

  wrapper.style.backgroundPosition = `
          ${FlowViewport.x}px ${FlowViewport.y}px,
          ${FlowViewport.x}px ${FlowViewport.y}px,
          ${FlowViewport.x - 1}px ${FlowViewport.y - 1}px,
          ${FlowViewport.x - 1}px ${FlowViewport.y - 1}px`;

  redrawConnections();
  updateZoomIndicator();
}

const viewport = document.getElementById("flow-viewport");

viewport.addEventListener("dragover", e => {
  e.preventDefault();
});

viewport.addEventListener("drop", e => {

  e.preventDefault();

  const json = e.dataTransfer.getData("application/flow-node");

  if (!json) {
    return;
  }

  pushUndo();

  const data = JSON.parse(json);

  const rect = viewport.getBoundingClientRect();

  const x = (e.clientX - rect.left - FlowViewport.x) / FlowViewport.zoom;
  const y = (e.clientY - rect.top - FlowViewport.y) / FlowViewport.zoom;

  const node = createNode(data.node, x, y);

  if (!node) {
    return;
  }

  const element = node.render();

  viewport.appendChild(element);

  FlowGraph.nodes.push(node);
});

function renderGroups() {

  document.querySelectorAll(".flow-group").forEach(x => x.remove());

  const viewport = document.getElementById("flow-viewport");

  for (const group of FlowGraph.groups) {

    const div = document.createElement("div");
    div.className = "flow-group";

    div.style.left = group.x + "px";
    div.style.top = group.y + "px";
    div.style.width = group.width + "px";
    div.style.height = group.height + "px";

    div.dataset.groupId = group.id;

    div.innerHTML = `
      <div class="flow-group-header">
        <span class="flow-group-title">${group.title}</span>
      </div>
      <div class="flow-group-resize"></div>
    `;

    viewport.prepend(div);
  }
}

function createGroupFromSelection() {
  const selectedNodes = FlowGraph.nodes.filter(node =>
    node.element.classList.contains("selected")
  );

  if (selectedNodes.length === 0) {
    return;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of selectedNodes) {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);

    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }

  FlowGraph.groups.push({
    id: generateId(),
    title: "New Group",
    color: "#1f95ff",
    x: minX - 40,
    y: minY - 50,
    width: (maxX - minX) + 80,
    height: (maxY - minY) + 90
  });

  renderGroups();
}