"use strict";

class RandomPreviewPanel {

  constructor(container) {
    this.container = container;
    this.currentFile = null;
    this.history = [];
    this.visible = true;
  }

  open(file) {
    if (!file) {
      this.renderEmpty();
      return;
    }

    this.currentFile = file;
    this.history.push({file: file, date: new Date()});

    this.render();
  }

  clear() {
    this.currentFile = null;
    this.renderEmpty();
  }

  toggle() {
    this.visible = !this.visible;

    if (this.container) {
      this.container.style.display = this.visible ? "" : "none";
    }

    return this.visible;
  }

  render() {
    if (!this.container) {
      return;
    }

    const file = this.currentFile;

    this.container.innerHTML = `
      <div class="preview-header">
        <div class="preview-title">${escapeHtml(file.name || "Unknown file")}</div>
        <div class="preview-path">${escapeHtml(file.path || "/")}</div>
      </div>
      <div class="preview-body">
        <pre>${escapeHtml(generatePreviewText(file))}</pre>
      </div>
      <div class="preview-footer">
        <span>Preview generated at ${new Date().toLocaleTimeString()}</span>
      </div>
    `;
  }

  renderEmpty() {
    if (!this.container) {
      return;
    }

    this.container.innerHTML = `
      <div class="preview-empty">
        <strong>No file selected</strong>
        <p>Select a file from the explorer to preview something here.</p>
      </div>
    `;
  }

  getLastFiles(limit = 5) {
    return this.history.slice(-limit).map(x => x.file);
  }
}

function generatePreviewText(file) {
  const lines = [];

  lines.push("Fake Preview");
  lines.push("============");
  lines.push("");
  lines.push("Name: " + (file.name || "unknown"));
  lines.push("Path: " + (file.path || "/"));
  lines.push("Type: " + detectType(file));
  lines.push("");
  lines.push("Content:");
  lines.push("");

  for (let i = 1; i <= 40; i++) {
    lines.push(String(i).padStart(2, "0") + " | " + createRandomLine(file, i));
  }

  return lines.join("\n");
}

function detectType(file) {
  const name = (file.name || "").toLowerCase();

  if (name.endsWith(".js")) {
    return "JavaScript";
  }

  if (name.endsWith(".json")) {
    return "JSON";
  }

  if (name.endsWith(".html")) {
    return "HTML";
  }

  if (name.endsWith(".css")) {
    return "CSS";
  }

  if (name.includes(".")) {
    return "Unknown file";
  }

  return "Folder or extensionless file";
}

function createRandomLine(file, index) {
  const name = file.name || "file";

  const samples = [
    `const item${index} = "${name.replaceAll('"', "")}";`,
    `console.log("Opening ${name} at line ${index}");`,
    `if (path.includes("${index}")) return true;`,
    `items.push({ id: ${index}, title: "${name}", selected: false });`,
    `await fakeDelay(${index * 3});`,
    `return renderNode("${name}", ${index});`
  ];

  return samples[index % samples.length];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, x => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[x];
  });
}

function fakeDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fakeLoadFolder(path) {
  await fakeDelay(120);

  return {
    path: path,
    loaded: true,
    items: [
      {name: "index.html", folder: false, size: 2048},
      {name: "assets", folder: true, size: 0},
      {name: "readme.md", folder: false, size: 900},
      {name: "random-preview.js", folder: false, size: 4096}
    ]
  };
}

async function loadProducts() {
  try {
    const response = await fetch("php/api_files.php", {method: "GET"});
    const data = await response.json();

    console.log(data);

    return data;
  } catch (ex) {
    console.error("Fetch error:", ex);
    return null;
  }
}

loadProducts();

document.addEventListener("DOMContentLoaded", () => {
  const panel = document.querySelector("[data-random-preview]");

  if (!panel) {
    return;
  }

  const preview = new RandomPreviewPanel(panel);

  preview.open({
    name: "demo-file.js",
    path: "/root/scripts/demo-file.js"
  });

  window.randomPreviewPanel = preview;
});