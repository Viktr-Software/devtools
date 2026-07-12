class NotesNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜Notes", x, y, NODE_COLORS.TOOLS, 500);
  }

  getProperties() {
    return {
      notes: this.element.querySelector(".notes").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".notes").value = properties.notes ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = nodeDisplay(NODE_ICONS.TOOLS, this.title, [
      createTextAreaField("Notes", "notes", "", 420, 200)
    ]);

    this.element = node;

    return node;
  }
}

class MySQLStrictModeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜MySQLStrictMode", x, y, NODE_COLORS.TOOLS, 250);
  }

  isSingletonTool() {
    return true;
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [], false);

    this.element = node;

    return node;
  }
}

class EnablePHPErrorReportingNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜EnablePHPErrors", x, y, NODE_COLORS.TOOLS, 240);
  }

  isSingletonTool() {
    return true;
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [], false);

    this.element = node;

    return node;
  }
}

class SetExecutionTimeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜SetExecutionTime", x, y, NODE_COLORS.TOOLS, 280);
  }

  isSingletonTool() {
    return true;
  }

  getProperties() {
    return {
      seconds: this.element.querySelector(".seconds").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".seconds").value = properties.seconds ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "seconds", direction: "input", dataType: "integer", style: "top:46px;", hidesField: ".seconds"}
    ]) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [
      createNumberField("Seconds", "seconds", 0, 0, "", 120)
    ]);

    this.element = node;

    return node;
  }
}

class FlowJunctionNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜FlowJunction", x, y, NODE_COLORS.LOGIC, 220);
    this.inputCount = 2;
  }

  getProperties() {
    return {
      inputs: this.inputCount
    };
  }

  setProperties(properties) {
    this.inputCount = parseInt(properties.inputs ?? 2, 10);
  }

  render() {
    console.log("RENDER", this.inputCount);

    const node = this.createElement();

    let ports = "";
    let labels = [];

    for (let i = 0; i < this.inputCount; i++) {
      console.log(i);

      ports += createExecPortIn(this.id, `top:${46 + (i * 30)}px;`, i);
      labels.push(createPortsLabels(`Input ${i + 1}`));
    }

    ports += createExecPortOut(this.id, `top:46px;`);

    labels.push(`
      <div style="position:absolute;right:8px;bottom:8px;" class="btn-group btn-group-sm">
        <button type="button" class="btn btn-danger junction-remove-port">
          <i class="fa-duotone fa-minus"></i>
        </button>
        <button type="button" class="btn btn-success junction-add-port">
          <i class="fa-duotone fa-plus"></i>
        </button>
      </div>`);

    node.innerHTML = ports + nodeDisplay(NODE_ICONS.LOGIC, this.title, labels);

    this.element = node;

    const addButton = node.querySelector(".junction-add-port");

    addButton?.addEventListener("mousedown", e => {
      e.preventDefault();
      e.stopPropagation();

      pushUndo();

      this.inputCount++;

      const y = 46 + ((this.inputCount - 1) * 30);

      const port = document.createElement("div");
      port.innerHTML = createExecPortIn(this.id, `top:${y}px;`, this.inputCount);

      const index = this.inputCount;

      this.element.insertAdjacentHTML("beforeend", port.innerHTML);

      const label = document.createElement("div");

      label.className = "flow-port-label extra-row";
      label.style.position = "absolute";
      label.style.left = "13px";
      label.style.top = (48 + ((index - 1) * 30)) + "px";
      label.textContent = `Input ${index}`;

      this.element.appendChild(label);

      this.element.style.height = (120 + ((this.inputCount - 2) * 30)) + "px";
    });

    return node;
  }
}

class SetMemoryLimitNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜SetMemoryLimit", x, y, NODE_COLORS.TOOLS, 280);
  }

  isSingletonTool() {
    return true;
  }

  getProperties() {
    return {
      memory: this.element.querySelector(".memory").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".memory").value = properties.memory ?? "512M";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "memory", direction: "input", dataType: "string", style: "top:46px;", hidesField: ".memory"}
    ]) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [
      createTextField("Memory", "memory", "512M", 120)
    ]);

    this.element = node;

    return node;
  }
}

class VarDumpNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜VarDump", x, y, NODE_COLORS.TOOLS, 180);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [
      createPortsLabels("Value")
    ]);

    this.element = node;

    return node;
  }
}

class NoRenderNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("TOOLS➜NoRender", x, y, NODE_COLORS.TOOLS, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [], false);

    this.element = node;

    return node;
  }
}

class GetExecutionTimeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜Execution Time", x, y, NODE_COLORS.TOOLS, 120);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "seconds", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [
      createPortsLabels("", "Time")
    ]);

    this.element = node;

    return node;
  }
}

class GetMemoryUsageNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Tools➜Memory Usage", x, y, NODE_COLORS.TOOLS, 120);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "bytes", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.TOOLS, this.title, [
      createPortsLabels("", "Memory Bytes")
    ]);

    this.element = node;

    return node;
  }
}