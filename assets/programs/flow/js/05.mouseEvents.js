function createWaypointAtMouse(connection, mouseX, mouseY) {

  if (!connection) {
    return;
  }

  if (!connection.waypoints) {
    connection.waypoints = [];
  }

  pushUndo();

  const pathLength = connection.path.getTotalLength();

  let nearestDistance = Infinity;
  let nearestOffset = 0;

  for (let i = 0; i <= pathLength; i += 10) {

    const point = connection.path.getPointAtLength(i);

    const distance = Math.hypot(mouseX - point.x, mouseY - point.y);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestOffset = i;
    }
  }

  let insertIndex = connection.waypoints.length;

  for (let i = 0; i < connection.waypoints.length; i++) {

    const wp = connection.waypoints[i];

    let waypointOffset = 0;
    let waypointDistance = Infinity;

    for (let j = 0; j <= pathLength; j += 10) {

      const point = connection.path.getPointAtLength(j);

      const distance = Math.hypot(wp.x - point.x, wp.y - point.y);

      if (distance < waypointDistance) {
        waypointDistance = distance;
        waypointOffset = j;
      }
    }

    if (nearestOffset < waypointOffset) {
      insertIndex = i;
      break;
    }
  }

  connection.waypoints.splice(insertIndex, 0, {
    x: (mouseX - FlowViewport.x) / FlowViewport.zoom,
    y: (mouseY - FlowViewport.y) / FlowViewport.zoom
  });

  redrawConnections();
}

function startWaypointHold(connection, mouseX, mouseY) {

  cancelWaypointHold();

  waypointHoldConnection = connection;
  waypointHoldMouseX = mouseX;
  waypointHoldMouseY = mouseY;

  showWaypointHoldIndicator(mouseX, mouseY);

  waypointHoldTimer = setTimeout(() => {

    createWaypointAtMouse(waypointHoldConnection, waypointHoldMouseX, waypointHoldMouseY);

    cancelWaypointHold();

  }, 1000);
}

function cancelWaypointHold() {

  if (waypointHoldTimer) {
    clearTimeout(waypointHoldTimer);
  }

  hideWaypointHoldIndicator();

  waypointHoldTimer = null;
  waypointHoldConnection = null;
}

function updateWaypointHold(mouseX, mouseY) {

  if (!waypointHoldTimer) {
    return;
  }

  const distance = Math.hypot(mouseX - waypointHoldMouseX, mouseY - waypointHoldMouseY);

  if (distance > 5) {
    cancelWaypointHold();
  }
}

function showWaypointHoldIndicator(mouseX, mouseY) {

  hideWaypointHoldIndicator();

  const svg = document.getElementById("flow-connections");

  const radius = 25;
  const circumference = 2 * Math.PI * radius;

  const group = document.createElementNS("http://www.w3.org/2000/svg", "g");

  const outer = document.createElementNS("http://www.w3.org/2000/svg", "circle");

  outer.setAttribute("cx", mouseX);
  outer.setAttribute("cy", mouseY);
  outer.setAttribute("r", radius);

  outer.setAttribute("fill", "none");
  outer.setAttribute("stroke", "#ffffff");
  outer.setAttribute("stroke-width", "4");

  const progress = document.createElementNS("http://www.w3.org/2000/svg", "circle");

  progress.setAttribute("cx", mouseX);
  progress.setAttribute("cy", mouseY);
  progress.setAttribute("r", radius);

  progress.setAttribute("fill", "none");
  progress.setAttribute("stroke", "#1f95ff");
  progress.setAttribute("stroke-width", "4");

  progress.style.transform = `rotate(-90deg)`;
  progress.style.transformOrigin = `${mouseX}px ${mouseY}px`;

  progress.style.strokeDasharray = circumference;
  progress.style.strokeDashoffset = circumference;
  progress.style.transition = "stroke-dashoffset 1s linear";

  group.classList.add("waypoint-hold-indicator");

  group.appendChild(outer);
  group.appendChild(progress);

  svg.appendChild(group);

  holdIndicator = group;

  requestAnimationFrame(() => {
    progress.style.strokeDashoffset = "0";
  });
}

function hideWaypointHoldIndicator() {

  if (!holdIndicator) {
    return;
  }

  holdIndicator.remove();
  holdIndicator = null;
}

document.getElementById("flow-viewport-wrapper").addEventListener("mousedown", event => {

  if (event.button !== 1) {
    return;
  }

  event.preventDefault();
  isPanning = true;
  panStartX = event.clientX - FlowViewport.x;
  panStartY = event.clientY - FlowViewport.y;
});

document.getElementById("flow-viewport-wrapper").addEventListener("mousedown", event => {

  const svg = document.getElementById("flow-connections");
  const rect = svg.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  const waypoint = findWaypointAt(mouseX, mouseY);

  if (waypoint) {

    draggingWaypoint = waypoint;
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  const connection = findConnectionAt(mouseX, mouseY);

  if (connection) {
    startWaypointHold(connection, mouseX, mouseY);

    return;
  }

});

document.getElementById("flow-viewport-wrapper").addEventListener("click", event => {
  if (suppressNextClick) {
    suppressNextClick = false;
    return;
  }

  const svg = document.getElementById("flow-connections");
  const rect = svg.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;
  const connection = findConnectionAt(mouseX, mouseY);
  if (connection) {
    selectConnection(connection);
    return;
  }

  if (selectedConnection) {
    selectedConnection = null;
    redrawConnections();
  }

  if (tempConnection) {
    tempConnection.remove();
    tempConnection = null;
  }

  if (event.target.closest(".flow-node")) {
    return;
  }

  document.querySelectorAll(".flow-node").forEach(x => x.classList.remove("selected"));
  selectedNode = null;
  selectedNodes = [];
  redrawConnections();
});

document.addEventListener("mousemove", event => {

  const svg = document.getElementById("flow-connections");
  const rect = svg.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  updateWaypointHold(mouseX, mouseY);

  if (!isPanning) {
    return;
  }

  FlowViewport.x = event.clientX - panStartX;
  FlowViewport.y = event.clientY - panStartY;
  updateViewport();
});

document.addEventListener("mousemove", e => {

  if (!draggingWaypoint) {
    return;
  }

  const svg = document.getElementById("flow-connections");
  const rect = svg.getBoundingClientRect();
  let x = (e.clientX - rect.left - FlowViewport.x) / FlowViewport.zoom;
  let y = (e.clientY - rect.top - FlowViewport.y) / FlowViewport.zoom;
  if (e.shiftKey) {

    const gridSize = 32;
    x = Math.round(x / gridSize) * gridSize;
    y = Math.round(y / gridSize) * gridSize;
  }

  draggingWaypoint.x = x;
  draggingWaypoint.y = y;
  redrawConnections();
});

document.addEventListener("mousemove", event => {

  if (!connectionStartPort || !tempConnection) {
    return;
  }

  const svg = document.getElementById("flow-connections");
  const portRect = connectionStartPort.getBoundingClientRect();
  const svgRect = svg.getBoundingClientRect();
  const x1 = portRect.left + portRect.width / 2 - svgRect.left;
  const y1 = portRect.top + portRect.height / 2 - svgRect.top;
  const x2 = event.clientX - svgRect.left;
  const y2 = event.clientY - svgRect.top;
  tempConnection.setAttribute("x1", x1);
  tempConnection.setAttribute("y1", y1);
  tempConnection.setAttribute("x2", x2);
  tempConnection.setAttribute("y2", y2);
});

document.addEventListener("mouseup", () => {
  isPanning = false;
  draggingWaypoint = null;
  cancelWaypointHold();
});

document.addEventListener("input", event => {

  if (event.target.id !== "nodeSearch") {
    return;
  }

  const tree = $.ui.fancytree.getTree("#flow-sidebar");
  const text = event.target.value.trim();
  searchingNodes = text.length > 0;
  if (!text) {

    tree.clearFilter();
    tree.getRootNode().visit(node => {

      if (node.folder) {
        node.setExpanded(false);
      }
    });
    return;
  }

  tree.filterBranches(text);
  tree.getRootNode().visit(node => {

    if (node.match && node.folder) {
      node.setExpanded(true);
    }
  });
});

document.getElementById("flow-viewport-wrapper").addEventListener("wheel", event => {

  event.preventDefault();
  const wrapper = document.getElementById("flow-viewport-wrapper");
  const rect = wrapper.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;
  const worldX = (mouseX - FlowViewport.x) / FlowViewport.zoom;
  const worldY = (mouseY - FlowViewport.y) / FlowViewport.zoom;
  const delta = event.deltaY > 0 ? -0.1 : 0.1;
  FlowViewport.zoom += delta;
  if (FlowViewport.zoom < 0.2) {
    FlowViewport.zoom = 0.2;
  }

  if (FlowViewport.zoom > 2) {
    FlowViewport.zoom = 2;
  }

  FlowViewport.x = mouseX - worldX * FlowViewport.zoom;
  FlowViewport.y = mouseY - worldY * FlowViewport.zoom;
  updateViewport();
}, {passive: false});

document.getElementById("flow-viewport-wrapper").addEventListener("mousedown", event => {

  if (event.button !== 2) {
    return;
  }

  const svg = document.getElementById("flow-connections");
  const rect = svg.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;
  const waypoint = findWaypointAt(mouseX, mouseY);
  if (!waypoint) {
    return;
  }

  event.preventDefault();
  for (const connection of FlowGraph.connections) {

    const index = connection.waypoints.indexOf(waypoint);
    if (index >= 0) {

      connection.waypoints.splice(index, 1);
      redrawConnections();
      return;
    }
  }

});

document.getElementById("flow-viewport-wrapper").addEventListener("contextmenu", e => {
  e.preventDefault();
});
