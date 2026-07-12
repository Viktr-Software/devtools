class EchoTextNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜EchoText", x, y, NODE_COLORS.IO, 230);
  }

  getProperties() {
    return {
      value: this.element.querySelector(".flow-node-input").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".flow-node-input").value = properties.value ?? "";
  }

  render() {
    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: 'value', dataType: 'any', hidesField: ".flow-node-input"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createField('Value', '<input type="text" class="flow-node-input" placeholder="">')
    ]);

    this.element = node;
    node.style.setProperty("--node-color", this.color);

    return node;
  }
}

class ConfirmationDialogNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜ConfirmationDialog", x, y, NODE_COLORS.IO, 340);
  }

  getProperties() {
    return {
      title: this.element.querySelector(".title").value,
      style: this.element.querySelector(".style").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".title").value = properties.title ?? "Confirmation";
    this.element.querySelector(".style").value = properties.style ?? "Question";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "message", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("Message", "Result"),
      createTextField("Title", "title", "Confirmation", 220),
      createSelectField("Style", "style", ["Question", "Warning", "Error", "Information"], "Question", 150)
    ]);

    this.element = node;

    return node;
  }
}

class DatePickerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜DatePicker", x, y, NODE_COLORS.IO, 340);
  }

  getProperties() {
    return {
      title: this.element.querySelector(".title").value,
      defaultDate: this.element.querySelector(".defaultDate").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".title").value = properties.title ?? "Select Date";
    this.element.querySelector(".defaultDate").value = properties.defaultDate ?? "Today";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "date", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("", "Date"),
      createTextField("Title", "title", "Select Date", 220),
      createTextField("Default", "defaultDate", "Today", 140)
    ]);

    this.element = node;

    return node;
  }
}

class DateTimePickerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜DateTimePicker", x, y, NODE_COLORS.IO, 330);
  }

  getProperties() {
    return {
      title: this.element.querySelector(".title").value,
      defaultDateTime: this.element.querySelector(".defaultDateTime").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".title").value = properties.title ?? "Select Date & Time";
    this.element.querySelector(".defaultDateTime").value = properties.defaultDateTime ?? "Now";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "datetime", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("", "DateTime"),
      createTextField("Title", "title", "Select Date & Time", 220),
      createTextField("Default", "defaultDateTime", "Now", 180)
    ]);

    this.element = node;

    return node;
  }
}

class DelayNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜Delay", x, y, NODE_COLORS.IO, 260);
  }

  getProperties() {
    return {
      milliseconds: this.element.querySelector(".milliseconds").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".milliseconds").value = properties.milliseconds ?? "1000";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "milliseconds", direction: "input", dataType: "integer", style: "top:46px;", hidesField: ".milliseconds"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createTextField("Milliseconds", "milliseconds", "1000", 120)
    ]);

    this.element = node;

    return node;
  }
}

class EchoListFormattedNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜EchoFormattedList", x, y, NODE_COLORS.IO, 260);
  }

  getProperties() {
    return {
      maxWidth: this.element.querySelector(".maxWidth").value,
      headers: this.element.querySelector(".headers").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".maxWidth").value = properties.maxWidth ?? "120";
    this.element.querySelector(".headers").value = properties.headers ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("List"),
      createNumberField("Max Width", "maxWidth", 120, 40, "", 80),
      createSelectField("Headers", "headers", ["Yes", "No"], "Yes", 100)
    ]);

    this.element = node;

    return node;
  }
}

class EchoListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜EchoList", x, y, NODE_COLORS.IO, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("List")
    ]);

    this.element = node;

    return node;
  }
}

class InputBoxNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜InputBox", x, y, NODE_COLORS.IO, 330);
  }

  getProperties() {
    return {
      title: this.element.querySelector(".title").value,
      prompt: this.element.querySelector(".prompt").value,
      defaultValue: this.element.querySelector(".defaultValue").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".title").value = properties.title ?? "Input Required";
    this.element.querySelector(".prompt").value = properties.prompt ?? "";
    this.element.querySelector(".defaultValue").value = properties.defaultValue ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("", "Value"),
      createTextField("Title", "title", "Input Required", 220),
      createTextField("Prompt", "prompt", "", 220),
      createTextField("Default", "defaultValue", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class MessageBoxNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜MessageBox", x, y, NODE_COLORS.IO, 350);
  }

  getProperties() {
    return {
      title: this.element.querySelector(".title").value,
      message: this.element.querySelector(".message").value,
      style: this.element.querySelector(".style").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".title").value = properties.title ?? "Message";
    this.element.querySelector(".message").value = properties.message ?? "";
    this.element.querySelector(".style").value = properties.style ?? "Information";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "title", direction: "input", dataType: "string", style: "top:46px;", hidesField: ".title"},
      {id: this.id, name: "message", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".message"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createTextField("Title", "title", "Message", 220),
      createTextField("Message", "message", "", 220),
      createSelectField("Style", "style", ["Information", "Success", "Warning", "Error", "Question"], "Information", 150)
    ]);

    this.element = node;

    return node;
  }
}

class MessageBoxBooleanNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜MessageBoxBoolean", x, y, NODE_COLORS.IO, 380);
  }

  getProperties() {
    return {
      trueMessage: this.element.querySelector(".trueMessage").value,
      falseMessage: this.element.querySelector(".falseMessage").value,
      title: this.element.querySelector(".title").value,
      style: this.element.querySelector(".style").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".trueMessage").value = properties.trueMessage ?? "";
    this.element.querySelector(".falseMessage").value = properties.falseMessage ?? "";
    this.element.querySelector(".title").value = properties.title ?? "Message";
    this.element.querySelector(".style").value = properties.style ?? "Information";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "boolean", style: "top:46px;"},
      {id: this.id, name: "trueMessage", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".trueMessage"},
      {id: this.id, name: "falseMessage", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".falseMessage"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("Value"),
      createTextField("True Message", "trueMessage", "", 220),
      createTextField("False Message", "falseMessage", "", 220),
      createTextField("Title", "title", "Message", 220),
      createSelectField("Style", "style", ["Information", "Success", "Warning", "Error", "Question"], "Information", 150)
    ]);

    this.element = node;

    return node;
  }
}

class TextBlockToListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜TextBlockToList", x, y, NODE_COLORS.IO, 290);
  }

  getProperties() {
    return {
      delimiter: this.element.querySelector(".delimiter").value,
      removeEmpty: this.element.querySelector(".removeEmpty").value,
      trim: this.element.querySelector(".trim").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".delimiter").value = properties.delimiter ?? "\n";
    this.element.querySelector(".removeEmpty").value = properties.removeEmpty ?? "Yes";
    this.element.querySelector(".trim").value = properties.trim ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "list", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("Text", "List"),
      createTextField("Delimiter", "delimiter", "\n", 120),
      createSelectField("Remove Empty", "removeEmpty", ["Yes", "No"], "Yes", 120),
      createSelectField("Trim", "trim", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class TextLineNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜TextLine", x, y, NODE_COLORS.IO, 310);
  }

  getProperties() {
    return {
      text: this.element.querySelector(".text").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".text").value = properties.text ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "text", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createTextField("Text", "text", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class TimePickerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜TimePicker", x, y, NODE_COLORS.IO, 330);
  }

  getProperties() {
    return {
      title: this.element.querySelector(".title").value,
      defaultTime: this.element.querySelector(".defaultTime").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".title").value = properties.title ?? "Select Time";
    this.element.querySelector(".defaultTime").value = properties.defaultTime ?? "now";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "time", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createTextField("Title", "title", "Select Time", 220),
      createTextField("Default", "defaultTime", "now", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ButtonNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("IO➜Button", x, y, NODE_COLORS.IO, 350);
  }

  getProperties() {
    return {
      caption: this.element.querySelector(".caption").value,
      value: this.element.querySelector(".value").value,
      style: this.element.querySelector(".style").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".caption").value = properties.caption ?? "Submit";
    this.element.querySelector(".value").value = properties.value ?? "submit";
    this.element.querySelector(".style").value = properties.style ?? "Primary";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "caption", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "value", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.IO, this.title, [
      createPortsLabels("", "Value"),
      createTextField("Caption", "caption", "Submit", 220),
      createTextField("Value", "value", "submit", 120),
      createSelectField("Style", "style", ["Primary", "Success", "Warning", "Danger", "Secondary"], "Primary", 140)
    ]);

    this.element = node;

    return node;
  }
}