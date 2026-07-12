class MathConstantNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Constants➜Constant", x, y, NODE_COLORS.CONSTANTS, 240);
  }

  getProperties() {
    return {
      value: this.element.querySelector(".math-constant").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".math-constant").value = properties.value ?? "PI";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createField("Value", `
          <select class="flow-node-input math-constant">
            <option value="PI">PI (π)</option>
            <option value="E">Euler (e)</option>
            <option value="TAU">Tau (τ)</option>
            <option value="PHI">Golden Ratio (φ)</option>
            <option value="SQRT2">√2</option>
            <option value="SQRT1_2">√½</option>
            <option value="LN2">ln(2)</option>
            <option value="LN10">ln(10)</option>
            <option value="LOG2E">log₂(e)</option>
            <option value="LOG10E">log₁₀(e)</option>
          </select>`)
    ]);

    this.element = node;

    return node;
  }
}

class NewListOfStringArrayNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Collections➜NewListString", x, y, NODE_COLORS.CONSTANTS, 280);
  }

  getProperties() {
    return {
      columns: this.element.querySelector(".list-columns").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".list-columns").value = properties.columns ?? "1";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.COLLECTIONS, this.title, [
      createNumberField("Columns", "list-columns", 1, 1, 999, 120)
    ]);

    this.element = node;

    return node;
  }
}

class GuidConstantNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Constants➜GUID", x, y, NODE_COLORS.CONSTANTS, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "guid", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.CONSTANTS, this.title, [
      createPortsLabels("", "GUID")
    ]);

    this.element = node;

    return node;
  }
}

class ConstantNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Variables➜Constant", x, y, NODE_COLORS.CONSTANTS, 280);
  }

  getProperties() {
    return {
      variableName: this.element.querySelector(".variable-name").value,
      variableValue: this.element.querySelector(".variable-value").value,
      variableType: this.element.querySelector(".variable-type").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".variable-name").value = properties.variableName ?? "MY_CONSTANT";
    this.element.querySelector(".variable-value").value = properties.variableValue ?? "";
    this.element.querySelector(".variable-type").value = properties.variableType ?? "String";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "any", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.VARIABLES, this.title, [
      createTextField("Name", "variable-name", "MY_CONSTANT", 180),
      createTextField("Value", "variable-value", "", 180),
      createSelectField("Type", "variable-type", ["String", "Integer", "Decimal", "Boolean", "Date", "DateTime", "Email", "Password", "File", "Object", "List", "Any"], "String", 180)
    ]);

    node.querySelector(".variable-name").addEventListener("blur", e => {
      e.target.value = sanitizeVariableName(e.target.value);
      refreshVariableLists();
    });

    this.element = node;

    return node;
  }
}
