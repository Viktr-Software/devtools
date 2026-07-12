class CheckDatabaseConnectionNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DB➜CheckConnection", x, y, NODE_COLORS.DATABASE, 250);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "connection", direction: "input", dataType: "database", style: "top:46px;"},
      {id: this.id, name: "connected", direction: "output", dataType: "boolean", style: "top:46px;"},
      {id: this.id, name: "error", direction: "output", dataType: "string", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.DATABASE, this.title, [
      createPortsLabels("Connection", "Connected"),
      createPortsLabels("", "Error")
    ]);

    this.element = node;

    return node;
  }
}

class DatabaseConnectionNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DB➜Connection", x, y, NODE_COLORS.DATABASE, 400);
  }

  getProperties() {
    return {
      host: this.element.querySelector(".host").value,
      username: this.element.querySelector(".username").value,
      password: this.element.querySelector(".password").value,
      port: this.element.querySelector(".port").value,
      catalog: this.element.querySelector(".catalog").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".host").value = properties.host ?? "localhost";
    this.element.querySelector(".username").value = properties.username ?? "root";
    this.element.querySelector(".password").value = properties.password ?? "";
    this.element.querySelector(".port").value = properties.port ?? "3306";
    this.element.querySelector(".catalog").value = properties.catalog ?? "products";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "connection", direction: "output", dataType: "database", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATABASE, this.title, [
      createPortsLabels("", "Connection"),
      createTextField("Host", "host", "localhost", 220),
      createTextField("Username", "username", "root", 220),
      createTextField("Password", "password", "", 220),
      createNumberField("Port", "port", 3306, 1, 65535, 220),
      createTextField("Catalog", "catalog", "products", 220)
    ]);

    this.element = node;

    return node;
  }
}

class SetDatabaseTimeoutNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Database➜SetConnectionTimeout", x, y, NODE_COLORS.DATABASE, 330);
  }

  getProperties() {
    return {
      timeout: this.element.querySelector(".db-timeout").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".db-timeout").value = properties.timeout ?? "60";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + nodeDisplay(NODE_ICONS.DATABASE, this.title, [
      createField("Seconds", '<input type="number" min="1" value="60" class="flow-node-input db-timeout">')
    ]);

    this.element = node;

    return node;
  }
}

class TableCountRowsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DB➜TableCountRows", x, y, NODE_COLORS.DATABASE, 270);
  }

  getProperties() {
    return {
      tableName: this.element.querySelector(".tableName").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".tableName").value = properties.tableName ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "connection", direction: "input", dataType: "database", style: "top:46px;"},
      {id: this.id, name: "tableName", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".tableName"},
      {id: this.id, name: "count", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATABASE, this.title, [
      createPortsLabels("Connection", "Count"),
      createTextField("Table", "tableName", "", 180)
    ]);

    this.element = node;

    return node;
  }
}

class ValidateConnectionNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("DB➜ValidateConnection", x, y, NODE_COLORS.DATABASE, 260);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "connection", direction: "input", dataType: "database", style: "top:46px;"},
      {id: this.id, name: "connection", direction: "output", dataType: "database", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.DATABASE, this.title, [
      createPortsLabels("Connection", "Connection")
    ]);

    this.element = node;

    return node;
  }
}