class AbsoluteNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Absolute", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class CeilNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Ceil", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class ExtractDecimalPartNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜ExtractDecimalPart", x, y, NODE_COLORS.MATH, 270);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class FloorNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Floor", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class LerpNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Lerp", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "t", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B"),
      createPortsLabels("T")
    ]);

    this.element = node;

    return node;
  }
}

class MathNegateNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Negate", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class MathRoundNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Round", x, y, NODE_COLORS.MATH);
  }

  getProperties() {
    return {
      decimals: this.element.querySelector(".round-decimals").value
    };
  }

  setProperties(properties) {

    this.element.querySelector(".round-decimals").value = properties.decimals ?? 2;
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "decimals", direction: "input", dataType: "integer", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Decimals", "round-decimals", "2", 40)
    ]);

    this.element = node;

    return node;
  }
}

class SignNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Sign", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class TruncateNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Truncate", x, y, NODE_COLORS.MATH, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class MathAddNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Add", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "left", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "right", direction: "input", dataType: "decimal", style: "top:76px;"},
      {
        id: this.id,
        name: "result",
        direction: "output",
        dataType: "decimal",
        style: "top:46px;"
      }
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class MathDivideNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Divide", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "left", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "right", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class MathMultiplyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Multiply", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "left", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "right", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createPortsLabels("A", "Result"),
      createPortLabel("B")
    ]);

    this.element = node;

    return node;
  }
}

class MathSubtractNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Subtract", x, y, NODE_COLORS.MATH, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "left", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "right", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class Log10Node extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Log10", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class LogNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Log", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class CubicRootNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜CubicRoot", x, y, NODE_COLORS.MATH, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class SquareRootNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜SquareRoot", x, y, NODE_COLORS.MATH, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class ACosNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜ACos", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class ASinNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜ASin", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class ATanNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜ATan", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class CosNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Cos", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class SinNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Sin", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class TanNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Math➜Tan", x, y, NODE_COLORS.MATH, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}