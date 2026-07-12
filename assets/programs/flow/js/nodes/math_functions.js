class FibonacciNthTermNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜FibonacciNthTerm", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "n", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class GreatestCommonDivisorNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜GreatComDivisor", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "integer", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class HypotenuseNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Hypotenuse", x, y, NODE_COLORS.MATH_FUNCTIONS, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class PowerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Power", x, y, NODE_COLORS.MATH_FUNCTIONS, 210);
  }

  getProperties() {
    return {
      powerUnit: this.element.querySelector(".power-unit").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".power-unit").value = properties.powerUnit ?? "2";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "base", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "exponent", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("X", "Result"),
      createTextField("Value", "power-unit", "2", 40)
    ]);

    this.element = node;

    return node;
  }
}

class NextPrimeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜NextPrime", x, y, NODE_COLORS.MATH_FUNCTIONS, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "number", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class ProportionalScalingNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜ProportionalScaling", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "sourceMin", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "sourceMax", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "targetMin", direction: "input", dataType: "decimal", style: "top:136px;"},
      {id: this.id, name: "targetMax", direction: "input", dataType: "decimal", style: "top:166px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("From Min"),
      createPortsLabels("From Max"),
      createPortsLabels("To Min"),
      createPortsLabels("To Max")
    ]);

    this.element = node;

    return node;
  }
}

class DegreesToRadiansNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜DegreesToRadians", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "degrees", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Degrees", "Result")]);

    this.element = node;

    return node;
  }
}

class RadiansToDegreesNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜RadiansToDegrees", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "radians", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Radians", "Result")]);

    this.element = node;

    return node;
  }
}

class AreaOfCircleNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜AreaOfCircle", x, y, NODE_COLORS.MATH_FUNCTIONS, 260);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "radius", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Radius", "Result")]);

    this.element = node;

    return node;
  }
}

class AreaOfRectangleNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜AreaOfRectangle", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "width", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "height", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Width", "Result"),
      createPortsLabels("Height")
    ]);

    this.element = node;

    return node;
  }
}

class AreaOfTriangleNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜AreaOfTriangle", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "base", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "height", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Base", "Result"),
      createPortsLabels("Height")
    ]);

    this.element = node;

    return node;
  }
}

class Distance2DNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Distance2D", x, y, NODE_COLORS.MATH_FUNCTIONS, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "x1", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "y1", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "x2", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "y2", direction: "input", dataType: "decimal", style: "top:136px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("X1", "Result"),
      createPortsLabels("Y1"),
      createPortsLabels("X2"),
      createPortsLabels("Y2")
    ]);

    this.element = node;

    return node;
  }
}

class Distance3DNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Distance3D", x, y, NODE_COLORS.MATH_FUNCTIONS, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "x1", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "y1", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "z1", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "x2", direction: "input", dataType: "decimal", style: "top:136px;"},
      {id: this.id, name: "y2", direction: "input", dataType: "decimal", style: "top:166px;"},
      {id: this.id, name: "z2", direction: "input", dataType: "decimal", style: "top:196px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("X1", "Result"),
      createPortsLabels("Y1"),
      createPortsLabels("Z1"),
      createPortsLabels("X2"),
      createPortsLabels("Y2"),
      createPortsLabels("Z2")
    ]);

    this.element = node;

    return node;
  }
}

class BinaryToDecimalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜BinaryToDecimal", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "binary", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Binary", "Decimal")]);

    this.element = node;

    return node;
  }
}

class BinaryToHexNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜BinaryToHex", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "binary", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Binary", "Hex")]);

    this.element = node;

    return node;
  }
}

class DecimalToBinaryNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜DecimalToBinary", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "decimal", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Decimal", "Binary")]);

    this.element = node;

    return node;
  }
}

class DecimalToHexNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜DecimalToHex", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "decimal", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Decimal", "Hex")]);

    this.element = node;

    return node;
  }
}

class DecimalToOctalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜DecimalToOctal", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "decimal", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Decimal", "Octal")]);

    this.element = node;

    return node;
  }
}

class HexToBinaryNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜HexToBinary", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "hex", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Hex", "Binary")]);

    this.element = node;

    return node;
  }
}

class HexToDecimalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜HexToDecimal", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "hex", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Hex", "Decimal")]);

    this.element = node;

    return node;
  }
}

class OctalToDecimalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜OctalToDecimal", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "octal", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Octal", "Decimal")]);

    this.element = node;

    return node;
  }
}

class NormalizeDecimalSeparatorNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜NormDecSeparator", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [createPortsLabels("Value", "Result")]);

    this.element = node;

    return node;
  }
}

class PadBinaryNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜PadBinary", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  getProperties() {
    return {
      binaryLength: this.element.querySelector(".binary-length").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".binary-length").value = properties.binaryLength ?? "8";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "binary", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Binary", "Binary"),
      createTextField("Length", "binary-length", "8", 40)
    ]);

    this.element = node;

    return node;
  }
}

class PadHexadecimalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜PadHex", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  getProperties() {
    return {
      hexLength: this.element.querySelector(".hex-length").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".hex-length").value = properties.hexLength ?? "8";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "hex", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Hex", "Hex"),
      createTextField("Length", "hex-length", "8", 40)
    ]);

    this.element = node;

    return node;
  }
}

class RandomFloatNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜RandomFloat", x, y, NODE_COLORS.MATH_FUNCTIONS, 260);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "start", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "end", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Start", "Result"),
      createPortsLabels("End")
    ]);

    this.element = node;

    return node;
  }
}

class SeedRandomNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜SeedRandom", x, y, NODE_COLORS.MATH_FUNCTIONS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "seed", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Seed", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class RandomFromListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜RandomFromList", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "object", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("List", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class RandomIntegerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜RandomInteger", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "start", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "end", direction: "input", dataType: "integer", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Start", "Result"),
      createPortsLabels("End")
    ]);

    this.element = node;

    return node;
  }
}

class ClampNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Clamp", x, y, NODE_COLORS.MATH_FUNCTIONS, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "min", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "max", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("Min"),
      createPortsLabels("Max")
    ]);

    this.element = node;

    return node;
  }
}

class IsBetweenNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜IsBetween", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  getProperties() {
    return {
      min: this.element.querySelector(".between-min").value,
      max: this.element.querySelector(".between-max").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".between-min").value = properties.min ?? "0";
    this.element.querySelector(".between-max").value = properties.max ?? "100";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "min", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "max", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Min", "between-min", "0", 80),
      createTextField("Max", "between-max", "100", 80)
    ]);

    this.element = node;

    return node;
  }
}

class MathModNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Mod", x, y, NODE_COLORS.MATH_FUNCTIONS, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "divisor", direction: "input", dataType: "integer", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("Divisor")
    ]);

    this.element = node;

    return node;
  }
}

class ModuloRangeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜ModuloBetweenRange", x, y, NODE_COLORS.MATH_FUNCTIONS, 300);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "min", direction: "input", dataType: "integer", style: "top:76px;"},
      {id: this.id, name: "max", direction: "input", dataType: "integer", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("Min"),
      createPortsLabels("Max")
    ]);

    this.element = node;

    return node;
  }
}

class RemapNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Remap", x, y, NODE_COLORS.MATH_FUNCTIONS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "sourceMin", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "sourceMax", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "targetMin", direction: "input", dataType: "decimal", style: "top:136px;"},
      {id: this.id, name: "targetMax", direction: "input", dataType: "decimal", style: "top:166px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("From Min"),
      createPortsLabels("From Max"),
      createPortsLabels("To Min"),
      createPortsLabels("To Max")
    ]);

    this.element = node;

    return node;
  }
}

class WrapNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜Wrap", x, y, NODE_COLORS.MATH_FUNCTIONS, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "min", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "max", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("Min"),
      createPortsLabels("Max")
    ]);

    this.element = node;

    return node;
  }
}

class CalculatePercentageNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜CalcPercentage", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "total", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("Total")
    ]);

    this.element = node;

    return node;
  }
}

class CalculateRatioNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜CalcRatio", x, y, NODE_COLORS.MATH_FUNCTIONS, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "total", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("Total")
    ]);

    this.element = node;

    return node;
  }
}

class RuleOfThreeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜RuleOfThree", x, y, NODE_COLORS.MATH_FUNCTIONS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "c", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B"),
      createPortsLabels("C")
    ]);

    this.element = node;

    return node;
  }
}

class InverseRuleOfThreeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜InverseRuleOfThree", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "c", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B"),
      createPortsLabels("C")
    ]);

    this.element = node;

    return node;
  }
}

class PercentageOfAIsBNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜PercOfAIsB", x, y, NODE_COLORS.MATH_FUNCTIONS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class PercentageOfValueNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜PercentageOfValue", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "percentage", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("%")
    ]);

    this.element = node;

    return node;
  }
}

class VolumeConeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜VolumeCone", x, y, NODE_COLORS.MATH_FUNCTIONS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "radius", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "height", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Radius", "Result"),
      createPortsLabels("Height")
    ]);

    this.element = node;

    return node;
  }
}

class VolumeCubeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜VolumeCube", x, y, NODE_COLORS.MATH_FUNCTIONS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "side", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Side", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class VolumeCylinderNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜VolumeCylinder", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "radius", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "height", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Radius", "Result"),
      createPortsLabels("Height")
    ]);

    this.element = node;

    return node;
  }
}

class VolumeRectangularPrismNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜VolumeRectPrism", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "width", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "height", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "depth", direction: "input", dataType: "decimal", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Width", "Result"),
      createPortsLabels("Height"),
      createPortsLabels("Depth")
    ]);

    this.element = node;

    return node;
  }
}

class VolumeSphereNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜VolumeSphere", x, y, NODE_COLORS.MATH_FUNCTIONS);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "radius", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Radius", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class VolumeSquarePyramidNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("MathF➜VolumeSquarePyramid", x, y, NODE_COLORS.MATH_FUNCTIONS, 270);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "baseSide", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "height", direction: "input", dataType: "decimal", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.MATH_FUNCTIONS, this.title, [
      createPortsLabels("Base", "Result"),
      createPortsLabels("Height")
    ]);

    this.element = node;

    return node;
  }
}