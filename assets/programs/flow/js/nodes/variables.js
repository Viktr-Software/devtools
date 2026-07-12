function sanitizeVariableName(name) {
  return name
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9_]/g, "_")
          .replace(/_+/g, "_")
          .replace(/^_+/, "")
          .replace(/^[0-9]/, "_$&");
}

function refreshVariableLists() {

  for (const node of FlowGraph.nodes) {

    if (typeof node.populateVariables === "function") {
      node.populateVariables();
    }
  }
}

class VariableNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Variables➜Variable", x, y, NODE_COLORS.VARIABLES, 280);
  }

  getProperties() {
    return {
      variableName: this.element.querySelector(".variable-name").value,
      variableValue: this.element.querySelector(".variable-value").value,
      variableType: this.element.querySelector(".variable-type").value,
      scope: this.element.querySelector(".scope").value,
      group: this.element.querySelector(".group").value,
      label: this.element.querySelector(".label").value,
      required: this.element.querySelector(".required").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".variable-name").value = properties.variableName ?? "myVariable";
    this.element.querySelector(".variable-value").value = properties.variableValue ?? "";
    this.element.querySelector(".variable-type").value = properties.variableType ?? "Any";
    this.element.querySelector(".scope").value = properties.scope ?? "Internal";
    this.element.querySelector(".group").value = properties.group ?? "";
    this.element.querySelector(".label").value = properties.label ?? "";
    this.element.querySelector(".required").value = properties.required ?? "No";
  }

  render() {

    const node = this.createElement();
    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:76px;", hidesField: ".variable-value"},
      {id: this.id, name: "result", direction: "output", dataType: "any", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.VARIABLES, this.title, [
      createTextField("Name", "variable-name", "myVariable", 180),
      createTextField("Value", "variable-value", "", 180),
      createSelectField("Type", "variable-type", ["String", "Integer", "Decimal", "Boolean", "Date", "DateTime", "Email", "Password", "File", "Object", "List", "Any"], "Any", 180),
      createHorizontalRule(),
      createTextField("Label", "label", "", 180),
      createTextField("Group", "group", "", 180),
      createSelectField("Required", "required", ["No", "Yes"], "No", 120),
      createSelectField("Scope", "scope", ["Internal", "UI"], "Internal", 120)
    ]);

    node.querySelector(".variable-name").addEventListener("blur", e => {
      e.target.value = sanitizeVariableName(e.target.value);
      refreshVariableLists();
    });

    this.element = node;

    return node;
  }
}

class VariableAccessNode extends FlowNode {

  populateVariables() {

    const select = this.element.querySelector(".variable-name");

    if (!select) {
      return;
    }

    const currentValue = this.pendingVariableName || select.value;

    select.innerHTML = "";

    const variables = FlowGraph.nodes
            .filter(x => x instanceof VariableNode)
            .map(x => x.getProperties().variableName)
            .filter(x => x);

    for (const variable of [...new Set(variables)].sort()) {
      const option = document.createElement("option");
      option.value = variable;
      option.textContent = variable;
      select.appendChild(option);
    }

    select.value = currentValue;
  }

  constructor(x = 100, y = 100) {
    super("Variables➜Access", x, y, NODE_COLORS.VARIABLES, 270);
  }

  getProperties() {
    const value = this.element.querySelector(".variable-name").value;

    return {
      variableName: value
    };
  }

  setProperties(properties) {
    this.pendingVariableName = properties.variableName ?? "";

    const select = this.element.querySelector(".variable-name");

    if (select) {
      select.value = this.pendingVariableName;
    }
  }

  render() {

    const node = this.createElement();
    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "any", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.VARIABLES, this.title, [
      createPortsLabels("Value", "Result"),
      createSelectField("Variable", "variable-name", [], "", 180)
    ]);

    node.querySelector(".variable-name").addEventListener("blur", e => {
      e.target.value = sanitizeVariableName(e.target.value);
    });

    this.element = node;

    setTimeout(() => this.populateVariables(), 0);

    return node;
  }
}