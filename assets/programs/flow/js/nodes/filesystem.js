class CopyEANImageNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜CopyEANImage", x, y, NODE_COLORS.FILESYSTEM, 240);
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
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("List", "Success"),
      createNumberField("URL Column", "column", 0, 0, "", 80)
    ]);

    this.element = node;

    return node;
  }
}

class CopyFileNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜CopyFile", x, y, NODE_COLORS.FILESYSTEM, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "destination", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("Source", "Success"),
      createPortsLabels("Destination")
    ]);

    this.element = node;

    return node;
  }
}

class CreateDirectoriesNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜CreateDirectory", x, y, NODE_COLORS.FILESYSTEM, 350);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".path"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Success"),
      createTextField("Directory", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class DeleteDirectoryNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜DeleteDirectory", x, y, NODE_COLORS.FILESYSTEM, 230);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("Path", "Success")
    ]);

    this.element = node;

    return node;
  }
}

class DeleteFileNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜DeleteFile", x, y, NODE_COLORS.FILESYSTEM, 310);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".path"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Success"),
      createTextField("File", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class DirectoryExistsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜DirectoryExists", x, y, NODE_COLORS.FILESYSTEM, 350);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".path"},
      {id: this.id, name: "exists", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Exists"),
      createTextField("Directory", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class EANToFolderNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜EANToFolder", x, y, NODE_COLORS.FILESYSTEM, 220);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "ean", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "folder", direction: "output", dataType: "string", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("EAN", "Folder")
    ]);

    this.element = node;

    return node;
  }
}

class CSVFileWriteNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ExportCSV", x, y, NODE_COLORS.FILESYSTEM, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "list", direction: "input", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("List", "Success")
    ]);

    this.element = node;

    return node;
  }
}

class ExtractFilePathComponentsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ExtractFilePath", x, y, NODE_COLORS.FILESYSTEM, 240);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "filename", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "path", direction: "output", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "directories", direction: "output", dataType: "list", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("Filename", "Path"),
      createPortsLabels("", "Directories")
    ]);

    this.element = node;

    return node;
  }
}

class FileExistsNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜FileExists", x, y, NODE_COLORS.FILESYSTEM, 300);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".path"},
      {id: this.id, name: "exists", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Exists"),
      createTextField("File", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class FolderScannerNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜FolderScanner", x, y, NODE_COLORS.FILESYSTEM, 340);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value,
      filter: this.element.querySelector(".filter").value,
      mode: this.element.querySelector(".mode").value,
      recursive: this.element.querySelector(".recursive").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
    this.element.querySelector(".filter").value = properties.filter ?? "*.*";
    this.element.querySelector(".mode").value = properties.mode ?? "Files";
    this.element.querySelector(".recursive").value = properties.recursive ?? "No";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".path"},
      {id: this.id, name: "files", direction: "output", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "count", direction: "output", dataType: "integer", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Files"),
      createPortsLabels("", "Count"),
      createTextField("Folder", "path", "", 220),
      createTextField("Filter", "filter", "*.*", 120),
      createSelectField("Mode", "mode", ["Files", "Directories", "Both"], "Files", 120),
      createSelectField("Recursive", "recursive", ["No", "Yes"], "No", 120)
    ]);

    this.element = node;

    return node;
  }
}

class GetEANTreeListNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜GetEANTreeList", x, y, NODE_COLORS.FILESYSTEM, 260);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "eans", direction: "output", dataType: "list", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "EAN List")
    ]);

    this.element = node;

    return node;
  }
}

class GetFileSizeNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜GetFileSize", x, y, NODE_COLORS.FILESYSTEM, 310);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".path"},
      {id: this.id, name: "size", direction: "output", dataType: "integer", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Size"),
      createTextField("File", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class ListFilesNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ListFiles", x, y, NODE_COLORS.FILESYSTEM, 320);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value,
      filter: this.element.querySelector(".filter").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
    this.element.querySelector(".filter").value = properties.filter ?? "*.*";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".path"},
      {id: this.id, name: "files", direction: "output", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "count", direction: "output", dataType: "integer", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Files"),
      createPortsLabels("", "Count"),
      createTextField("Folder", "path", "", 220),
      createTextField("Filter", "filter", "*.*", 120)
    ]);

    this.element = node;

    return node;
  }
}

class ListFoldersNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ListFolders", x, y, NODE_COLORS.FILESYSTEM, 320);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".path"},
      {id: this.id, name: "folders", direction: "output", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "count", direction: "output", dataType: "integer", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Folders"),
      createPortsLabels("", "Count"),
      createTextField("Folder", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class MoveFileNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜MoveFile", x, y, NODE_COLORS.FILESYSTEM, 200);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "source", direction: "input", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "destination", direction: "input", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("Source", "Success"),
      createPortsLabels("Destination")
    ]);

    this.element = node;

    return node;
  }
}

class ReadFileMetadataNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ReadFileMetadata", x, y, NODE_COLORS.FILESYSTEM, 300);
  }

  getProperties() {
    return {
      path: this.element.querySelector(".path").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".path").value = properties.path ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "path", direction: "input", dataType: "string", style: "top:196px;", hidesField: ".path"},
      {id: this.id, name: "size", direction: "output", dataType: "integer", style: "top:46px;"},
      {id: this.id, name: "created", direction: "output", dataType: "string", style: "top:76px;"},
      {id: this.id, name: "modified", direction: "output", dataType: "string", style: "top:106px;"},
      {id: this.id, name: "extension", direction: "output", dataType: "string", style: "top:136px;"},
      {id: this.id, name: "metadata", direction: "output", dataType: "list", style: "top:166px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Size"),
      createPortsLabels("", "Created"),
      createPortsLabels("", "Modified"),
      createPortsLabels("", "Extension"),
      createPortsLabels("", "Metadata"),
      createTextField("File", "path", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class ReadCSVNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ReadCSVFile", x, y, NODE_COLORS.FILESYSTEM, 350);
  }

  getProperties() {
    return {
      filename: this.element.querySelector(".filename").value,
      delimiter: this.element.querySelector(".delimiter").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".filename").value = properties.filename ?? "";
    this.element.querySelector(".delimiter").value = properties.delimiter ?? ";";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "filename", direction: "input", dataType: "string", style: "top:136px;", hidesField: ".filename"},
      {id: this.id, name: "data", direction: "output", dataType: "list", style: "top:46px;"},
      {id: this.id, name: "rows", direction: "output", dataType: "integer", style: "top:76px;"},
      {id: this.id, name: "columns", direction: "output", dataType: "integer", style: "top:106px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "List"),
      createPortsLabels("", "Rows"),
      createPortsLabels("", "Columns"),
      createRemoteSelectField("File", "filename", "/api/viktr/flow/list_flow_files.php", "", 220),
      createTextField("Delimiter", "delimiter", ";", 80)
    ]);

    this.element = node;

    this.element = node;

    fetch('/api/viktr/flow/get_files.php').then(r => r.json()).then(files => {

      const select = this.element.querySelector('.filename');

      select.innerHTML = '';

      for (const file of files) {
        select.add(new Option(file, file));
      }

    });

    return node;
  }
}

class ReadTextFileNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜ReadTextFile", x, y, NODE_COLORS.FILESYSTEM, 310);
  }

  getProperties() {
    return {
      filename: this.element.querySelector(".filename").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".filename").value = properties.filename ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "filename", direction: "input", dataType: "string", style: "top:106px;", hidesField: ".filename"},
      {id: this.id, name: "text", direction: "output", dataType: "string", style: "top:46px;"},
      {id: this.id, name: "lines", direction: "output", dataType: "list", style: "top:76px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("", "Text"),
      createPortsLabels("", "Lines"),
      createTextField("File", "filename", "", 220)
    ]);

    this.element = node;

    return node;
  }
}

class WriteTextFileNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("FS➜WriteTextFile", x, y, NODE_COLORS.FILESYSTEM, 330);
  }

  getProperties() {
    return {
      filename: this.element.querySelector(".filename").value
    };
  }

  setProperties(properties) {
    this.element.querySelector(".filename").value = properties.filename ?? "";
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id) + createDataPorts([
      {id: this.id, name: "content", direction: "input", dataType: "any", style: "top:46px;"},
      {id: this.id, name: "filename", direction: "input", dataType: "string", style: "top:76px;", hidesField: ".filename"},
      {id: this.id, name: "success", direction: "output", dataType: "boolean", style: "top:46px;"}
    ]) + nodeDisplay(NODE_ICONS.FILESYSTEM, this.title, [
      createPortsLabels("Content", "Success"),
      createTextField("File", "filename", "", 220)
    ]);

    this.element = node;

    return node;
  }
}