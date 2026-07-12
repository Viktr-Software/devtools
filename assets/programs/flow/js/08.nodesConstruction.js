function getIfOutputs(nodeId) {

  const truePort = `${nodeId}_true`;
  const falsePort = `${nodeId}_false`;

  let trueNode = null;
  let falseNode = null;

  for (const connection of FlowGraph.connections) {

    const portA = connection.portA.dataset.portId;
    const portB = connection.portB.dataset.portId;

    if (portA === truePort || portB === truePort) {

      const targetPort = portA === truePort ? connection.portB : connection.portA;

      trueNode = parsePort(targetPort).nodeId;
    }

    if (portA === falsePort || portB === falsePort) {

      const targetPort = portA === falsePort ? connection.portB : connection.portA;

      falseNode = parsePort(targetPort).nodeId;
    }
  }

  return {
    trueNode,
    falseNode
  };
}

function createTextField(label, propertyName, value = "", width = 120) {
  return `
    <label>${label}</label>
    <input type="text" class="flow-node-input ${propertyName}" value="${value}" style="width:${width}px;">
  `;
}

function createHorizontalRule() {
  return `<hr>`;
}

function createTextAreaField(label, propertyName, value = "", width = 300, height = 120) {
  return `
    <label>${label}</label>
    <textarea class="flow-node-input ${propertyName}" style="width:${width}px;height:${height}px;resize:vertical;" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()" ondblclick="event.stopPropagation()" onkeydown="event.stopPropagation()" onkeyup="event.stopPropagation()" onwheel="event.stopPropagation()">${value}</textarea>`;
}

function createNumberField(label, propertyName, value = 0, min = "", max = "", width = 120) {
  return `
    <label>${label}</label>
    <input type="number" class="flow-node-input ${propertyName}" value="${value}" min="${min}" max="${max}" style="width:${width}px;">`;
}

function createSelectField(label, propertyName, options = [], selected = "", width = 120) {

  let html = `
    <label>${label}</label>
    <select class="flow-node-input ${propertyName}" style="width:${width}px;" onmousedown="event.stopPropagation();" onclick="event.stopPropagation();">`;

  for (const option of options) {
    html += `<option value="${option}" ${option === selected ? "selected" : ""}>${option}</option>`;
  }

  html += `</select>`;

  return html;
}

function createRemoteSelectField(label, propertyName, endpoint, selected = "", width = 120) {
  return `
    <label>${label}</label>
    <select class="flow-node-input ${propertyName}" data-endpoint="${endpoint}" data-selected="${selected}" style="width:${width}px;" onmousedown="event.stopPropagation();" onclick="event.stopPropagation();">
      <option>Loading...</option>
    </select>`;
}

function createCheckField(label, propertyName, checked = false) {
  return `
    <label>${label}</label>
    <input type="checkbox" class="${propertyName}" ${checked ? "checked" : ""}>`;
}

function createPortsLabels(textLeft = "", TextRight = "") {
  return `
    <div class="flow-port-row">
      <div class="flow-port-input">${textLeft}</div>
      <div class="flow-port-output">${TextRight}</div>
    </div>`;
}

function createOutputPortLabel(text) {
  return `<div class="flow-port-row flow-port-row-output">${text}</div>`;
}

function createInputPortLabel(text) {
  return `<div class="flow-port-row flow-port-row-output">${text}</div>`;
}

function createPortLabel(text) {
  return `<div class="flow-port-row">${text}</div>`;
}

function canConnect(portA, portB) {

  if (portA === portB) {
    return false;
  }

  const a = parsePort(portA);
  const b = parsePort(portB);

  if (a.nodeId === b.nodeId) {
    return false;
  }

  if (portA.dataset.direction === portB.dataset.direction) {
    return false;
  }

  if (portA.dataset.connectorType !== portB.dataset.connectorType) {
    return false;
  }

  if (portA.dataset.connectorType === "execution") {
    return true;
  }

  const source = portA.dataset.direction === "output" ? portA : portB;
  const target = portA.dataset.direction === "input" ? portA : portB;

  if (source.dataset.direction !== "output") {
    return false;
  }

  if (target.dataset.direction !== "input") {
    return false;
  }

  if (source.dataset.dataType === "any") {
    return true;
  }

  if (target.dataset.dataType === "any") {
    return true;
  }

  return source.dataset.dataType === target.dataset.dataType;
}

function distanceToSegment(px, py, x1, y1, x2, y2) {

  const dx = x2 - x1;
  const dy = y2 - y1;

  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) {
    return Math.hypot(px - x1, py - y1);
  }

  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;

  t = Math.max(0, Math.min(1, t));

  const projX = x1 + t * dx;
  const projY = y1 + t * dy;

  return Math.hypot(px - projX, py - projY);
}

function createPort(id, dataType, direction, connectorType) {

  const port = document.createElement("div");

  port.className = "flow-port";

  port.dataset.portId = id;
  port.dataset.dataType = dataType;
  port.dataset.direction = direction;
  port.dataset.connectorType = connectorType;

  return port;
}

function createConnection(portA, portB, color, waypoints = []) {

  const connection = {
    portA,
    portB,
    color,
    waypoints
  };

  FlowGraph.connections.push(connection);

  redrawConnections();
  updateHiddenFields();

  return connection;
}

function getPortDirection(port) {
  return port.classList.contains("output") ? 1 : -1;
}

function buildBezierSegment(portA, portB, x1, y1, x2, y2) {

  const dirA = getPortDirection(portA);
  const dirB = getPortDirection(portB);

  const dx = Math.max(Math.abs(x2 - x1) * 0.5, 50);

  return `M ${x1} ${y1} C ${x1 + dx * dirA} ${y1}, ${x2 - dx * dirB} ${y2}, ${x2} ${y2}`;
}

function buildWaypointPath(points) {

  if (points.length < 2) {
    return "";
  }

  let d = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {

    const p1 = points[i - 1];
    const p2 = points[i];

    const midX = (p1.x + p2.x) / 2;

    d += ` L ${midX} ${p1.y}`;
    d += ` L ${midX} ${p2.y}`;
    d += ` L ${p2.x} ${p2.y}`;
  }

  return d;
}

function buildOrthogonalPath(points) {

  if (points.length < 2) {
    return "";
  }

  let d = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {

    const p2 = points[i];

    d += ` L ${p2.x} ${p2.y}`;
  }

  return d;
}

function getLoopDirection(connection) {

  if (connection.portA.classList.contains("loop-end-input")) {
    return "RIGHT";
  }

  if (connection.portB.classList.contains("loop-end-input")) {
    return "RIGHT";
  }

  if (connection.portA.classList.contains("loop-end-output")) {
    return "LEFT";
  }

  if (connection.portB.classList.contains("loop-end-output")) {
    return "LEFT";
  }

  if (connection.portA.dataset.portId.includes("_loop_start_")) {
    return "RIGHT";
  }

  if (connection.portB.dataset.portId.includes("_loop_start_")) {
    return "RIGHT";
  }

  if (connection.portA.dataset.portId.includes("_loop_end_")) {
    return "LEFT";
  }

  if (connection.portB.dataset.portId.includes("_loop_end_")) {
    return "LEFT";
  }

  return "RIGHT";
}

function buildDirectedPath(x1, y1, x2, y2, direction) {

  const minLoopWidth = 50;

  if (direction === "RIGHT") {

    const rightX = Math.max(x1, x2) + minLoopWidth;

    return `M ${x1} ${y1}
            L ${rightX} ${y1}
            L ${rightX} ${y2}
            L ${x2} ${y2}`;
  }

  const leftX = Math.min(x1, x2) - minLoopWidth;

  return `M ${x1} ${y1}
          L ${leftX} ${y1}
          L ${leftX} ${y2}
          L ${x2} ${y2}`;
}

function redrawConnections() {

  const svg = document.getElementById("flow-connections");

  svg.innerHTML = "";

  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");

  svg.appendChild(defs);

  let gradientIndex = 0;

  for (const connection of FlowGraph.connections) {
    const rectA = connection.portA.getBoundingClientRect();
    const rectB = connection.portB.getBoundingClientRect();

    const svgRect = svg.getBoundingClientRect();

    const x1 = rectA.left + rectA.width / 2 - svgRect.left;
    const y1 = rectA.top + rectA.height / 2 - svgRect.top;

    const x2 = rectB.left + rectB.width / 2 - svgRect.left;
    const y2 = rectB.top + rectB.height / 2 - svgRect.top;

    const points = [
      {x: x1, y: y1},
      ...(connection.waypoints || []).map(wp => ({
          x: wp.x * FlowViewport.zoom + FlowViewport.x,
          y: wp.y * FlowViewport.zoom + FlowViewport.y
        })),
      {x: x2, y: y2}
    ];

    let pathData;

    const isLoopConnection = connection.portA.classList.contains("loop-end-input") || connection.portA.classList.contains("loop-end-output") || connection.portB.classList.contains("loop-end-input") || connection.portB.classList.contains("loop-end-output") || connection.portA.dataset.portId.includes("_loop_") || connection.portB.dataset.portId.includes("_loop_");

    if ((connection.waypoints || []).length > 0) {

      pathData = buildOrthogonalPath(points);

    } else if (isLoopConnection) {

      pathData = buildDirectedPath(x1, y1, x2, y2, getLoopDirection(connection));

    } else {

      const dx = Math.max(Math.abs(x2 - x1) * 0.5, 50);

      pathData = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    }

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    path.setAttribute("d", pathData);
    path.setAttribute("fill", "none");

    if (connection === selectedConnection) {

      path.setAttribute("stroke", "#ff5555");
      path.setAttribute("stroke-width", "9");

    } else {

      if (connection.portA.dataset.connectorType === "data") {

        const gradientId = `flowGradient${gradientIndex++}`;

        const gradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");

        gradient.id = gradientId;
        gradient.setAttribute("gradientUnits", "userSpaceOnUse");
        gradient.setAttribute("x1", x1);
        gradient.setAttribute("y1", y1);
        gradient.setAttribute("x2", x2);
        gradient.setAttribute("y2", y2);

        const stop1 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
        stop1.setAttribute("offset", "0%");
        stop1.setAttribute("stop-color", getComputedStyle(connection.portA).getPropertyValue("--port-color").trim());

        const stop2 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
        stop2.setAttribute("offset", "100%");
        stop2.setAttribute("stop-color", getComputedStyle(connection.portB).getPropertyValue("--port-color").trim());

        gradient.appendChild(stop1);
        gradient.appendChild(stop2);

        defs.appendChild(gradient);

        path.setAttribute("stroke", `url(#${gradientId})`);

      } else {

        path.setAttribute("stroke", "#ffffff");
      }

      path.setAttribute("stroke-width", "5");
    }

    path.style.cursor = "pointer";
    path.style.pointerEvents = "stroke";

    connection.path = path;

    svg.appendChild(path);

    for (const wp of (connection.waypoints || [])) {

      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", wp.x * FlowViewport.zoom + FlowViewport.x);
      circle.setAttribute("cy", wp.y * FlowViewport.zoom + FlowViewport.y);
      circle.setAttribute("r", "10");

      circle.setAttribute("fill", "#ffffff");
      circle.setAttribute("stroke", "#000000");
      circle.setAttribute("stroke-width", "2");

      circle.addEventListener("contextmenu", e => {
        e.preventDefault();
        e.stopPropagation();

        const index = connection.waypoints.indexOf(wp);

        if (index >= 0) {
          connection.waypoints.splice(index, 1);
        }

        redrawConnections();
      });

      svg.appendChild(circle);
    }
  }
}

function generateNodeID() {
  return "node_" + Date.now() + "_" + Math.floor(Math.random() * 999999);
}

function findConnectionAt(mouseX, mouseY) {

  for (const connection of FlowGraph.connections) {

    if (!connection.path) {
      continue;
    }

    const length = connection.path.getTotalLength();

    for (let i = 0; i < length; i += 5) {

      const point = connection.path.getPointAtLength(i);

      const dx = point.x - mouseX;
      const dy = point.y - mouseY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 8) {
        return connection;
      }
    }
  }

  return null;
}

function findWaypointAt(x, y) {

  for (const connection of FlowGraph.connections) {

    for (const wp of (connection.waypoints || [])) {

      const screenX = wp.x * FlowViewport.zoom + FlowViewport.x;
      const screenY = wp.y * FlowViewport.zoom + FlowViewport.y;

      const dx = screenX - x;
      const dy = screenY - y;

      if (Math.sqrt(dx * dx + dy * dy) <= 10) {
        return wp;
      }
    }
  }

  return null;
}

function selectConnection(connection) {

  selectedConnection = connection;

  redrawConnections();
}

function createField(label, control) {
  return `<label>${label}</label>${control}`;
}

function nodeDisplay(icon, title, fields = [], showBody = true) {

  let html = `
    <div class="flow-node-header">
      ${title !== 'Flow Start' && title !== 'Flow End' ? `<center class="px-2 p-1 bg-black" style="border-radius: 50%"><i class="fa-solid fa-${icon}"></i></center>` : ""}
      <i class="fa-solid fa-circle-question flow-node-help" style="cursor: pointer; z-index: 500"></i>
      <span>${title}</span>
    </div>`;

  if (showBody) {

    html += `<div class="flow-node-body">`;

    for (const field of fields) {
      html += `<div class="flow-node-field" style="min-height:30px;">${field}</div>`;
    }

    html += `</div>`;
  }

  return html;
}

function createPort(portId, connectorType, direction, dataType, cssClass = "", style = "", color = "", hidesField = "") {
  const portStyle = `${style}${color ? `;--port-color:${color}` : ""}`;

  return `<div class="flow-port ${cssClass}" style="${portStyle}" data-port-id="${portId}" data-connector-type="${connectorType}" data-direction="${direction}" data-data-type="${dataType}" data-hides-field="${hidesField}" title="${dataType}"></div>`;
}

function createExecPortIn(portId, style = "", index = 0) {
  return createPort(`${portId}_exec_in${index !== 0 ? `_${index}` : ''}`, "execution", "input", "execution", "execution input", style);
}

function createExecPortOut(portId, style = "") {
  return createPort(`${portId}_exec_out`, "execution", "output", "execution", "execution output", style);
}

function createExecPortInInverted(portId, style = "", index = 0) {
  return createPort(`${portId}_exec_in${index !== 0 ? `_${index}` : ''}`, "execution", "input", "execution", "loop-end-input execution input", style);
}

function createExecPortOutInverted(portId, style = "") {
  return createPort(`${portId}_exec_out`, "execution", "output", "execution", "loop-end-output execution output", style);
}

function createExecPortOutNamed(portId, portName, style = "") {
  return createPort(`${portId}_${portName}_out`, "execution", "output", "execution", "execution output", style);
}

function createExecPortInNamed(portId, portName, style = "") {
  return createPort(`${portId}_${portName}_in`, "execution", "input", "execution", "execution input", style);
}

function createExecPorts(portId, includeIn = true, includeOut = true, style = "") {
  let html = "";

  if (includeIn) {
    html += createExecPortIn(portId, style);
  }

  if (includeOut) {
    html += createExecPortOut(portId, style);
  }

  return html;
}

function createDataPorts(ports = []) {
  //{id: this.id, name: "left", direction: "input", dataType: "number", style: "top:46px;"},

  let html = "";

  for (const port of ports) {
    const portDirection = port.direction ?? 'input';
    const color = PORT_COLORS[port.dataType] ?? "#8e8e93";

    html += portDirection === "input" ? createDataPortIn(port.id, port.name, port.dataType, color, port.style, port.hidesField) : createDataPortOut(port.id, port.name, port.dataType, color, port.style);
  }

  return html;
}

function createDataPortIn(portId, portName, dataType, color, style = "", hidesField = "") {
  return createPort(`${portId}_${portName}_in`, "data", "input", dataType, "data input-value", style, color, hidesField);
}

function createDataPortOut(portId, portName, dataType, color, style = "") {
  return createPort(`${portId}_${portName}_out`, "data", "output", dataType, "data output-value", style, color);
}

class FlowNode {
  constructor(title, x = 100, y = 100, color = "#1f95ff", width = 300) {
    this.id = generateNodeID();
    this.title = title;
    this.x = x;
    this.y = y;
    this.color = color;
    this.width = width < 250 ? 250 : width;
    this.element = null;
  }

  isSingletonTool() {
    return false;
  }

  getProperties() {
    return {};
  }

  setProperties(properties) {

  }

  createElement() {

    const node = document.createElement("div");

    node.className = "flow-node";
    node.style.left = `${this.x}px`;
    node.style.top = `${this.y}px`;
    node.style.width = `${this.width}px`;
    node.style.setProperty("--node-color", this.color);
    node.classList.add("flow-node-appear");

    node.addEventListener("animationend", () => {
      node.classList.remove("flow-node-appear");
    }, {once: true});

    return node;
  }

  render() {
    throw new Error("render() must be implemented");
  }
}

function createNode(className, x, y) {
  const NodeClass = NodeRegistry[className];

  if (!NodeClass) {
    return null;
  }

  return new NodeClass(x, y);
}

function updateHiddenFields() {

  document.querySelectorAll(".flow-port[data-hides-field]").forEach(port => {

    const selector = port.dataset.hidesField;

    if (!selector) {
      return;
    }

    const connected = FlowGraph.connections.some(connection =>
      connection.portA === port || connection.portB === port
    );

    const node = port.closest(".flow-node");

    if (!node) {
      return;
    }

    const field = node.querySelector(selector);

    if (!field) {
      return;
    }

    const row = field.closest(".flow-node-field");

    if (!row) {
      return;
    }

    row.querySelectorAll(":scope > *:not(label)").forEach(control => {
      control.style.visibility = connected ? "hidden" : "";
      control.style.pointerEvents = connected ? "none" : "";
    });
  });
}