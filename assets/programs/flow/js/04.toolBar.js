async function exportGraphPNG() {

  if (FlowGraph.nodes.length === 0) {
    showTError("Graph is empty");
    return;
  }

  const minX = Math.min(...FlowGraph.nodes.map(n => n.x));
  const minY = Math.min(...FlowGraph.nodes.map(n => n.y));

  const maxX = Math.max(...FlowGraph.nodes.map(n => n.x + n.element.offsetWidth));
  const maxY = Math.max(...FlowGraph.nodes.map(n => n.y + n.element.offsetHeight));

  const padding = 100;

  const width = (maxX - minX) + (padding * 2);
  const height = (maxY - minY) + (padding * 2);

  const exportContainer = document.createElement("div");

  exportContainer.style.position = "fixed";
  exportContainer.style.left = "-100000px";
  exportContainer.style.top = "-100000px";
  exportContainer.style.width = `${width}px`;
  exportContainer.style.height = `${height}px`;
  exportContainer.style.background = "#1e1e1e";
  exportContainer.style.overflow = "hidden";

  document.body.appendChild(exportContainer);

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.style.position = "absolute";
  svg.style.left = "0";
  svg.style.top = "0";

  exportContainer.appendChild(svg);

  for (const connection of FlowGraph.connections) {

    const nodeA = FlowGraph.nodes.find(n => connection.portA.dataset.portId.startsWith(n.id));
    const nodeB = FlowGraph.nodes.find(n => connection.portB.dataset.portId.startsWith(n.id));

    if (!nodeA || !nodeB) {
      continue;
    }

    const rectA = connection.portA.getBoundingClientRect();
    const rectB = connection.portB.getBoundingClientRect();

    const nodeRectA = nodeA.element.getBoundingClientRect();
    const nodeRectB = nodeB.element.getBoundingClientRect();

    const x1 = (nodeA.x - minX + padding) + (rectA.left - nodeRectA.left) + rectA.width / 2;
    const y1 = (nodeA.y - minY + padding) + (rectA.top - nodeRectA.top) + rectA.height / 2;

    const x2 = (nodeB.x - minX + padding) + (rectB.left - nodeRectB.left) + rectB.width / 2;
    const y2 = (nodeB.y - minY + padding) + (rectB.top - nodeRectB.top) + rectB.height / 2;

    const dx = Math.max(Math.abs(x2 - x1) * 0.5, 50);

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    path.setAttribute("d", `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);

    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#ffffff");
    path.setAttribute("stroke-width", "5");

    svg.appendChild(path);
  }

  for (const node of FlowGraph.nodes) {

    const clone = node.element.cloneNode(true);
    clone.style.left = `${node.x - minX + padding}px`;
    clone.style.top = `${node.y - minY + padding}px`;

    exportContainer.appendChild(clone);
  }

  const canvas = await html2canvas(exportContainer, {
    backgroundColor: "#1e1e1e",
    scale: 2,
    width,
    height
  });

  document.body.removeChild(exportContainer);

  const link = document.createElement("a");

  link.download = "graph.png";
  link.href = canvas.toDataURL("image/png");
  link.click();

  showTSuccess("Graph exported");
}

function createGroup(title = "New Group", color = "#1f95ff", x = 100, y = 100, width = 500, height = 300) {

  const group = {
    id: crypto.randomUUID(),
    title,
    color,
    x,
    y,
    width,
    height
  };

  FlowGraph.groups.push(group);

  renderGroups();

  return group;
}

function deleteGroup(groupId) {
  const index = FlowGraph.groups.findIndex(x => x.id === groupId);

  if (index === -1) {
    return;
  }

  FlowGraph.groups.splice(index, 1);

  document.querySelector(`.flow-group[data-group-id="${groupId}"]`)?.remove();
}

function renderGroups() {

  document.querySelectorAll(".flow-group").forEach(x => x.remove());

  const viewport = document.getElementById("flow-viewport");

  for (const group of FlowGraph.groups) {

    const element = document.createElement("div");
    element.className = "flow-group";

    element.dataset.groupId = group.id;

    element.style.left = `${group.x}px`;
    element.style.top = `${group.y}px`;
    element.style.width = `${group.width}px`;
    element.style.height = `${group.height}px`;

    element.style.borderColor = group.color;
    element.style.background = `${group.color}20`;

    element.innerHTML = `
      <div class="flow-group-header">
        <span class="flow-group-title">${group.title}</span>
      </div>`;

    viewport.prepend(element);
  }
}

async function undo() {

  if (UndoStack.length === 0) {
    return;
  }

  RedoStack.push(JSON.stringify(exportGraph()));

  const state = UndoStack.pop();

  await restoreGraph(JSON.parse(state));
}

async function redo() {

  if (RedoStack.length === 0) {
    return;
  }

  UndoStack.push(JSON.stringify(exportGraph()));

  const state = RedoStack.pop();

  await restoreGraph(JSON.parse(state));
}

function copySelection() {

  clipboardNodes = [];
  document.querySelectorAll(".flow-node.selected").forEach(nodeElement => {

    const node = FlowGraph.nodes.find(x => x.element === nodeElement);

    if (!node) {
      return;
    }

    clipboardNodes.push({
      className: node.constructor.name,
      x: node.element.offsetLeft,
      y: node.element.offsetTop
    });
  });
}

function cutSelection() {

  copySelection();

  document.querySelectorAll(".flow-node.selected").forEach(nodeElement => {

    const node = FlowGraph.nodes.find(x => x.element === nodeElement);

    if (!node) {
      return;
    }

    node.element.classList.add("flow-node-removing");

    setTimeout(() => node.element.remove(), 150);

    FlowGraph.nodes = FlowGraph.nodes.filter(x => x !== node);
  });

  redrawConnections();
}

function pasteSelection(offsetX = 30, offsetY = 30) {

  if (clipboardNodes.length === 0) {
    return [];
  }

  const newNodes = [];

  document.querySelectorAll(".flow-node").forEach(x => x.classList.remove("selected"));

  for (const item of clipboardNodes) {

    const node = createNode(item.className, item.x + offsetX, item.y + offsetY);
    if (!node) {
      continue;
    }

    const element = node.render();

    if (item.properties) {
      node.setProperties(item.properties);
    }

    document.getElementById("flow-viewport").appendChild(element);

    element.classList.add("selected");

    FlowGraph.nodes.push(node);

    newNodes.push(node);
  }

  return newNodes;
}

function exportGraph() {
  return {
    version: 1,
    viewport: {
      x: FlowViewport.x,
      y: FlowViewport.y,
      zoom: FlowViewport.zoom
    },
    nodes: FlowGraph.nodes.map(node => ({
        id: node.id,
        type: node.constructor.name,
        x: node.element.offsetLeft,
        y: node.element.offsetTop,
        properties: node.getProperties ? node.getProperties() : {}
      })),
    connections: FlowGraph.connections.map(connection => ({
        source: connection.portA.dataset.portId,
        target: connection.portB.dataset.portId,
        waypoints: connection.waypoints || []
      })),
    groups: FlowGraph.groups
  };
}

function clearGraph() {
  FlowGraph.nodes.forEach(node => node.element.remove());

  FlowGraph.nodes = [];
  FlowGraph.connections = [];
  FlowGraph.groups = [];

  selectedNode = null;
  selectedNodes = [];
  selectedConnection = null;

  redrawConnections();
}

async function newGraph() {
  if (FlowGraph.nodes.length > 0) {
    const result = await Swal.fire({
      title: "New Graph",
      text: "Discard current graph?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes"
    });

    if (!result.isConfirmed) {
      return;
    }
  }

  clearGraph();
  clearUndoRedo();

  CurrentGraphID = 0;
  CurrentGraphName = "";
  CurrentGraphDescription = "";

  FlowViewport.x = 0;
  FlowViewport.y = 0;
  FlowViewport.zoom = 1;

  updateViewport();

  const wrapper = document.getElementById("flow-viewport-wrapper");

  const beginNode = createNode("ProgramBeginNode", (-FlowViewport.x + 50) / FlowViewport.zoom, (-FlowViewport.y + 50) / FlowViewport.zoom);
  const beginElement = beginNode.render();
  document.getElementById("flow-viewport").appendChild(beginElement);
  FlowGraph.nodes.push(beginNode);

  const endNode = createNode("ProgramEndNode", (-FlowViewport.x + wrapper.clientWidth - 300) / FlowViewport.zoom, (-FlowViewport.y + wrapper.clientHeight - 150) / FlowViewport.zoom);
  const endElement = endNode.render();
  document.getElementById("flow-viewport").appendChild(endElement);
  FlowGraph.nodes.push(endNode);
}

function restoreGraph(graph) {

  document.querySelectorAll(".flow-node").forEach(x => x.remove());

  FlowGraph.nodes = [];
  FlowGraph.connections = [];
  FlowGraph.groups = graph.groups || [];

  for (const nodeData of graph.nodes ?? []) {

    const node = createNode(nodeData.type, nodeData.x, nodeData.y);
    if (!node) {
      continue;
    }

    node.id = nodeData.id;

    const element = node.render();

    document.getElementById("flow-viewport").appendChild(element);

    node.setProperties(nodeData.properties ?? {});

    FlowGraph.nodes.push(node);
  }

  for (const connectionData of graph.connections ?? []) {

    const sourcePort = document.querySelector(`[data-port-id="${connectionData.source}"]`);
    const targetPort = document.querySelector(`[data-port-id="${connectionData.target}"]`);

    if (!sourcePort || !targetPort) {
      continue;
    }

    createConnection(sourcePort, targetPort, sourcePort.dataset.connectorType === "execution" ? "#ffffff" : "#00c8ff");
  }

  redrawConnections();
  renderGroups();

  if (typeof updateHiddenFields === "function") {
    updateHiddenFields();
  }
}

/*
 async function openGraph() {

 const response = await fetch('/api/viktr/flow/list.php');

 const data = await response.json();

 if (!data.ok) {
 return;
 }

 if (data.graphs.length === 0) {
 showTWarning("Flows not found!");
 return;
 }

 let html = `
 <table class="table table-striped table-hover align-middle">
 <thead>
 <tr>
 <th>Name</th>
 <th>Modified</th>
 <th width="60"></th>
 </tr>
 </thead>
 <tbody>`;

 for (const graph of data.graphs) {

 html += `
 <tr class="graph-load" data-id="${graph.id_flow_graph}">
 <td style="color: black">${graph.graph_name}</td>
 <td style="color: black">${graph.date_modified}</td>
 <td class="text-end">
 <button class="btn btn-sm btn-danger graph-delete" data-id="${graph.id_flow_graph}">
 <i class="fa-duotone fa-trash"></i>
 </button>
 </td>
 </tr>`;
 }

 html += `
 </tbody>
 </table>`;

 await Swal.fire({
 title: 'Open Graph',
 html,
 customClass: {
 popup: 'swal-bootstrap-theme'
 },
 showConfirmButton: false,
 showCloseButton: true,
 didOpen: () => {

 const container = Swal.getHtmlContainer();

 container.querySelectorAll(".graph-load").forEach(button => {

 button.addEventListener("click", async event => {

 if (event.target.closest(".graph-delete")) {
 return;
 }

 if (event.target.closest(".graph-delete-confirm")) {
 return;
 }

 await loadGraph(button.dataset.id);

 clearUndoRedo();

 Swal.close();
 });
 });

 container.querySelectorAll(".graph-delete").forEach(button => {

 button.addEventListener("click", event => {

 event.preventDefault();
 event.stopPropagation();

 const td = button.closest("td");

 td.innerHTML = `
 <button class="btn btn-sm btn-success graph-delete-confirm" data-id="${button.dataset.id}">
 <i class="fa-duotone fa-check"></i>
 </button>`;
 });
 });

 container.addEventListener("click", async event => {

 const confirm = event.target.closest(".graph-delete-confirm");

 if (!confirm) {
 return;
 }

 event.preventDefault();
 event.stopPropagation();

 const response = await fetch(`/api/viktr/flow/delete.php?id_flow_graph=${confirm.dataset.id}`);

 const data = await response.json();

 if (!data.ok) {
 showTError(data.message || "Unable to delete graph");
 return;
 }

 confirm.closest("tr").remove();

 showTSuccess("Graph deleted");
 });
 }
 });

 }

 async function loadGraph(idFlowGraph) {

 const response = await fetch(`/api/viktr/flow/get.php?id_flow_graph=${idFlowGraph}`);

 const result = await response.json();

 if (!result.ok) {
 return;
 }

 const graph = JSON.parse(result.graph.json_data);

 clearGraph();

 FlowGraph.groups = graph.groups || [];

 CurrentGraphID = result.graph.id_flow_graph;

 FlowViewport.x = graph.viewport?.x ?? 0;
 FlowViewport.y = graph.viewport?.y ?? 0;
 FlowViewport.zoom = graph.viewport?.zoom ?? 1;

 updateViewport();

 const nodeMap = {};

 const preRenderPropertiesNodes = [
 "FlowJunctionNode",
 "SwitchNode"
 ];

 for (const nodeData of graph.nodes) {

 const node = createNode(nodeData.type, nodeData.x, nodeData.y);
 if (!node) {
 continue;
 }

 node.id = nodeData.id;

 if (preRenderPropertiesNodes.includes(nodeData.type)) {

 node.setProperties(nodeData.properties ?? {});

 const element = node.render();

 document.getElementById("flow-viewport").appendChild(element);

 } else {

 const element = node.render();

 if (nodeData.properties) {
 node.setProperties(nodeData.properties);
 }

 document.getElementById("flow-viewport").appendChild(element);
 }

 FlowGraph.nodes.push(node);

 nodeMap[node.id] = node;
 }

 for (const connectionData of graph.connections) {
 const sourcePort = document.querySelector(`[data-port-id="${connectionData.source}"]`);
 const targetPort = document.querySelector(`[data-port-id="${connectionData.target}"]`);

 if (!sourcePort || !targetPort) {
 continue;
 }

 createConnection(sourcePort, targetPort, sourcePort.dataset.connectorType === "execution" ? "#ffffff" : "#00c8ff", connectionData.waypoints || []);
 }

 redrawConnections();
 renderGroups();
 }

 async function saveGraph() {

 let graphName = CurrentGraphName;
 let graphDescription = CurrentGraphDescription;

 if (CurrentGraphID === 0) {

 const result = await Swal.fire({
 title: 'Save Graph',
 html: `
 <input id="graph_name" class="swal2-input" placeholder="Graph Name">
 <textarea id="graph_description" class="swal2-textarea" placeholder="Description"></textarea>`,
 showCancelButton: true,
 confirmButtonText: 'Save',
 preConfirm: () => {

 const graphName = document.getElementById('graph_name').value.trim();
 const graphDescription = document.getElementById('graph_description').value.trim();

 if (!graphName) {
 Swal.showValidationMessage('Graph name is required');
 return false;
 }

 return {graphName, graphDescription};
 }
 });

 if (!result.isConfirmed) {
 return;
 }

 graphName = result.value.graphName;
 graphDescription = result.value.graphDescription;
 }

 const response = await fetch('/api/viktr/flow/save.php', {
 method: 'POST',
 headers: {'Content-Type': 'application/json'},
 body: JSON.stringify({
 id_flow_graph: CurrentGraphID,
 graph_name: graphName,
 description: graphDescription,
 json_data: exportGraph()
 })
 });

 const data = await response.json();

 if (!data.ok) {
 showTError(data.message || "Unable to save graph");
 return;
 }

 CurrentGraphID = data.id_flow_graph;
 CurrentGraphName = graphName;
 CurrentGraphDescription = graphDescription;

 showTSuccess("Graph saved");
 }
 */

async function openGraph() {

  const input = document.createElement("input");

  input.type = "file";
  input.accept = ".vfe";

  input.onchange = async () => {

    const file = input.files[0];

    if (!file) {
      return;
    }

    try {

      const stream = file.stream().pipeThrough(new DecompressionStream("gzip"));

      const json = await new Response(stream).text();

      const graph = JSON.parse(json);

      await loadGraphFromData(graph);

      CurrentGraphID = 0;
      CurrentGraphName = file.name.replace(/\.vfe$/i, "");
      CurrentGraphDescription = "";

      clearUndoRedo();

      showTSuccess("Graph loaded");

    } catch (ex) {

      console.error(ex);
      console.error(file);

      console.error(ex);

      showTError("Invalid graph file");
    }
  };

  input.click();
}

async function loadGraphFromData(graph) {

  clearGraph();

  FlowGraph.groups = graph.groups || [];

  FlowViewport.x = graph.viewport?.x ?? 0;
  FlowViewport.y = graph.viewport?.y ?? 0;
  FlowViewport.zoom = graph.viewport?.zoom ?? 1;

  updateViewport();

  const nodeMap = {};

  const preRenderPropertiesNodes = [
    "FlowJunctionNode",
    "SwitchNode"
  ];

  for (const nodeData of graph.nodes) {

    const node = createNode(nodeData.type, nodeData.x, nodeData.y);
    if (!node) {
      continue;
    }

    node.id = nodeData.id;

    if (preRenderPropertiesNodes.includes(nodeData.type)) {

      node.setProperties(nodeData.properties ?? {});

      const element = node.render();

      document.getElementById("flow-viewport").appendChild(element);

    } else {

      const element = node.render();

      if (nodeData.properties) {
        node.setProperties(nodeData.properties);
      }

      document.getElementById("flow-viewport").appendChild(element);
    }

    FlowGraph.nodes.push(node);

    nodeMap[node.id] = node;
  }

  for (const connectionData of graph.connections) {

    const sourcePort = document.querySelector(`[data-port-id="${connectionData.source}"]`);
    const targetPort = document.querySelector(`[data-port-id="${connectionData.target}"]`);

    if (!sourcePort || !targetPort) {
      continue;
    }

    createConnection(
            sourcePort,
            targetPort,
            sourcePort.dataset.connectorType === "execution" ? "#ffffff" : "#00c8ff",
            connectionData.waypoints || []
            );
  }

  redrawConnections();
  renderGroups();
}

async function saveGraph() {

  let graphName = CurrentGraphName;

  if (!graphName) {
    graphName = "NewGraph";

    CurrentGraphName = graphName;
  }

  const json = JSON.stringify(exportGraph());

  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));

  const compressedBlob = await new Response(stream).blob();

  const url = URL.createObjectURL(compressedBlob);

  const a = document.createElement("a");

  a.href = url;
  a.download = `${graphName}.vfe`;

  document.body.appendChild(a);

  a.click();

  a.remove();

  URL.revokeObjectURL(url);

  showTSuccess("Graph saved");
}

function getConnectedExecutionPorts(port) {

  const ports = [];

  for (const connection of FlowGraph.connections) {

    let target = null;
    if (connection.portA === port) {
      target = connection.portB;
    } else if (connection.portB === port) {
      target = connection.portA;
    }

    if (!target) {
      continue;
    }

    if (target.dataset.connectorType !== "execution") {
      continue;
    }

    ports.push(target);
  }

  return ports;
}

function buildExecutionPath(beginPort, endPort) {

  const visitedPorts = new Set();
  const executionPath = [];

  function walk(port) {

    const portId = port.dataset.portId;

    if (visitedPorts.has(portId)) {
      return false;
    }

    visitedPorts.add(portId);

    if (port === endPort) {
      return true;
    }

    const nodeElement = port.closest(".flow-node");

    if (nodeElement) {

      const node = FlowGraph.nodes.find(x => x.element === nodeElement);

      if (node && !executionPath.includes(node)) {
        executionPath.push(node);
      }

      const output = nodeElement.querySelector(
              '[data-connector-type="execution"][data-direction="output"]'
              );

      if (!output) {
        return false;
      }

      const nextPorts = getConnectedExecutionPorts(output);

      for (const nextPort of nextPorts) {

        if (walk(nextPort)) {
          return true;
        }
      }
    }

    return false;
  }

  return {
    valid: walk(beginPort),
    executionPath
  };
}

function parsePort(port) {

  const parts = port.dataset.portId.split("_");

  return {
    nodeId: parts.slice(0, -2).join("_"),
    portName: parts[parts.length - 2],
    direction: parts[parts.length - 1]
  };
}

function runGraph() {

  const beginNode = FlowGraph.nodes.find(x => x instanceof ProgramBeginNode);
  const endNode = FlowGraph.nodes.find(x => x instanceof ProgramEndNode);

  if (!beginNode) {
    showTError("Program Begin node not found");
    return;
  }

  if (!endNode) {
    showTError("Program End node not found");
    return;
  }

  const beginPort = beginNode.element.querySelector('[data-connector-type="execution"][data-direction="output"]');
  const endPort = endNode.element.querySelector('[data-connector-type="execution"][data-direction="input"]');

  const beginConnected = FlowGraph.connections.some(x => x.portA === beginPort || x.portB === beginPort);
  const endConnected = FlowGraph.connections.some(x => x.portA === endPort || x.portB === endPort);

  if (!beginConnected) {
    showTError("Program Begin must be connected");
    return;
  }

  if (!endConnected) {
    showTError("Program End must be connected");
    return;
  }

  const directConnection = FlowGraph.connections.some(x =>
    (x.portA === beginPort && x.portB === endPort) ||
            (x.portA === endPort && x.portB === beginPort)
  );

  if (directConnection) {
    showTError("Program Begin cannot be connected directly to Program End");
    return;
  }

  const result = buildExecutionPath(beginPort, endPort);

  if (!result.valid) {
    showTError("Program End is unreachable");
    return;
  }

  const singletonCounts = {};

  for (const node of result.executionPath) {

    if (typeof node.isSingletonTool !== "function" || !node.isSingletonTool()) {
      continue;
    }

    const type = node.constructor.name;

    singletonCounts[type] ??= 0;
    singletonCounts[type]++;

    if (singletonCounts[type] > 1) {
      focusNode(node, `${type} can only be used once`);
      return;
    }
  }

  const startupNodes = [
    "MySQLStrictModeNode",
    "EnablePHPErrorReportingNode",
    "SetExecutionTimeNode",
    "SetMemoryLimitNode"
  ];

  let foundNormalNode = false;

  for (const node of result.executionPath) {

    if (node instanceof ProgramBeginNode || node instanceof ProgramEndNode) {
      continue;
    }

    const isStartupNode = startupNodes.includes(node.constructor.name);

    if (!isStartupNode) {
      foundNormalNode = true;
      continue;
    }

    if (foundNormalNode) {
      focusNode(node, `${node.title} must be placed before all other nodes`);
      return;
    }
  }

  const declaredNames = new Set();

  for (const node of FlowGraph.nodes) {

    if (!(node instanceof VariableNode || node instanceof ConstantNode)) {
      continue;
    }

    const properties = node.getProperties();
    const variableName = (properties.variableName ?? "").trim().toLowerCase();

    if (!variableName) {
      focusNode(node, "Name cannot be empty");
      return;
    }

    if (isReservedPHPKeyword(variableName)) {
      focusNode(node, `'${variableName}' is a reserved PHP keyword`);
      return;
    }

    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(variableName)) {
      focusNode(node, `Invalid name: ${variableName}`);
      return;
    }

    if (declaredNames.has(variableName)) {
      focusNode(node, `Duplicate name: ${properties.variableName}`);
      return;
    }

    declaredNames.add(variableName);
  }

  for (const node of FlowGraph.nodes) {

    if (!(node instanceof VariableAccessNode)) {
      continue;
    }

    const properties = node.getProperties();
    const variableName = (properties.variableName ?? "").trim();

    if (!variableName) {
      focusNode(node, "Variable Access node requires a variable");
      return;
    }

    if (!declaredNames.has(variableName.toLowerCase())) {
      focusNode(node, `Variable '${variableName}' does not exist`);
      return;
    }
  }

  showTSuccess("Sending data to compiler...");

  const payload = {
    nodes: FlowGraph.nodes.map(node => ({
        id: node.id,
        type: node.constructor.name,
        x: node.element.offsetLeft,
        y: node.element.offsetTop,
        properties: node.getProperties()
      })),
    links: FlowGraph.connections.map(connection => {

      const a = parsePort(connection.portA);
      const b = parsePort(connection.portB);

      let source;
      let target;

      if (connection.portA.dataset.direction === "output") {
        source = a;
        target = b;
      } else {
        source = b;
        target = a;
      }

      return {
        sourceNode: source.nodeId,
        sourcePort: source.portName,
        targetNode: target.nodeId,
        targetPort: target.portName
      };
    })
  };

  fetch("/assets/programs/flow/php/compiler/compile.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  }).then(r => r.json()).then(async r => {

    if (!r.success) {
      showTError(r.message);
      return;
    }

    const result = await fetch(r.url).then(x => x.text());

    Swal.fire({
      width: "75vw",
      padding: "0.5rem",
      html: `
    <div style="height:70vh;overflow:auto;text-align:left;">
      ${result}
    </div>
  `,
      showCloseButton: true
    });

  }).catch(() => {
    showTError("Failed to communicate with compiler");
  });

}

function isReservedPHPKeyword(name) {

  const keywords = [
    "abstract", "and", "array", "as", "break", "callable", "case", "catch", "class",
    "clone", "const", "continue", "declare", "default", "die", "do", "echo", "else",
    "elseif", "empty", "enddeclare", "endfor", "endforeach", "endif", "endswitch",
    "endwhile", "enum", "eval", "exit", "extends", "final", "finally", "fn", "for",
    "foreach", "function", "global", "goto", "if", "implements", "include",
    "include_once", "instanceof", "insteadof", "interface", "isset", "list",
    "match", "namespace", "new", "or", "parent", "print", "private", "protected",
    "public", "readonly", "require", "require_once", "return", "self", "static",
    "switch", "throw", "trait", "try", "unset", "use", "var", "while", "xor", "yield",
    "true", "false", "null"
  ];

  return keywords.includes(name.toLowerCase());
}

function centerOnNode(node) {

  const rect = node.element.getBoundingClientRect();
  const viewport = document.getElementById("flow-viewport-wrapper");

  const viewportWidth = viewport.clientWidth;
  const viewportHeight = viewport.clientHeight;

  const nodeCenterX = node.x + (rect.width / 2);
  const nodeCenterY = node.y + (rect.height / 2);

  FlowViewport.x = (viewportWidth / 2) - (nodeCenterX * FlowViewport.zoom);
  FlowViewport.y = (viewportHeight / 2) - (nodeCenterY * FlowViewport.zoom);

  updateViewport();
}

function focusNode(node, message) {

  if (!node || !node.element) {
    showTError(message);
    return;
  }

  centerOnNode(node);

  node.element.classList.add("node-error");

  node.element.scrollIntoView({
    behavior: "smooth",
    block: "center",
    inline: "center"
  });

  setTimeout(() => {
    node.element.classList.remove("node-error");
  }, 500);

  showTError(message);
}

function fitGraph() {

  if (FlowGraph.nodes.length === 0) {

    FlowViewport.x = 0;
    FlowViewport.y = 0;
    FlowViewport.zoom = 1;

    updateViewport();

    return;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of FlowGraph.nodes) {

    minX = Math.min(minX, node.element.offsetLeft);
    minY = Math.min(minY, node.element.offsetTop);

    maxX = Math.max(maxX, node.element.offsetLeft + node.element.offsetWidth);
    maxY = Math.max(maxY, node.element.offsetTop + node.element.offsetHeight);
  }

  const wrapper = document.getElementById("flow-viewport-wrapper");

  const padding = 100;

  const graphWidth = (maxX - minX) + padding * 2;
  const graphHeight = (maxY - minY) + padding * 2;

  const zoomX = wrapper.clientWidth / graphWidth;
  const zoomY = wrapper.clientHeight / graphHeight;

  FlowViewport.zoom = Math.min(zoomX, zoomY);

  if (FlowViewport.zoom > 2) {
    FlowViewport.zoom = 2;
  }

  if (FlowViewport.zoom < 0.2) {
    FlowViewport.zoom = 0.2;
  }

  FlowViewport.x = (wrapper.clientWidth / 2) - ((minX + maxX) / 2) * FlowViewport.zoom;
  FlowViewport.y = (wrapper.clientHeight / 2) - ((minY + maxY) / 2) * FlowViewport.zoom;

  updateViewport();
}

function clearUndoRedo() {
  undoStack = [];
  redoStack = [];
}

document.addEventListener("click", async event => {

  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  switch (button.id) {

    case "btnNew":
      newGraph();
      break;

    case "btnOpen":
      openGraph();
      break;

    case "btnSave":
      await saveGraph();
      break;

    case "btnUndo":
      undo();
      break;

    case "btnRedo":
      redo();
      break;

    case "btnDownload":
      exportGraphPNG();
      break;

    case "btnCut":
      pushUndo();
      cutSelection();
      break;

    case "btnCopy":
      copySelection();
      break;

    case "btnPaste":
      pushUndo();
      pasteSelection();
      break;

    case "btnDelete":
      pushUndo();
      deleteSelection();
      break;

    case "btnZoomIn":
      FlowViewport.zoom = Math.min(2, FlowViewport.zoom + 0.1);
      updateViewport();
      break;

    case "btnZoomOut":
      FlowViewport.zoom = Math.max(0.2, FlowViewport.zoom - 0.1);
      updateViewport();
      break;

    case "btnZoomFit":
      fitGraph();
      break;

    case "btnRun":
      runGraph();
      break;
  }
});

