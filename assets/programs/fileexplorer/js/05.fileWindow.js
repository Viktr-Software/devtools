async function openTextFileEditor(path) {
  path = normalizeFolderPath(path);

  const existing = findFileWindowByPath(path);

  if (existing) {
    if (existing.minimized && existing.iconElement) {
      bringFolderToFront(existing.iconElement);
      return existing;
    }

    bringFolderToFront(existing.element);
    existing.editor.focus();
    return existing;
  }

  const fileName = getFileNameFromPath(path);

  Swal.fire({
    ...getSwalDarkOptions(),
    title: "Loading file...",
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  try {
    const response = await fetch("/assets/programs/fileexplorer/php/load_text_file.php", {method: "POST", body: new URLSearchParams({path: path})});
    const data = await response.json();

    Swal.close();

    if (!data.success) {
      await showWarning("Cannot open file", data.message);
      return null;
    }

    const win = new FileEditorWindow(path, data.content);

    bringFolderToFront(win.element);
    win.editor.focus();

    return win;

  } catch (ex) {
    Swal.close();
    await showError("Error", ex.message);
    return null;
  }
}

function setViewportZoomTo100AroundMouse(e = null) {
  if (viewportZoom === 1) {
    return;
  }

  const rect = viewportContainer.getBoundingClientRect();

  const mouseX = e ? e.clientX - rect.left : viewportContainer.clientWidth / 2;
  const mouseY = e ? e.clientY - rect.top : viewportContainer.clientHeight / 2;

  const worldX = (mouseX - viewportX) / viewportZoom;
  const worldY = (mouseY - viewportY) / viewportZoom;

  viewportZoom = 1;

  viewportX = mouseX - worldX * viewportZoom;
  viewportY = mouseY - worldY * viewportZoom;

  updateViewport();
}

function getNextFileIconPosition() {
  const visibleLeft = (-viewportX) / viewportZoom;
  const visibleTop = (-viewportY) / viewportZoom;
  const visibleBottom = visibleTop + viewportContainer.clientHeight / viewportZoom;

  const margin = 18;
  const iconWidth = 110;
  const iconHeight = 105;
  const gap = 12;

  let x = visibleLeft + margin;
  let y = visibleBottom - iconHeight - margin;

  const icons = Array.from(document.querySelectorAll(".file-icon,.folder-icon"));

  while (icons.some(icon => Math.abs(icon.offsetLeft - x) < iconWidth && Math.abs(icon.offsetTop - y) < iconHeight)) {
    x += iconWidth + gap;
  }

  return {x: x, y: y};
}

function getFileWindowContent(fileWindow) {
  if (!fileWindow) {
    return "";
  }

  if (fileWindow.editor) {
    return fileWindow.editor.getValue();
  }

  return fileWindow.content || "";
}

function getFileExtension(path) {
  const name = getFileNameFromPath(path || "");
  const index = name.lastIndexOf(".");

  if (index === -1) {
    return "";
  }

  return name.substring(index + 1).toLowerCase();
}

function cleanDependencyUrl(value) {
  if (!value) {
    return "";
  }

  value = value.trim();

  value = value.replace(/^['"`]+|['"`]+$/g, "");
  value = value.split("#")[0];
  value = value.split("?")[0];

  if (value === "" || value.startsWith("http://") || value.startsWith("https://") || value.startsWith("//") || value.startsWith("data:") || value.startsWith("mailto:") || value.startsWith("tel:")) {
    return "";
  }

  return value;
}

function normalizeDependencyPath(path) {
  path = normalizeFolderPath(path || "");
  path = path.replace(/\/+/g, "/");
  path = stripLeadingDotSlash(path);

  const parts = [];

  path.split("/").forEach(part => {
    if (part === "" || part === ".") {
      return;
    }

    if (part === "..") {
      parts.pop();
      return;
    }

    parts.push(part);
  });

  return parts.join("/");
}

function getFolderPathFromFile(path) {
  path = normalizeFolderPath(path || "");

  const index = path.lastIndexOf("/");

  if (index === -1) {
    return "";
  }

  return path.substring(0, index);
}

function resolveDependencyPath(baseFilePath, dependency) {
  dependency = cleanDependencyUrl(dependency);

  if (dependency === "") {
    return "";
  }

  if (dependency.startsWith("/")) {
    return normalizeDependencyPath(dependency.substring(1));
  }

  const baseFolder = getFolderPathFromFile(baseFilePath);

  if (baseFolder === "") {
    return normalizeDependencyPath(dependency);
  }

  return normalizeDependencyPath(baseFolder + "/" + dependency);
}

function stripLeadingDotSlash(path) {
  path = normalizeFolderPath(path || "");
  while (path.startsWith("./")) {
    path = path.substring(2);
  }
  return path;
}

function resolveDependencyPathFromProjectRoot(dependency) {
  dependency = cleanDependencyUrl(dependency);

  if (dependency === "") {
    return "";
  }

  dependency = stripLeadingDotSlash(dependency);

  if (dependency.startsWith("/")) {
    dependency = dependency.substring(1);
  }

  return normalizeDependencyPath(dependency);
}

function extractFileDependencies(fileWindow) {
  const content = getFileWindowContent(fileWindow);
  const ext = getFileExtension(fileWindow.path);
  const dependencies = [];

  function add(value, fromProjectRoot = false) {
    value = fromProjectRoot ? resolveDependencyPathFromProjectRoot(value) : resolveDependencyPath(fileWindow.path, value);

    if (value !== "" && normalizeDependencyPath(value) !== normalizeDependencyPath(fileWindow.path) && !dependencies.includes(value)) {
      dependencies.push(value);
  }
  }

  let match;

  if (["html", "htm", "php"].includes(ext)) {
    const linkRegex = /<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
    const scriptRegex = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
    const imgRegex = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;

    while ((match = linkRegex.exec(content)) !== null) {
      add(match[1]);
    }

    while ((match = scriptRegex.exec(content)) !== null) {
      add(match[1]);
    }

    while ((match = imgRegex.exec(content)) !== null) {
      add(match[1]);
    }
  }

  if (["php"].includes(ext)) {
    const phpIncludeRegex = /\b(?:require|require_once|include|include_once)\s*\(?\s*["']([^"']+)["']\s*\)?/gi;

    while ((match = phpIncludeRegex.exec(content)) !== null) {
      add(match[1]);
    }
  }

  if (["js", "mjs", "ts"].includes(ext)) {
    const importRegex = /\bimport\b(?:[\s\S]*?\bfrom\s*)?["']([^"']+)["']/gi;
    const dynamicImportRegex = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/gi;
    const fetchRegex = /\bfetch\s*\(\s*["']([^"']+)["']/gi;
    const ajaxUrlRegex = /\burl\s*:\s*["']([^"']+)["']/gi;

    while ((match = importRegex.exec(content)) !== null) {
      add(match[1]);
    }

    while ((match = dynamicImportRegex.exec(content)) !== null) {
      add(match[1]);
    }

    while ((match = fetchRegex.exec(content)) !== null) {
      add(match[1], true);
    }

    while ((match = ajaxUrlRegex.exec(content)) !== null) {
      add(match[1], true);
    }
  }

  if (["css"].includes(ext)) {
    const importCssRegex = /@import\s+(?:url\()?["']?([^"')]+)["']?\)?/gi;
    const urlRegex = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;

    while ((match = importCssRegex.exec(content)) !== null) {
      add(match[1]);
    }

    while ((match = urlRegex.exec(content)) !== null) {
      add(match[1]);
    }
  }

  return dependencies;
}

function findOpenMinimizedFileByPath(path) {
  path = normalizeDependencyPath(path);
  const fileName = getFileNameFromPath(path);

  return openFileWindows.find(x => {
    if (!x.minimized || !x.iconElement) {
      return false;
    }

    const openPath = normalizeDependencyPath(x.path);
    const openFileName = getFileNameFromPath(openPath);

    return openPath === path || openPath.endsWith("/" + path) || openFileName === fileName;
  }) || null;
}

function getIconCenter(icon) {
  return {
    x: icon.offsetLeft + icon.offsetWidth / 2,
    y: icon.offsetTop + icon.offsetHeight / 2
  };
}

function createDependencyPathData(from, to) {
  const dx = Math.abs(to.x - from.x);
  const offset = Math.max(70, dx * .45);

  const c1x = from.x + (to.x >= from.x ? offset : -offset);
  const c2x = to.x - (to.x >= from.x ? offset : -offset);

  return `M ${from.x} ${from.y} C ${c1x} ${from.y}, ${c2x} ${to.y}, ${to.x} ${to.y}`;
}

function drawFileDependencyLine(svg, fromIcon, toIcon, sourcePath, targetPath) {
  const from = getIconCenter(fromIcon);
  const to = getIconCenter(toIcon);
  const d = createDependencyPathData(from, to);

  const shadow = document.createElementNS("http://www.w3.org/2000/svg", "path");
  shadow.classList.add("file-dependency-line-shadow");
  shadow.dataset.dependencyLine = "1";
  shadow.dataset.source = sourcePath;
  shadow.dataset.target = targetPath;
  shadow.setAttribute("d", d);

  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.classList.add("file-dependency-line");
  line.dataset.dependencyLine = "1";
  line.dataset.source = sourcePath;
  line.dataset.target = targetPath;
  line.setAttribute("d", d);

  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  dot.classList.add("file-dependency-dot");
  dot.dataset.dependencyLine = "1";
  dot.dataset.source = sourcePath;
  dot.dataset.target = targetPath;
  dot.setAttribute("cx", to.x);
  dot.setAttribute("cy", to.y);
  dot.setAttribute("r", "4");

  svg.appendChild(shadow);
  svg.appendChild(line);
  svg.appendChild(dot);
}

function clearFileDependencyLines() {
  document.querySelectorAll("#connections [data-dependency-line='1']").forEach(x => x.remove());
}

function redrawFileDependencyLines() {
  const svg = document.getElementById("connections");

  if (!svg) {
    return;
  }

  clearFileDependencyLines();

  const minimizedFiles = openFileWindows.filter(x => x.minimized && x.iconElement);

  minimizedFiles.forEach(fileWindow => {
    const dependencies = extractFileDependencies(fileWindow);

    dependencies.forEach(dependencyPath => {
      const targetWindow = findOpenMinimizedFileByPath(dependencyPath);

      if (!targetWindow || !targetWindow.iconElement || targetWindow === fileWindow) {
        return;
      }

      drawFileDependencyLine(svg, fileWindow.iconElement, targetWindow.iconElement, fileWindow.path, targetWindow.path);
    });
  });
}

class FileEditorWindow {

  constructor(path, content = "") {
    this.id = crypto.randomUUID();
    this.path = normalizeFolderPath(path);
    this.title = getFileNameFromPath(path);
    this.content = content;
    this.dirty = false;
    this.editor = null;
    this.element = null;

    this.iconX = null;
    this.iconY = null;

    this.minimized = false;
    this.iconElement = null;
    this.normalX = 360;
    this.normalY = 160;
    this.normalWidth = 900;
    this.normalHeight = 620;

    this.render();

    openFileWindows.push(this);
  }

  render() {
    const win = document.createElement("div");

    win.className = "desktop-window file-editor-window";
    win.dataset.id = this.id;
    win.dataset.path = this.path;

    win.style.left = this.normalX + "px";
    win.style.top = this.normalY + "px";
    win.style.width = this.normalWidth + "px";
    win.style.height = this.normalHeight + "px";
    win.style.zIndex = ++topFolderZIndex;

    win.innerHTML = `
      <div class="desktop-window-header">
        <div class="desktop-window-title">
          <i class="fa-regular fa-file-code"></i>
          <span class="file-editor-title">${escapeHtml(this.title)}</span>
        </div>

        <div class="desktop-window-buttons">
          <button class="file-editor-save" title="Save">
            <i class="fa-solid fa-floppy-disk"></i>
          </button>

          <button class="btn-minimize" title="Minimize">
            <i class="fa-solid fa-minus"></i>
          </button>

          <button class="close-window" title="Close">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>

      <div class="file-editor-path">
        <i class="fa-regular fa-file-lines"></i>
        <span>${escapeHtml(this.path)}</span>
      </div>

      <div class="file-editor-ace" id="ace_${this.id}"></div>`;

    desktop.appendChild(win);

    this.element = win;

    this.editor = ace.edit(`ace_${this.id}`);

    this.editor.container.addEventListener("mousedown", e => {
      setViewportZoomTo100AroundMouse(e);
    }, true);

    this.editor.on("focus", () => {
      setViewportZoomTo100AroundMouse();
    });

    this.editor.setTheme("ace/theme/monokai");

    const aceMode = getAceModeFromPath(this.path);
    console.log("ACE MODE", this.path, aceMode);
    this.editor.session.setMode(aceMode);

    this.editor.setValue(this.content ?? "", -1);
    this.editor.setOptions({fontSize: "14px", showPrintMargin: false, wrap: false, useWorker: false});

    this.editor.session.on("change", () => {
      this.setDirty(true);
    });

    win.addEventListener("mousedown", e => {
      bringFolderToFront(win);
      setViewportZoomTo100AroundMouse(e);
    }, true);

    win.querySelector(".desktop-window-header").addEventListener("mousedown", e => {
      if (e.button !== 0 || e.target.closest(".desktop-window-buttons")) {
        return;
      }

      bringFolderToFront(win);

      const mouse = getWorldMousePosition(e);

      draggingWindow = win;
      dragOffsetX = mouse.x - win.offsetLeft;
      dragOffsetY = mouse.y - win.offsetTop;

      e.preventDefault();
      e.stopPropagation();
    });

    win.querySelector(".file-editor-save").addEventListener("mousedown", async e => {
      e.preventDefault();
      e.stopPropagation();
      await this.save();
    });

    win.querySelector(".btn-minimize").addEventListener("mousedown", e => {
      e.preventDefault();
      e.stopPropagation();
      this.minimize();
    });

    win.querySelector(".close-window").addEventListener("mousedown", async e => {
      e.preventDefault();
      e.stopPropagation();
      await this.close();
    });

    setTimeout(() => this.editor.resize(), 50);
  }

  setDirty(value) {
    this.dirty = value;

    const title = this.element.querySelector(".file-editor-title");

    if (this.dirty) {
      title.textContent = this.title + " *";
    } else {
      title.textContent = this.title;
    }
  }

  async save() {
    try {
      const response = await fetch("/assets/programs/fileexplorer/php/save_text_file.php", {method: "POST", body: new URLSearchParams({path: this.path, content: this.editor.getValue()})});
      const data = await response.json();

      if (!data.success) {
        await showWarning("Cannot save file", data.message);
        return;
      }

      this.setDirty(false);
      await showSuccess("File saved", this.title);

    } catch (ex) {
      await showError("Error", ex.message);
    }
  }

  createIcon(x, y) {
    this.iconX = x;
    this.iconY = y;

    const icon = document.createElement("div");

    icon.className = "file-icon appearing";
    icon.dataset.id = this.id;
    icon.dataset.path = this.path;
    icon.__fileWindow = this;

    icon.style.left = x + "px";
    icon.style.top = y + "px";
    icon.style.zIndex = ++topFolderZIndex;

    icon.innerHTML = `
    <div class="file-icon-ghost">
      <i class="${getPreviewFileIconFromPath(this.path)}"></i>
      <span>${escapeHtml(this.title)}</span>
    </div>`;

    desktop.appendChild(icon);

    icon.querySelectorAll("*").forEach(x => {
      x.draggable = false;
      x.style.pointerEvents = "none";
      x.style.userSelect = "none";
    });

    icon.addEventListener("dblclick", e => {
      e.preventDefault();
      e.stopPropagation();
      this.restore();
    });

    icon.addEventListener("mousedown", e => {
      if (e.button !== 0) {
        return;
      }

      bringFolderToFront(icon);

      if (e.ctrlKey || e.metaKey) {
        toggleFileIconSelection(icon);

        if (!selectedFileIcons.includes(icon)) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      } else {
        if (!selectedFileIcons.includes(icon)) {
          clearSelectedFolders();
          clearSelectedFolderIcons();
          clearSelectedFileIcons();
          selectFileIcon(icon, false);
        }
      }

      selectedFileIcons.forEach(x => bringFolderToFront(x));

      const mouse = getWorldMousePosition(e);

      draggingFileIcons = selectedFileIcons.map(x => ({element: x, left: x.offsetLeft, top: x.offsetTop}));

      fileIconDragStartX = mouse.x;
      fileIconDragStartY = mouse.y;

      draggingWindow = null;
      draggingFolders = null;
      draggingFolderIcons = null;

      e.preventDefault();
      e.stopPropagation();
    });

    requestAnimationFrame(() => icon.classList.remove("appearing"));

    this.iconElement = icon;

    redrawFileDependencyLines();

    return icon;
  }

  minimize() {
    if (!this.element || this.minimized) {
      return;
    }

    const element = this.element;

    this.normalX = element.offsetLeft;
    this.normalY = element.offsetTop;
    this.normalWidth = element.offsetWidth;
    this.normalHeight = element.offsetHeight;

    this.content = this.editor.getValue();

    let targetX;
    let targetY;

    if (this.iconX !== null && this.iconY !== null) {
      targetX = this.iconX;
      targetY = this.iconY;
    } else {
      const pos = getNextFileIconPosition();
      targetX = pos.x;
      targetY = pos.y;
    }

    this.iconX = targetX;
    this.iconY = targetY;
    this.minimized = true;

    element.classList.add("minimizing");
    element.style.left = targetX + "px";
    element.style.top = targetY + "px";
    element.style.width = "120px";
    element.style.height = "120px";
    element.style.opacity = "0";
    element.style.transform = "scale(.72)";
    element.style.filter = "blur(1px)";

    window.setTimeout(() => {
      if (this.editor) {
        this.editor.destroy();
        this.editor.container.remove();
        this.editor = null;
      }

      if (this.element === element) {
        element.remove();
        this.element = null;
      }

      this.createIcon(targetX, targetY);

      redrawFileDependencyLines();

    }, 220);
  }

  restore() {
    if (!this.minimized || !this.iconElement) {
      return;
    }

    const icon = this.iconElement;

    this.iconX = icon.offsetLeft;
    this.iconY = icon.offsetTop;

    const startX = icon.offsetLeft;
    const startY = icon.offsetTop;

    const pos = getVisibleViewportCenterWindowPosition(this.normalWidth, this.normalHeight);

    this.normalX = pos.x;
    this.normalY = pos.y;

    icon.classList.add("appearing");

    this.render();

    const element = this.element;

    element.classList.add("restoring");
    element.style.left = startX + "px";
    element.style.top = startY + "px";
    element.style.width = "120px";
    element.style.height = "120px";
    element.style.opacity = "0";
    element.style.transform = "scale(.72)";
    element.style.filter = "blur(1px)";

    requestAnimationFrame(() => {
      element.style.left = this.normalX + "px";
      element.style.top = this.normalY + "px";
      element.style.width = this.normalWidth + "px";
      element.style.height = this.normalHeight + "px";
      element.style.opacity = "1";
      element.style.transform = "scale(1)";
      element.style.filter = "";
    });

    window.setTimeout(() => {
      icon.remove();
      this.iconElement = null;
      this.minimized = false;
      element.classList.remove("restoring");

      bringFolderToFront(element);

      if (this.editor) {
        this.editor.focus();
        this.editor.resize();
      }

      redrawFileDependencyLines();
    }, 240);
  }

  async close() {
    if (this.iconElement && !this.element) {
      const icon = this.iconElement;

      icon.classList.add("appearing");

      window.setTimeout(() => {
        icon.remove();
      }, 180);

      this.iconElement = null;
      this.minimized = false;

      const index = openFileWindows.indexOf(this);

      if (index !== -1) {
        openFileWindows.splice(index, 1);
      }

      redrawFileDependencyLines();

      return;
    }

    if (this.dirty) {
      const result = await Swal.fire({
        ...getSwalDarkOptions(),
        icon: "question",
        title: "Save changes?",
        text: `"${this.title}" has unsaved changes.`,
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: "Save",
        denyButtonText: "Don't save",
        cancelButtonText: "Cancel"
      });

      if (result.isConfirmed) {
        await this.save();
      } else if (result.isDismissed) {
        return;
      }
    }

    if (this.editor) {
      this.editor.destroy();
      this.editor.container.remove();
      this.editor = null;
    }

    if (this.element) {
      this.element.remove();
      this.element = null;
    }

    const index = openFileWindows.indexOf(this);

    if (index !== -1) {
      openFileWindows.splice(index, 1);
    }

    redrawFileDependencyLines();
  }
}
