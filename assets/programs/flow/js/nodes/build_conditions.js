class AndNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜And", x, y, NODE_COLORS.BUILD_CONDITIONS, 180);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Left", "Result"),
      createPortsLabels("Right")
    ]);

    this.element = node;

    return node;
  }
}

class OrNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Or", x, y, NODE_COLORS.BUILD_CONDITIONS, 170);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Left", "Result"),
      createPortsLabels("Right")
    ]);

    this.element = node;

    return node;
  }
}

class OpenParenthesisNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Open (", x, y, NODE_COLORS.BUILD_CONDITIONS, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "condition", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Condition", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class CloseParenthesisNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Close )", x, y, NODE_COLORS.BUILD_CONDITIONS, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "condition", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Condition", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class CompareVariablesNode extends FlowNode {

  populateVariables() {

    const left = this.element.querySelector(".left-variable");
    const right = this.element.querySelector(".right-variable");

    if (!left || !right) {
      return;
    }

    const currentLeft = this.pendingLeftVariable || left.value;
    const currentRight = this.pendingRightVariable || right.value;

    left.innerHTML = "";
    right.innerHTML = "";

    const variables = FlowGraph.nodes.filter(x => x instanceof VariableNode).map(x => x.getProperties().variableName).filter(x => x);

    for (const variable of [...new Set(variables)].sort()) {

      const option1 = document.createElement("option");
      option1.value = variable;
      option1.textContent = variable;
      left.appendChild(option1);

      const option2 = document.createElement("option");
      option2.value = variable;
      option2.textContent = variable;
      right.appendChild(option2);
    }

    left.value = currentLeft;
    right.value = currentRight;
  }

  constructor(x = 100, y = 100) {
    super("Conditions➜Compare Variables", x, y, NODE_COLORS.BUILD_CONDITIONS, 320);
  }

  getProperties() {

    return {
      leftVariable: this.element.querySelector(".left-variable").value,
      condition: this.element.querySelector(".condition").value,
      rightVariable: this.element.querySelector(".right-variable").value
    };
  }

  setProperties(properties) {

    this.pendingLeftVariable = properties.leftVariable ?? "";
    this.pendingRightVariable = properties.rightVariable ?? "";

    const left = this.element.querySelector(".left-variable");
    const right = this.element.querySelector(".right-variable");
    const condition = this.element.querySelector(".condition");

    if (left) {
      left.value = this.pendingLeftVariable;
    }

    if (right) {
      right.value = this.pendingRightVariable;
    }

    if (condition) {
      condition.value = properties.condition ?? "==";
    }
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("", "Result"),
      createSelectField("Left Variable", "left-variable", [], "", 180),
      createSelectField("Condition", "condition", ["==", "!=", ">", "<", ">=", "<="], "==", 180), createSelectField("Right Variable", "right-variable", [], "", 180)
    ]);

    this.element = node;

    setTimeout(() => this.populateVariables(), 0);

    return node;
  }
}

class CompareVariableValueNode extends FlowNode {

  populateVariables() {

    const select = this.element.querySelector(".left-variable");

    if (!select) {
      return;
    }

    const currentValue = this.pendingLeftVariable || select.value;

    select.innerHTML = "";

    const variables = FlowGraph.nodes.filter(x => x instanceof VariableNode).map(x => x.getProperties().variableName).filter(x => x);

    for (const variable of [...new Set(variables)].sort()) {
      const option = document.createElement("option");
      option.value = variable;
      option.textContent = variable;
      select.appendChild(option);
    }

    select.value = currentValue;
  }

  constructor(x = 100, y = 100) {
    super("Conditions➜Compare Variable Value", x, y, NODE_COLORS.BUILD_CONDITIONS, 350);
  }

  getProperties() {

    return {
      leftVariable: this.element.querySelector(".left-variable").value,
      condition: this.element.querySelector(".condition").value,
      value: this.element.querySelector(".compare-value").value
    };
  }

  setProperties(properties) {

    this.pendingLeftVariable = properties.leftVariable ?? "";

    const left = this.element.querySelector(".left-variable");
    const condition = this.element.querySelector(".condition");
    const value = this.element.querySelector(".compare-value");

    if (left) {
      left.value = this.pendingLeftVariable;
    }

    if (condition) {
      condition.value = properties.condition ?? "==";
    }

    if (value) {
      value.value = properties.value ?? "";
    }
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("", "Result"),
      createSelectField("Variable", "left-variable", [], "", 180),
      createSelectField("Condition", "condition", ["==", "!=", ">", "<", ">=", "<="], "==", 180), createField("Value", '<input type="text" class="flow-node-input compare-value" value="">')
    ]);

    this.element = node;

    setTimeout(() => this.populateVariables(), 0);

    return node;
  }
}

class NotNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Conditions➜NOT", x, y, NODE_COLORS.BUILD_CONDITIONS, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "condition", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Condition", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ConditionToStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Conditions➜To String", x, y, NODE_COLORS.BUILD_CONDITIONS, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "condition", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Condition", "Result")
    ]);

    this.element = node;

    return node;
  }
}