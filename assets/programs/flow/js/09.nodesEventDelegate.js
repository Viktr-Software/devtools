function findNodeDefinition(nodeName, nodes = NodesDefinitions) {

  for (const node of nodes) {

    if (node.data?.node === nodeName) {
      return node;
    }

    if (node.children) {

      const found = findNodeDefinition(nodeName, node.children);

      if (found) {
        return found;
      }
    }
  }

  return null;
}

function showNodeHelp(nodeName) {

  const definition = findNodeDefinition(nodeName);

  if (!definition) {

    Swal.fire({
      icon: "warning",
      title: "Help Not Found",
      text: nodeName
    });

    return;
  }

  Swal.fire({
    title: definition.title,
    html: definition.data.help || "<p>No help available.</p>",
    width: 900,
    confirmButtonText: "Close"
  });
}

document.addEventListener("mousedown", event => {
  if (isBoxSelecting) {
    return;
  }

  const nodeElement = event.target.closest(".flow-node");

  if (!nodeElement) {
    return;
  }

  if (!event.target.closest(".flow-port")) {
    document.getElementById("flow-viewport").appendChild(nodeElement);
  }

  if (event.target.closest(".flow-node-header")) {
    return;
  }

  if (event.ctrlKey) {
    nodeElement.classList.toggle("selected");
  } else {
    document.querySelectorAll(".flow-node").forEach(x => x.classList.remove("selected"));
    nodeElement.classList.add("selected");
  }

  selectedNode = FlowGraph.nodes.find(x => x.element === nodeElement);
});

document.addEventListener("mousedown", event => {

  const help = event.target.closest(".flow-node-help");

  if (help) {

    event.preventDefault();
    event.stopPropagation();

    const flowNode = help.closest(".flow-node");
    const node = FlowGraph.nodes.find(x => x.element === flowNode);

    if (node) {
      showNodeHelp(node.constructor.name);
    }

    return;
  }

  const header = event.target.closest(".flow-node-header");

  if (!header) {
    return;
  }

  if (event.button !== 0) {
    return;
  }

  if (event.ctrlKey) {
    event.preventDefault();

    copySelection();

    const newNodes = pasteSelection(0, 0);

    draggedNodes = [];

    for (const node of newNodes) {
      draggedNodes.push({
        element: node.element,
        startLeft: node.element.offsetLeft,
        startTop: node.element.offsetTop
      });
    }

    dragOffsetX = event.clientX;
    dragOffsetY = event.clientY;

    return;
  }

  const clickedNode = header.closest(".flow-node");

  if (!clickedNode.classList.contains("selected")) {

    document.querySelectorAll(".flow-node").forEach(x => x.classList.remove("selected"));

    clickedNode.classList.add("selected");
  }

  clearUndoRedo();

  draggedNodes = [];

  document.querySelectorAll(".flow-node.selected").forEach(node => {

    draggedNodes.push({
      element: node,
      startLeft: node.offsetLeft,
      startTop: node.offsetTop
    });
  });

  dragOffsetX = event.clientX;
  dragOffsetY = event.clientY;
});

document.addEventListener("mousedown", event => {

  const port = event.target.closest(".flow-port");

  if (!port) {
    return;
  }

  clearUndoRedo();

  connectionStartPort = port;

  if (port.dataset.direction !== "output") {
    return;
  }

  connectionStartX = event.clientX;
  connectionStartY = event.clientY;

  dragStarted = false;
  isDraggingConnection = true;

  port.style.background = "yellow";

  tempConnection = document.createElementNS("http://www.w3.org/2000/svg", "line");

  tempConnection.setAttribute("stroke", "#ffff00");
  tempConnection.setAttribute("stroke-width", "2");

  document.getElementById("flow-connections").appendChild(tempConnection);

  event.stopPropagation();
});

document.addEventListener("mousemove", event => {

  if (isDraggingConnection && !dragStarted) {

    const dx = Math.abs(event.clientX - connectionStartX);
    const dy = Math.abs(event.clientY - connectionStartY);

    if (dx > 4 || dy > 4) {
      dragStarted = true;
    }
  }

  if (draggedNodes.length === 0) {
    return;
  }

  const dx = (event.clientX - dragOffsetX) / FlowViewport.zoom;
  const dy = (event.clientY - dragOffsetY) / FlowViewport.zoom;

  for (const node of draggedNodes) {

    node.element.style.left = `${node.startLeft + dx}px`;
    node.element.style.top = `${node.startTop + dy}px`;
  }

  redrawConnections();
});

document.addEventListener("mouseup", () => {

  draggedNodes = [];

  document.body.style.cursor = "";
});

document.addEventListener("mouseup", event => {

  let createdConnection = false;

  if (!connectionStartPort) {
    return;
  }

  const targetPort = event.target.closest(".flow-port");

  if (targetPort && canConnect(connectionStartPort, targetPort)) {
    const color = connectionStartPort.dataset.connectorType === "execution" ? "#ffffff" : "#00c8ff";

    if (connectionStartPort.dataset.connectorType === "execution") {

      const alreadyConnected = FlowGraph.connections.some(x => x.portA === connectionStartPort || x.portB === connectionStartPort);

      if (alreadyConnected) {
        return;
      }
    }

    const alreadyExists = FlowGraph.connections.some(connection => (connection.portA === connectionStartPort && connection.portB === targetPort) || (connection.portA === targetPort && connection.portB === connectionStartPort));

    if (alreadyExists) {
      return;
    }

    pushUndo();

    createConnection(connectionStartPort, targetPort, color);

    selectedConnection = null;
    createdConnection = true;
    redrawConnections();
  }

  if (tempConnection) {
    tempConnection.remove();
    tempConnection = null;
  }

  connectionStartPort.style.background = "";

  connectionStartPort = null;

  if (createdConnection) {
    suppressNextClick = true;
  }
});