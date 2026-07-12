class CompareNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜Compare", x, y, NODE_COLORS.LOGIC, 240);
  }

  getProperties() {
    return {
      operator: this.element.querySelector(".operator").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".operator").value = properties.operator ?? "=";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "any", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B"),
      createSelectField("Operator", "operator", ["=", "<>", ">", "<", ">=", "<="], "=", 100)
    ]);

    this.element = node;

    return node;
  }
}

class ContainsAnyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜ContainsAny", x, y, NODE_COLORS.LOGIC, 260);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "values", direction: "input", dataType: "list", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result"),
      createPortsLabels("Values"),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class EndsWithAnyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜EndsWithAny", x, y, NODE_COLORS.LOGIC, 360);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "values", direction: "input", dataType: "list", style: "top:76px;", hidesField: ".values"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result"),
      createTextField("Values", "values", ".jpg|.png|.gif", 220, 80),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class HasCharNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜HasChar", x, y, NODE_COLORS.LOGIC, 260);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result"),
      createTextField("Character", "character", "", 80),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class HasDigitsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜HasDigits", x, y, NODE_COLORS.LOGIC, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class HasNonLetterCharsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜HasNonLetterChars", x, y, NODE_COLORS.LOGIC, 280);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class HasWhiteSpaceNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜HasWhiteSpace", x, y, NODE_COLORS.LOGIC, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsBooleanNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsBoolean", x, y, NODE_COLORS.LOGIC, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsDateNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsDate", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsEmailNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsEmail", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsEmptyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsEmpty", x, y, NODE_COLORS.LOGIC, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsEqualNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsEqual", x, y, NODE_COLORS.LOGIC, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "any", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class IsGuidNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsGuid", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsHexadecimalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsHexadecimal", x, y, NODE_COLORS.LOGIC, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsInListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsInList", x, y, NODE_COLORS.LOGIC, 270);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result"),
      createPortsLabels("List"),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class IsLowerCaseNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsLowerCase", x, y, NODE_COLORS.LOGIC, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsNotEqualNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsNotEqual", x, y, NODE_COLORS.LOGIC, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "a", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "b", direction: "input", dataType: "any", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("A", "Result"),
      createPortsLabels("B")
    ]);

    this.element = node;

    return node;
  }
}

class IsNullNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsNull", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsNumericNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsNumeric", x, y, NODE_COLORS.LOGIC, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsOctalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsOctal", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsPatternValidNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsPatternValid", x, y, NODE_COLORS.LOGIC, 370);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Pattern", "pattern", "", 220),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class IsPrimeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsPrime", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsUpperCaseNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsUpperCase", x, y, NODE_COLORS.LOGIC, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsUrlNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsUrl", x, y, NODE_COLORS.LOGIC, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsValidBinaryNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsValidBinary", x, y, NODE_COLORS.LOGIC, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsValidJsonNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsValidJson", x, y, NODE_COLORS.LOGIC, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class IsValidXmlNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜IsValidXml", x, y, NODE_COLORS.LOGIC, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class NegateBooleanNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜NegateBoolean", x, y, NODE_COLORS.LOGIC, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "boolean", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class RandomBooleanNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜RandomBoolean", x, y, NODE_COLORS.LOGIC, 260);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class RegexMatchNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜RegexMatch", x, y, NODE_COLORS.LOGIC, 370);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Pattern", "pattern", "", 220),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class StartsWithAnyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜StartsWithAny", x, y, NODE_COLORS.LOGIC, 360);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.LOGIC, this.title, [
      createPortsLabels("Source", "Result"),
      createTextField("Values", "values", "", 220, 80),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}