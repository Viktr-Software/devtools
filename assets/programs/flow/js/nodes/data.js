class AddColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜AddColumn", x, y, NODE_COLORS.DATA);
  }

  getProperties() {
    return {
      index: this.element.querySelector(".add-column-index").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".add-column-index").value = properties.index ?? "-1";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Result"),
      createField("Index", '<input type="number" min="-1" value="-1" class="flow-node-input add-column-index">')
    ]);

    this.element = node;

    return node;
  }
}

class AddHeaderNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜AddHeader", x, y, NODE_COLORS.DATA, 400);
  }

  getProperties() {
    return {
      header: this.element.querySelector(".header").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".header").value = properties.header ?? "column1,column2,column3";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "header-data", direction: "input", dataType: "list", style: "top:76px;", hidesField: ".header"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Result"),
      createTextField("Header (;)", "header", "column1,column2,column3", 250)
    ]);

    this.element = node;

    return node;
  }
}

class AddRowNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜AddRow", x, y, NODE_COLORS.DATA, 400);
  }

  getProperties() {
    return {
      header: this.element.querySelector(".header").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".header").value = properties.header ?? "column1,column2,column3";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "row", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".header"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Result"),
      createTextField("Line Data (;)", "header", "column1,column2,column3", 250)
    ]);

    this.element = node;

    return node;
  }
}

class ApplyFormulaToColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ApplyFormulaToColumn", x, y, NODE_COLORS.DATA, 350);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      formula: this.element.querySelector(".formula").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "1";
    this.element.querySelector(".formula").value = properties.formula ?? "x * 1.23";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "column-data", direction: "input", dataType: "integer", style: "top:76px;", hidesField: ".column"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Result"),
      createTextField("Column", "column", "1", 80),
      createTextField("Formula", "formula", "x * 1.23", 230)
    ]);

    this.element = node;

    return node;
  }
}

class AverageColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜AverageColumn", x, y, NODE_COLORS.DATA, 240);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "average", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Average"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class ColumnStatisticsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ColumnStatistics", x, y, NODE_COLORS.DATA);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "average", direction: "output", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "minimum", direction: "output", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "maximum", direction: "output", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "sum", direction: "output", dataType: "decimal", style: "top:136px;"},
      {id: this.id, name: "count", direction: "output", dataType: "integer", style: "top:166px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Average"),
      createPortsLabels("", "Minimum"),
      createPortsLabels("", "Maximum"),
      createPortsLabels("", "Sum"),
      createPortsLabels("", "Count"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class Compare2ColumnsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜CompareColumns", x, y, NODE_COLORS.DATA, 270);
  }

  getProperties() {
    return {
      leftColumn: this.element.querySelector(".leftColumn").value,
      rightColumn: this.element.querySelector(".rightColumn").value,
      condition: this.element.querySelector(".condition").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".leftColumn").value = properties.leftColumn ?? "0";
    this.element.querySelector(".rightColumn").value = properties.rightColumn ?? "1";
    this.element.querySelector(".condition").value = properties.condition ?? ">";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Left Column", "leftColumn", 0, 0, "", 80),
      createNumberField("Right Column", "rightColumn", 1, 0, "", 80),
      createField("Condition", `
        <select class="flow-node-input condition" style="width: 80px">
          <option value=">">></option>
          <option value="<"><</option>
          <option value="=">=</option>
          <option value="<>"><></option>
        </select>`)
    ]);

    this.element = node;

    return node;
  }
}

class ContainsValueNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ContainsValue", x, y, NODE_COLORS.DATA, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:76px;"},
      {id: this.id, name: "found", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Found"),
      createPortsLabels("Value")
    ]);

    this.element = node;

    return node;
  }
}

class CountRowsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜CountRows", x, y, NODE_COLORS.DATA, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "count", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Count")
    ]);

    this.element = node;

    return node;
  }
}

class EnsureUtf8ListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜EnsureUtf8List", x, y, NODE_COLORS.DATA, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class FilterRowsByColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜FilterRowsByColumn", x, y, NODE_COLORS.DATA, 290);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      value: this.element.querySelector(".value").value,
      operator: this.element.querySelector(".operator").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".value").value = properties.value ?? "";
    this.element.querySelector(".operator").value = properties.operator ?? "=";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column", "column", 0, 0, "", 80),
      createTextField("Value", "value", "", 80),
      createSelectField("Op", "operator", ["=", "<>", ">", "<", ">=", "<=", "Like"], "=", 80)
    ]);

    this.element = node;

    return node;
  }
}

class FindDuplicatesOnColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜FindDuplicatesOnColumn", x, y, NODE_COLORS.DATA, 310);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class FindRowByValueNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜FindRowByValue", x, y, NODE_COLORS.DATA, 250);
  }

  getProperties() {
    return {
      value: this.element.querySelector(".value").value,
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".value").value = properties.value ?? "";
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "value-data", direction: "input", dataType: "any", style: "top:76px;", hidesField: ".value"},
      {id: this.id, name: "row", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Row"),
      createTextField("Value", "value", "", 150),
      createNumberField("Column", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class GetDataOnIndexInRow extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜GetDataOnIndexInRow", x, y, NODE_COLORS.DATA, 290);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "row", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "value", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Row", "Value"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class Merge2ColumnsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜Merge2Columns", x, y, NODE_COLORS.DATA, 250);
  }

  getProperties() {
    return {
      leftColumn: this.element.querySelector(".leftColumn").value,
      rightColumn: this.element.querySelector(".rightColumn").value,
      separator: this.element.querySelector(".separator").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".leftColumn").value = properties.leftColumn ?? "0";
    this.element.querySelector(".rightColumn").value = properties.rightColumn ?? "1";
    this.element.querySelector(".separator").value = properties.separator ?? " ";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Left Column", "leftColumn", 0, 0, "", 80),
      createNumberField("Right Column", "rightColumn", 1, 0, "", 80),
      createTextField("Separator", "separator", ";", 80)
    ]);

    this.element = node;

    return node;
  }
}

class MergeArraysNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜MergeArrays", x, y, NODE_COLORS.DATA, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "array1", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "array2", direction: "input", dataType: "list", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Array 1", "Result"),
      createPortsLabels("Array 2")
    ]);

    this.element = node;

    return node;
  }
}

class MinimumAndMaximumNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜MinimumAndMaximum", x, y, NODE_COLORS.DATA, 290);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "minimum", direction: "output", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "maximum", direction: "output", dataType: "decimal", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Minimum"),
      createPortsLabels("", "Maximum"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class NormalizeColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜NormalizeColumn", x, y, NODE_COLORS.DATA, 260);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class PriceCalculationNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜PriceCalculation", x, y, NODE_COLORS.DATA, 300);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      marginHome: this.element.querySelector(".marginHome").value,
      marginMarketplace: this.element.querySelector(".marginMarketplace").value,
      overload: this.element.querySelector(".overload").value,
      extra: this.element.querySelector(".extra").value,
      multibanco: this.element.querySelector(".multibanco").value,
      iva: this.element.querySelector(".iva").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".marginHome").value = properties.marginHome ?? "0";
    this.element.querySelector(".marginMarketplace").value = properties.marginMarketplace ?? "0";
    this.element.querySelector(".overload").value = properties.overload ?? "0";
    this.element.querySelector(".extra").value = properties.extra ?? "0";
    this.element.querySelector(".multibanco").value = properties.multibanco ?? "0";
    this.element.querySelector(".iva").value = properties.iva ?? "1.23";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "column", direction: "input", dataType: "integer", style: "top:76px;", hidesField: ".column"},
      {id: this.id, name: "marginHome", direction: "input", dataType: "decimal", style: "top:106px;", hidesField: ".marginHome"},
      {id: this.id, name: "marginMarketplace", direction: "input", dataType: "decimal", style: "top:136px;", hidesField: ".marginMarketplace"},
      {id: this.id, name: "overload", direction: "input", dataType: "decimal", style: "top:166px;", hidesField: ".overload"},
      {id: this.id, name: "extra", direction: "input", dataType: "decimal", style: "top:196px;", hidesField: ".extra"},
      {id: this.id, name: "multibanco", direction: "input", dataType: "decimal", style: "top:226px;", hidesField: ".multibanco"},
      {id: this.id, name: "iva", direction: "input", dataType: "decimal", style: "top:256px;", hidesField: ".iva"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Updated List"),
      createNumberField("Column", "column", 0, 0, "", 80),
      createNumberField("Margin Home", "marginHome", 0, 0, "", 80),
      createNumberField("Margin Marketplace", "marginMarketplace", 0, 0, "", 80),
      createNumberField("Overload", "overload", 0, 0, "", 80),
      createNumberField("Extra", "extra", 0, 0, "", 80),
      createNumberField("Multibanco", "multibanco", 0, 0, "", 80),
      createNumberField("IVA", "iva", 1.23, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class RemoveColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜RemoveColumn", x, y, NODE_COLORS.DATA, 250);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class RemoveHeaderNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜RemoveHeader", x, y, NODE_COLORS.DATA, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class RemoveRowsByValueNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜RemoveRowsByValue", x, y, NODE_COLORS.DATA, 280);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      value: this.element.querySelector(".value").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".value").value = properties.value ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:76px;", hidesField: ".value"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createTextField("Value", "value", "", 120),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class ReplaceInColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ReplaceInColumn", x, y, NODE_COLORS.DATA, 260);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      find: this.element.querySelector(".find").value,
      replace: this.element.querySelector(".replace").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".find").value = properties.find ?? "";
    this.element.querySelector(".replace").value = properties.replace ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "find", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".find"},
      {id: this.id, name: "replace", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".column"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createTextField("Find", "find", "", 120),
      createNumberField("Column Index", "column", 0, 0, "", 80),
      createTextField("Replace", "replace", "", 120)
    ]);

    this.element = node;

    return node;
  }
}

class RoundUpColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜RoundUpColumn", x, y, NODE_COLORS.DATA, 250);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class SampleListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜SampleList", x, y, NODE_COLORS.DATA, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class SelectColumnsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜SelectColumns", x, y, NODE_COLORS.DATA, 300);
  }

  getProperties() {
    return {
      columns: this.element.querySelector(".columns").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".columns").value = properties.columns ?? "0,1,2";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createTextField("Columns", "columns", "0,1,2", 180)
    ]);

    this.element = node;

    return node;
  }
}

class RemoveColumnsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜RemoveColumns", x, y, NODE_COLORS.DATA, 300);
  }

  getProperties() {
    return {
      columns: this.element.querySelector(".columns").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".columns").value = properties.columns ?? "0,1,2";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createTextField("Columns", "columns", "0,1,2", 180)
    ]);

    this.element = node;

    return node;
  }
}

class SortRowsByColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜SortRowsByColumn", x, y, NODE_COLORS.DATA, 280);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      order: this.element.querySelector(".order").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".order").value = properties.order ?? "Ascending";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80),
      createSelectField("Order", "order", ["Ascending", "Descending"], "Ascending", 120)
    ]);

    this.element = node;

    return node;
  }
}

class SplitColumnByDelimiterNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜SplitColumnByDelimiter", x, y, NODE_COLORS.DATA, 310);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      delimiter: this.element.querySelector(".delimiter").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".delimiter").value = properties.delimiter ?? ";";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "delimiter", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".delimiter"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createTextField("Delimiter", "delimiter", ";", 80),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class StandardDeviationNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜StandardDeviation", x, y, NODE_COLORS.DATA, 270);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "standardDeviation", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Std Dev"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class SumColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜SumColumn", x, y, NODE_COLORS.DATA, 230);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "sum", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Sum"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class TransformColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜TransformColumn", x, y, NODE_COLORS.DATA, 370);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      code: this.element.querySelector(".code").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".code").value = properties.code ?? "value";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column", "column", 0, 0, "", 80),
      createTextField("Code", "code", "value", 250)
    ]);

    this.element = node;

    return node;
  }
}

class TruncateColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜TruncateColumn", x, y, NODE_COLORS.DATA, 260);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      length: this.element.querySelector(".length").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".length").value = properties.length ?? "50";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80),
      createNumberField("Length", "length", 50, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class UniqueFromColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜UniqueFromColumn", x, y, NODE_COLORS.DATA, 280);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class ValueFrequencyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ValueFrequency", x, y, NODE_COLORS.DATA, 250);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Data", "Result"),
      createNumberField("Column Index", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class ConvertTextToListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ConvertTextToList", x, y, NODE_COLORS.DATA, 270);
  }

  getProperties() {
    return {
      delimiter: this.element.querySelector(".delimiter").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".delimiter").value = properties.delimiter ?? ";";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "list", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("Text", "List"),
      createTextField("Delimiter", "delimiter", ";", 100)
    ]);

    this.element = node;

    return node;
  }
}

class ConvertListToTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ConvertListToText", x, y, NODE_COLORS.DATA, 270);
  }

  getProperties() {
    return {
      delimiter: this.element.querySelector(".delimiter").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".delimiter").value = properties.delimiter ?? ";";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "text", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Text"),
      createTextField("Delimiter", "delimiter", ";", 100)
    ]);

    this.element = node;

    return node;
  }
}

class VATColumnNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DATA➜VATColumn", x, y, NODE_COLORS.DATA, 320);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".column").value,
      vat: this.element.querySelector(".vat").value,
      mode: this.element.querySelector(".mode").value,
      ignore_header: this.element.querySelector(".ignore_header").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".column").value = properties.column ?? "0";
    this.element.querySelector(".vat").value = properties.vat ?? "23";
    this.element.querySelector(".mode").value = properties.mode ?? "Add";
    this.element.querySelector(".ignore_header").value = properties.ignore_header ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "data", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "column", direction: "input", dataType: "integer", style: "top:76px;", hidesField: ".column"},
      {id: this.id, name: "vat", direction: "input", dataType: "double", style: "top:106px;", hidesField: ".vat"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "List"),
      createTextField("Column", "column", "0", 80),
      createTextField("VAT %", "vat", "23", 80),
      createSelectField("Mode", "mode", ["Add", "Remove"], "Add", 120),
      createSelectField("Ignore 1st Line", "ignore_header", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class RemoveRowsByTextLengthNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜RemoveRowsByTextLength", x, y, NODE_COLORS.DATA, 340);
  }

  getProperties() {
    return {
      column: this.element.querySelector(".remove-rows-column").value,
      minLength: this.element.querySelector(".remove-rows-minlength").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".remove-rows-column").value = properties.column ?? "0";
    this.element.querySelector(".remove-rows-minlength").value = properties.minLength ?? "10";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List", "Result"),
      createField("Column", '<input type="number" min="0" value="0" class="flow-node-input remove-rows-column">'),
      createField("Min Length", '<input type="number" min="0" value="10" class="flow-node-input remove-rows-minlength">')
    ]);

    this.element = node;

    return node;
  }
}

class ListDifferenceNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Data➜ListDifference", x, y, NODE_COLORS.DATA);
  }

  getProperties() {
    return {
      columnA: this.element.querySelector(".list-diff-column-a").value,
      columnB: this.element.querySelector(".list-diff-column-b").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".list-diff-column-a").value = properties.columnA ?? "0";
    this.element.querySelector(".list-diff-column-b").value = properties.columnB ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "listA", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "listB", direction: "input", dataType: "list", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATA, this.title, [
      createPortsLabels("List A", "Result"),
      createPortsLabels("List B", ""),
      createField("Column A", '<input type="number" min="0" value="0" class="flow-node-input list-diff-column-a">'),
      createField("Column B", '<input type="number" min="0" value="0" class="flow-node-input list-diff-column-b">')
    ]);

    this.element = node;

    return node;
  }
}