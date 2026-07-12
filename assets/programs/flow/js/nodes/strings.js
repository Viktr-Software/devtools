class CapitalizeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜Capitalize", x, y, NODE_COLORS.STRINGS, 180);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class CheckSimilarityNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜CheckSimilarity", x, y, NODE_COLORS.STRINGS, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text1", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "text2", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text 1", "Result"),
      createPortsLabels("Text 2")
    ]);

    this.element = node;

    return node;
  }
}

class CleanCharNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜CleanChar", x, y, NODE_COLORS.STRINGS, 320);
  }

  getProperties() {
    return {
      chars: this.element.querySelector(".chars").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".chars").value = properties.chars ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "chars", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".chars"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createTextField("Chars (|)", "chars", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class CleanHtmlTagsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜CleanHtmlTags", x, y, NODE_COLORS.STRINGS, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class CompressTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜CompressText", x, y, NODE_COLORS.STRINGS, 210);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ConvertFromBase64Node extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ConvertFromBase64", x, y, NODE_COLORS.STRINGS, 290);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Base64", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ConvertFromUnicodeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ConvertFromUnicode", x, y, NODE_COLORS.STRINGS, 290);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Unicode", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ConvertToBase64Node extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ConvertToBase64", x, y, NODE_COLORS.STRINGS, 280);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ConvertToUnicodeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ConvertToUnicode", x, y, NODE_COLORS.STRINGS, 290);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class CountOccurrencesNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜CountOccurrences", x, y, NODE_COLORS.STRINGS, 290);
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
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "search", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createPortsLabels("Search"),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class CountWordsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜CountWords", x, y, NODE_COLORS.STRINGS, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class DecompressTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜DecompressText", x, y, NODE_COLORS.STRINGS, 280);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class DecryptTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜DecryptText", x, y, NODE_COLORS.STRINGS, 210);
  }

  getProperties() {
    return {
      algorithm: this.element.querySelector(".algorithm").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".algorithm").value = properties.algorithm ?? "AES";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "key", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createPortsLabels("Key"),
      createSelectField("Algorithm", "algorithm", ["AES", "DES", "TripleDES"], "AES", 150)
    ]);

    this.element = node;

    return node;
  }
}

class EncryptTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜EncryptText", x, y, NODE_COLORS.STRINGS, 210);
  }

  getProperties() {
    return {
      algorithm: this.element.querySelector(".algorithm").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".algorithm").value = properties.algorithm ?? "AES";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "key", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createPortsLabels("Key"),
      createSelectField("Algorithm", "algorithm", ["AES", "DES", "TripleDES"], "AES", 150)
    ]);

    this.element = node;

    return node;
  }
}

class EnsureUtf8TextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜EnsureUtf8", x, y, NODE_COLORS.STRINGS, 250);
  }

  getProperties() {
    return {
      fixInvalid: this.element.querySelector(".fixInvalid").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".fixInvalid").value = properties.fixInvalid ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Fix Invalid", "fixInvalid", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ExplodeStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ExplodeString", x, y, NODE_COLORS.STRINGS, 250);
  }

  getProperties() {
    return {
      separator: this.element.querySelector(".separator").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".separator").value = properties.separator ?? ",";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "separator", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createPortsLabels("Separator"),
      createTextField("Separator", "separator", ",", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ExtractLettersNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ExtractLetters", x, y, NODE_COLORS.STRINGS, 250);
  }

  getProperties() {
    return {
      uniqueOnly: this.element.querySelector(".uniqueOnly").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".uniqueOnly").value = properties.uniqueOnly ?? "No";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Unique Only", "uniqueOnly", ["No", "Yes"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ExtractNumbersNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ExtractNumbers", x, y, NODE_COLORS.STRINGS, 280);
  }

  getProperties() {
    return {
      uniqueOnly: this.element.querySelector(".uniqueOnly").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".uniqueOnly").value = properties.uniqueOnly ?? "No";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Unique Only", "uniqueOnly", ["No", "Yes"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class FirstLastStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜FirstLastString", x, y, NODE_COLORS.STRINGS, 260);
  }

  getProperties() {
    return {
      separator: this.element.querySelector(".separator").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".separator").value = properties.separator ?? ",";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "separator", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".separator"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createTextField("Separator", "separator", " ", 120)
    ]);

    this.element = node;

    return node;
  }
}

class GetDateTimeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DateTime➜GetDateTime", x, y, NODE_COLORS.STRINGS, 240);
  }

  getProperties() {
    return {
      type: this.element.querySelector(".type").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".type").value = properties.type ?? "DateTime";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "any", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("", "Result"),
      createSelectField("Type", "type", ["Date", "Time", "DateTime"], "DateTime", 150)
    ]);

    this.element = node;

    return node;
  }
}

class GetMonthSizeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DateTime➜GetMonthSize", x, y, NODE_COLORS.STRINGS, 280);
  }

  getProperties() {
    return {
      month: this.element.querySelector(".month").value,
      year: this.element.querySelector(".year").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".month").value = properties.month ?? "1";
    this.element.querySelector(".year").value = properties.year ?? new Date().getFullYear().toString();
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "month", direction: "input", dataType: "integer", style: "top:76px;", hidesField: ".month"},
      {id: this.id, name: "year", direction: "input", dataType: "integer", style: "top:106px;", hidesField: ".year"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATETIME, this.title, [
      createPortsLabels("", "Result"),
      createTextField("Month", "month", "1", 80),
      createTextField("Year", "year", new Date().getFullYear().toString(), 100)
    ]);

    this.element = node;

    return node;
  }
}

class ImplodeStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ImplodeString", x, y, NODE_COLORS.STRINGS, 260);
  }

  getProperties() {
    return {
      separator: this.element.querySelector(".separator").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".separator").value = properties.separator ?? ",";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "separator", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".separator"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("List", "Result"),
      createTextField("Separator", "separator", ",", 120)
    ]);

    this.element = node;

    return node;
  }
}

class IsPalindromeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜IsPalindrome", x, y, NODE_COLORS.STRINGS, 250);
  }

  getProperties() {
    return {
      ignoreCase: this.element.querySelector(".ignoreCase").value,
      ignoreSpaces: this.element.querySelector(".ignoreSpaces").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".ignoreCase").value = properties.ignoreCase ?? "Yes";
    this.element.querySelector(".ignoreSpaces").value = properties.ignoreSpaces ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Ignore Case", "ignoreCase", ["Yes", "No"], "Yes", 120),
      createSelectField("Ignore Spaces", "ignoreSpaces", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class JoinTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜JoinText", x, y, NODE_COLORS.STRINGS, 230);
  }

  getProperties() {
    let value = this.element.querySelector(".separator-value").value;

    switch (value) {
      case "[SPACE]":
        value = " ";
        break;
      case "[TAB]":
        value = "\t";
        break;
      case "[CRLF]":
        value = "\r\n";
        break;
      case "[EMPTY]":
        value = "";
        break;
    }

    return {
      separator: value
    };
  }

  setProperties(properties) {

    let value = properties.separator ?? "";

    switch (value) {
      case " ":
        value = "[SPACE]";
        break;
      case "\t":
        value = "[TAB]";
        break;
      case "\r\n":
        value = "[CRLF]";
        break;
      case "":
        value = "[EMPTY]";
        break;
    }

    this.element.querySelector(".separator-value").value = value;
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text1", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "text2", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "separator", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".separator-value"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text 1", "Result"),
      createPortsLabels("Text 2"),
      createSelectField("Separator", "separator-value", [
        "[SPACE]",
        "[TAB]",
        "[CRLF]",
        ",",
        ";",
        "|",
        "-"
      ], "[SPACE]", 120)
    ]);

    this.element = node;

    return node;
  }
}

class MaximizeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜Maximize", x, y, NODE_COLORS.STRINGS, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class MinimizeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜Minimize", x, y, NODE_COLORS.STRINGS, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class MinutesToSecondsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜MinutesToSeconds", x, y, NODE_COLORS.STRINGS, 280);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "minutes", direction: "input", dataType: "decimal", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Minutes", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class MonthNameToNumberNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DateTime➜MonthNameToNumber", x, y, NODE_COLORS.STRINGS, 320);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "monthName", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Month Name", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class NormalizeSpacesNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜NormalizeSpaces", x, y, NODE_COLORS.STRINGS, 280);
  }

  getProperties() {
    return {
      trim: this.element.querySelector(".trim").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".trim").value = properties.trim ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Trim", "trim", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class RegexExtractNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜RegexExtract", x, y, NODE_COLORS.STRINGS, 310);
  }

  getProperties() {
    return {
      pattern: this.element.querySelector(".pattern").value,
      firstMatchOnly: this.element.querySelector(".firstMatchOnly").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".pattern").value = properties.pattern ?? "";
    this.element.querySelector(".firstMatchOnly").value = properties.firstMatchOnly ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "pattern", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".pattern"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createTextField("Pattern", "pattern", "", 220),
      createSelectField("First Match Only", "firstMatchOnly", ["Yes", "No"], "Yes", 140)
    ]);

    this.element = node;

    return node;
  }
}

class RemoveAccentsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜RemoveAccents", x, y, NODE_COLORS.STRINGS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class RepeatStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜RepeatString", x, y, NODE_COLORS.STRINGS, 240);
  }

  getProperties() {
    return {
      count: this.element.querySelector(".count").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".count").value = properties.count ?? "2";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "count", direction: "input", dataType: "integer", style: "top:76px;", hidesField: ".count"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createTextField("Count", "count", "2", 80)
    ]);

    this.element = node;

    return node;
  }
}

class ReplaceNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜Replace", x, y, NODE_COLORS.STRINGS, 220);
  }

  getProperties() {
    return {
      find: this.element.querySelector(".find").value,
      replaceWith: this.element.querySelector(".replaceWith").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".find").value = properties.find ?? "";
    this.element.querySelector(".replaceWith").value = properties.replaceWith ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "find", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".find"},
      {id: this.id, name: "replaceWith", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".replace-with"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createTextField("Find", "find", "", 120),
      createTextField("Replace", "replaceWith", "", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ReverseStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ReverseString", x, y, NODE_COLORS.STRINGS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class SecondsToHoursNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DateTime➜SecondsToHours", x, y, NODE_COLORS.STRINGS, 290);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "seconds", direction: "input", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Seconds", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class SplitOnLineBreaksNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜SplitOnLineBreaks", x, y, NODE_COLORS.STRINGS, 280);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class StringLengthNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜StringLength", x, y, NODE_COLORS.STRINGS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ToMetaphoneNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ToMetaphone", x, y, NODE_COLORS.STRINGS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class ToSlugNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜ToSlug", x, y, NODE_COLORS.STRINGS, 230);
  }

  getProperties() {
    return {
      lowercase: this.element.querySelector(".lowercase").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".lowercase").value = properties.lowercase ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Lowercase", "lowercase", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class UrlDecodeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜UrlDecode", x, y, NODE_COLORS.STRINGS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class UrlEncodeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜UrlEncode", x, y, NODE_COLORS.STRINGS, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result")
    ]);

    this.element = node;

    return node;
  }
}

class TrimNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("String➜Trim", x, y, NODE_COLORS.STRINGS, 200);
  }

  getProperties() {
    return {
      mode: this.element.querySelector(".mode").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".mode").value = properties.mode ?? "Both";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("Text", "Result"),
      createSelectField("Mode", "mode", ["Both", "Left", "Right"], "Both", 120)
    ]);

    this.element = node;

    return node;
  }
}

class SpecialCharacterNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Constants➜Character", x, y, NODE_COLORS.STRINGS, 230);
  }

  getProperties() {

    let value = this.element.querySelector(".character-value").value;

    switch (value) {
      case "[SPACE]":
        value = " ";
        break;
      case "[TAB]":
        value = "\t";
        break;
      case "[CRLF]":
        value = "\r\n";
        break;
      case "[EMPTY]":
        value = "";
        break;
    }

    return {
      character: value
    };
  }

  setProperties(properties) {

    let value = properties.character ?? "@";

    switch (value) {
      case " ":
        value = "[SPACE]";
        break;
      case "\t":
        value = "[TAB]";
        break;
      case "\r\n":
        value = "[CRLF]";
        break;
      case "":
        value = "[EMPTY]";
        break;
    }

    this.element.querySelector(".character-value").value = value;
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.STRINGS, this.title, [
      createPortsLabels("", "Result"),
      createSelectField("Character", "character-value", [
        "@",
        "#",
        "$",
        "%",
        "&",
        "*",
        "!",
        "?",
        ":",
        ";",
        ".",
        ",",
        "'",
        "\"",
        "`",
        "~",
        "|",
        "\\",
        "/",
        "_",
        "-",
        "+",
        "=",
        "(",
        ")",
        "[",
        "]",
        "{",
        "}",
        "<",
        ">",
        "[SPACE]",
        "[TAB]",
        "[CRLF]",
        "[EMPTY]"
      ], "@", 120)
    ]);

    this.element = node;

    return node;
  }
}