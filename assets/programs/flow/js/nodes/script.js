class ConvertToDateNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜ConvertToDate", x, y, NODE_COLORS.SCRIPT, 320);
  }

  getProperties() {
    return {
      format: this.element.querySelector(".format").value,
      strict: this.element.querySelector(".strict").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".format").value = properties.format ?? "yyyy-MM-dd HH:mm:ss";
    this.element.querySelector(".strict").value = properties.strict ?? "No";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "date", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.SCRIPT, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Format", "format", "yyyy-MM-dd HH:mm:ss", 220),
      createSelectField("Strict", "strict", ["Yes", "No"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ConvertToDecimalNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜ConvertToDecimal", x, y, NODE_COLORS.SCRIPT, 290);
  }

  getProperties() {
    return {
      defaultValue: this.element.querySelector(".defaultValue").value,
      useLocale: this.element.querySelector(".useLocale").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".defaultValue").value = properties.defaultValue ?? "0";
    this.element.querySelector(".useLocale").value = properties.useLocale ?? "Yes";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "decimal", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.SCRIPT, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Default Value", "defaultValue", "0", 120),
      createSelectField("Use Locale", "useLocale", ["Yes", "No"], "Yes", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ConvertToIntegerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜ConvertToInteger", x, y, NODE_COLORS.SCRIPT, 280);
  }

  getProperties() {
    return {
      defaultValue: this.element.querySelector(".defaultValue").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".defaultValue").value = properties.defaultValue ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.SCRIPT, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Default Value", "defaultValue", "0", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ConvertToStringNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜ConvertToString", x, y, NODE_COLORS.SCRIPT, 360);
  }

  getProperties() {
    return {
      defaultValue: this.element.querySelector(".defaultValue").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".defaultValue").value = properties.defaultValue ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "result", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.SCRIPT, this.title, [
      createPortsLabels("Value", "Result"),
      createTextField("Default Value", "defaultValue", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class PhpScriptNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜PHP", x, y, NODE_COLORS.SCRIPT, 700);
  }

  getProperties() {
    return {
      script: this.element.querySelector(".script").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".script").value = properties.script ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "var1", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "var2", direction: "input", dataType: "any", style: "top:76px;"},
      {id: this.id, name: "var3", direction: "input", dataType: "any", style: "top:106px;"},
      {id: this.id, name: "result", direction: "output", dataType: "any", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.SCRIPT, this.title, [
      createPortsLabels("Var1", "Result"),
      createPortsLabels("Var2"),
      createPortsLabels("Var3"),
      createTextAreaField("PHP Script", "script", "", 620, 250)
    ]);

    this.element = node;

    return node;
  }
}

class TerminateProgramNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜TerminateProgram", x, y, NODE_COLORS.SCRIPT, 280);
  }

  getProperties() {
    return {
      exitCode: this.element.querySelector(".exitCode").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".exitCode").value = properties.exitCode ?? "0";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id, true, false) + nodeDisplay(NODE_ICONS.SCRIPT, this.title, [
      createSelectField("Exit Code", "exitCode", ["0", "1"], "0", 120)
    ]);

    this.element = node;

    return node;
  }
}

class IfNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜If", x, y, NODE_COLORS.SCRIPT, 250);
  }

  getProperties() {
    return {
      condition: this.element.querySelector(".if-condition").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".if-condition").value = properties.condition ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOutNamed(this.id, "true", "top:46px") +
            createExecPortOutNamed(this.id, "false", "top:76px") +
            createDataPorts([
              {
                id: this.id,
                name: "condition",
                direction: "input",
                dataType: "string",
                style: "top:106px;",
                hidesField: ".if-condition"
              }
            ]) +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createPortsLabels("", "Then"),
              createPortsLabels("", "Else"),
              createField("Condition", '<input type="text" class="flow-node-input if-condition" value="">')
            ]);

    this.element = node;

    return node;
  }
}

class SwitchNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜Switch", x, y, NODE_COLORS.SCRIPT, 280);
    this.caseCount = 2;
  }

  getProperties() {

    const values = [];

    this.element.querySelectorAll(".switch-case-value").forEach(x => {
      values.push(x.value);
    });

    return {
      cases: this.caseCount,
      values
    };
  }

  setProperties(properties) {
    this.caseCount = parseInt(properties.cases ?? 2, 10);
    this.values = properties.values || [];
  }

  render() {

    const node = this.createElement();

    const startY = 76;
    const rowHeight = 30;

    let ports = createExecPortIn(this.id);
    let labels = [];

    ports += createDataPorts([
      {id: this.id, name: "value", direction: "input", dataType: "any", style: "top:46px;"}
    ]);

    labels.push(createPortsLabels("Value", ""));

    const values = this.values || [];

    for (let i = 0; i < this.caseCount; i++) {

      const y = startY + (i * rowHeight);

      ports += createExecPortOutNamed(this.id, `case_${i}`, `top:${y}px;`);

      labels.push(`
        <div class="switch-case-row" data-case-index="${i}">
          <div style="position:absolute;left:10px;right:28px;top:${y}px;height:24px;display:flex;align-items:center;gap:6px;">
            <label style="width:55px;margin:0;">Case ${i + 1}</label>
            <input type="text" class="flow-node-input switch-case-value" value="${values[i] ?? ""}" style="flex:1;">
          </div>
        </div>
      `);
    }

    const defaultY = startY + (this.caseCount * rowHeight);

    ports += createExecPortOutNamed(this.id, "default", `top:${defaultY}px;`);

    labels.push(`
      <div class="switch-default-label">
        <div style="position:absolute;right:28px;top:${defaultY}px;height:24px;display:flex;align-items:center;">
          <span class="flow-port-output">Default</span>
        </div>
      </div>
    `);

    labels.push(`
      <div>
        <div style="position:absolute;right:8px;top:40px;z-index:100;">
          <button type="button" class="btn btn-success btn-sm switch-add-case">
            <i class="fa-duotone fa-plus"></i>
          </button>
        </div>
      </div>
    `);

    node.innerHTML = ports + nodeDisplay(NODE_ICONS.LOGIC, this.title, labels);

    node.style.height = (120 + (this.caseCount * rowHeight)) + "px";

    this.element = node;

    const addButton = node.querySelector(".switch-add-case");

    addButton?.addEventListener("mousedown", e => {

      e.preventDefault();
      e.stopPropagation();

      pushUndo();

      this.caseCount++;

      const index = this.caseCount - 1;
      const y = startY + (index * rowHeight);

      this.element.insertAdjacentHTML(
              "afterbegin",
              createExecPortOutNamed(this.id, `case_${index}`, `top:${y}px;`)
              );

      const body = this.element.querySelector(".flow-node-body");

      const wrapper = document.createElement("div");

      wrapper.className = "flow-node-field";
      wrapper.style.minHeight = "30px";

      wrapper.innerHTML = `
        <div class="switch-case-row" data-case-index="${index}">
          <div style="position:absolute;left:10px;right:28px;top:${y}px;height:24px;display:flex;align-items:center;gap:6px;">
            <label style="width:55px;margin:0;">Case ${index + 1}</label>
            <input type="text" class="flow-node-input switch-case-value" style="flex:1;">
          </div>
        </div>
      `;

      const defaultField = body.querySelector(".switch-default-label")?.closest(".flow-node-field");

      if (defaultField) {
        body.insertBefore(wrapper, defaultField);
      } else {
        body.appendChild(wrapper);
      }

      const defaultPort = this.element.querySelector(`[data-port-id="${this.id}_default_out"]`);

      if (defaultPort) {
        defaultPort.style.top = (startY + (this.caseCount * rowHeight)) + "px";
      }

      const defaultLabel = body.querySelector(".switch-default-label div");

      if (defaultLabel) {
        defaultLabel.style.top = (startY + (this.caseCount * rowHeight)) + "px";
      }

      this.element.style.height = (120 + (this.caseCount * rowHeight)) + "px";

      redrawConnections();
    });

    return node;
  }
}

class RepeatUntilNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Repeat .. Until", x, y, NODE_COLORS.SCRIPT, 280);
  }

  getProperties() {
    return {
      condition: this.element.querySelector(".repeat-condition").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".repeat-condition").value = properties.condition ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id, "top:46px") +
            createExecPortOutNamed(this.id, "loop_start", "top:76px") +
            createDataPorts([
              {id: this.id, name: "condition", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".repeat-condition"}
            ]) +
            createExecPortInNamed(this.id, "loop_end", "top:136px") +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createPortsLabels("", "Completed"),
              createPortsLabels("", "Loop Start"),
              createField("Condition", '<input type="text" class="flow-node-input repeat-condition" value="">'),
              createPortsLabels("Loop End", "")
            ]);

    this.element = node;

    return node;
  }
}

class WhileDoNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜While .. Do", x, y, NODE_COLORS.SCRIPT, 280);
  }

  getProperties() {
    return {
      condition: this.element.querySelector(".repeat-condition").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".repeat-condition").value = properties.condition ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id, "top:46px") +
            createExecPortOutNamed(this.id, "loop_start", "top:76px") +
            createDataPorts([
              {id: this.id, name: "condition", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".repeat-condition"}
            ]) +
            createExecPortInNamed(this.id, "loop_end", "top:136px") +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createPortsLabels("", "Completed"),
              createPortsLabels("", "Loop Start"),
              createField("Condition", '<input type="text" class="flow-node-input repeat-condition" value="">'),
              createPortsLabels("Loop End", "")
            ]);

    this.element = node;

    return node;
  }
}

class EndLoopNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Logic➜End Loop", x, y, NODE_COLORS.SCRIPT, 250);
  }

  render() {

    const node = this.createElement();

    let ports = "";

    ports += createExecPortOutInverted(this.id);
    ports += createExecPortInInverted(this.id);

    node.innerHTML = `
      ${ports}
      <div class="flow-node-header">${this.title}</div>
      <div style="padding:20px;text-align:center;color:#ccc;font-size:12px;font-weight:bold">
        End Loop
      </div>
    `;

    this.element = node;

    return node;
  }

}

class ForToDoNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜For..To..Do", x, y, NODE_COLORS.SCRIPT, 300);
  }

  getProperties() {
    return {
      from: this.element.querySelector(".for-from").value,
      to: this.element.querySelector(".for-to").value,
      step: this.element.querySelector(".for-step").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".for-from").value = properties.from ?? "0";
    this.element.querySelector(".for-to").value = properties.to ?? "10";
    this.element.querySelector(".for-step").value = properties.step ?? "1";
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id, "top:46px") +
            createExecPortOutNamed(this.id, "loop_start", "top:76px") +
            createExecPortInNamed(this.id, "loop_end", "top:196px") +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createPortsLabels("", "Completed"),
              createPortsLabels("", "Loop Start"),
              createField("From", '<input type="text" class="flow-node-input for-from" value="0">'),
              createField("To", '<input type="text" class="flow-node-input for-to" value="10">'),
              createField("Step", '<input type="text" class="flow-node-input for-step" value="1">'),
              createPortsLabels("Loop End", "")
            ]);

    this.element = node;

    return node;
  }
}

class TryCatchFinallyNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Try Catch Finally", x, y, NODE_COLORS.SCRIPT, 320);
  }

  getProperties() {
    return {};
  }

  setProperties(properties) {
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id) +
            createExecPortOutNamed(this.id, "try_start", "top:46px") +
            createExecPortInNamed(this.id, "try_end", "top:76px") +
            createExecPortOutNamed(this.id, "catch_start", "top:106px") +
            createExecPortInNamed(this.id, "catch_end", "top:136px") +
            createExecPortOutNamed(this.id, "finally_start", "top:166px") +
            createExecPortInNamed(this.id, "finally_end", "top:196px") +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createPortsLabels("", "Try Start"),
              createPortsLabels("Try End", ""),
              createPortsLabels("", "Catch Start"),
              createPortsLabels("Catch End", ""),
              createPortsLabels("", "Finally Start"),
              createPortsLabels("Finally End", "")
            ]);

    this.element = node;

    return node;
  }
}

class BreakNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Break", x, y, NODE_COLORS.SCRIPT, 200);
  }

  getProperties() {
    return {};
  }

  setProperties(properties) {
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id) +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [], false);

    this.element = node;

    return node;
  }
}

class ContinueNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Continue", x, y, NODE_COLORS.SCRIPT, 220);
  }

  getProperties() {
    return {};
  }

  setProperties(properties) {
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id) +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [], false);

    this.element = node;

    return node;
  }
}

class ThrowExceptionNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Throw Exception", x, y, NODE_COLORS.SCRIPT, 270);
  }

  getProperties() {
    return {
      message: this.element.querySelector(".exception-message").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".exception-message").value = properties.message ?? "Exception raised by flow";
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id) +
            createDataPorts([
              {id: this.id, name: "message", direction: "input", dataType: "string", style: "top:46px;", hidesField: ".exception-message"}
            ]) +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createField("Message", '<input type="text" class="flow-node-input exception-message" value="Exception raised by flow">')
            ]);

    this.element = node;

    return node;
  }
}

class GetExceptionMessageNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Script➜Exception Message", x, y, NODE_COLORS.SCRIPT, 290);
  }

  render() {

    const node = this.createElement();

    node.innerHTML =
            createExecPortIn(this.id) +
            createExecPortOut(this.id) +
            createDataPorts([
              {id: this.id, name: "message", direction: "output", dataType: "string", style: "top:46px;"}
            ]) +
            nodeDisplay(NODE_ICONS.LOGIC, this.title, [
              createPortsLabels("", "Message")
            ]);

    this.element = node;

    return node;
  }
}