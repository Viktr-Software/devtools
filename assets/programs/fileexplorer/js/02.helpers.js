function bringFolderToFront(folder) {
  if (!folder) {
    return;
  }
  folder.style.zIndex = ++topFolderZIndex;
}

function clearSelectedFolderIcons() {
  selectedFolderIcons.forEach(x => x.classList.remove("selected"));
  selectedFolderIcons = [];
}

function selectFolderIcon(icon, append = false) {
  if (!append) {
    clearSelectedFolderIcons();
  }
  if (!selectedFolderIcons.includes(icon)) {
    selectedFolderIcons.push(icon);
    icon.classList.add("selected");
}
}

function toggleFolderIconSelection(icon) {
  if (selectedFolderIcons.includes(icon)) {
    selectedFolderIcons = selectedFolderIcons.filter(x => x !== icon);
    icon.classList.remove("selected");
  } else {
    selectedFolderIcons.push(icon);
    icon.classList.add("selected");
  }
}

function getWorldMousePosition(e) {
  const rect = viewportContainer.getBoundingClientRect();
  return {x: (e.clientX - rect.left - viewportX) / viewportZoom, y: (e.clientY - rect.top - viewportY) / viewportZoom};
}

function clearSelectedFolders() {
  selectedFolders.forEach(x => x.classList.remove("selected"));
  selectedFolders = [];
}

function selectFolder(folder, append = false) {
  if (!append) {
    clearSelectedFolders();
  }
  if (!selectedFolders.includes(folder)) {
    selectedFolders.push(folder);
    folder.classList.add("selected");
}
}

function toggleFolderSelection(folder) {
  if (selectedFolders.includes(folder)) {
    selectedFolders = selectedFolders.filter(x => x !== folder);
    folder.classList.remove("selected");
  } else {
    selectedFolders.push(folder);
    folder.classList.add("selected");
  }
}

function updateViewport() {
  desktop.style.transform = `translate(${viewportX}px,${viewportY}px) scale(${viewportZoom})`;
  document.getElementById("connections").style.transform = `translate(${viewportX}px, ${viewportY}px) scale(${viewportZoom})`;
  viewportContainer.style.backgroundPosition = `${viewportX}px ${viewportY}px`;
  viewportContainer.style.backgroundSize = `${40 * viewportZoom}px ${40 * viewportZoom}px`;
}

function rectsIntersect(a, b) {
  return !(b.left > a.right || b.right < a.left || b.top > a.bottom || b.bottom < a.top);
}

function getWorldRectFromSelectionBox() {
  const left = Math.min(boxStartX, boxCurrentX);
  const top = Math.min(boxStartY, boxCurrentY);
  const width = Math.abs(boxCurrentX - boxStartX);
  const height = Math.abs(boxCurrentY - boxStartY);

  return {
    left: (left - viewportX) / viewportZoom,
    top: (top - viewportY) / viewportZoom,
    right: (left + width - viewportX) / viewportZoom,
    bottom: (top + height - viewportY) / viewportZoom
  };
}

function getElementWorldRect(element) {
  return {
    left: element.offsetLeft,
    top: element.offsetTop,
    right: element.offsetLeft + element.offsetWidth,
    bottom: element.offsetTop + element.offsetHeight,
    width: element.offsetWidth,
    height: element.offsetHeight
  };
}

function getGhostPositionNextToTreeView(width = 760, height = 520) {
  const treeView = document.querySelector(".desktop-window.treeview");

  if (!treeView) {
    return {x: 260, y: 120, width: width, height: height};
  }

  const margin = 18;

  let x = treeView.offsetLeft + treeView.offsetWidth + margin;
  let y = treeView.offsetTop;

  const viewportWorldWidth = viewportContainer.clientWidth / viewportZoom;
  const viewportWorldHeight = viewportContainer.clientHeight / viewportZoom;

  const visibleLeft = (-viewportX) / viewportZoom;
  const visibleTop = (-viewportY) / viewportZoom;
  const visibleRight = visibleLeft + viewportWorldWidth;
  const visibleBottom = visibleTop + viewportWorldHeight;

  if (x + width > visibleRight - 20) {
    x = treeView.offsetLeft - width - margin;
  }

  if (x < visibleLeft + 20) {
    x = visibleLeft + 20;
  }

  if (y + height > visibleBottom - 20) {
    y = visibleBottom - height - 20;
  }

  if (y < visibleTop + 20) {
    y = visibleTop + 20;
  }

  return {x: x, y: y, width: width, height: height};
}

function getTreeNodePath(node) {
  if (node.data && typeof node.data.path === "string") {
    return node.data.path.replace(/^\/+|\/+$/g, "");
  }

  if (typeof node.key === "string" && !node.key.startsWith("_")) {
    return node.key.replace(/^\/+|\/+$/g, "");
  }

  return "";
}

function normalizeFolderPath(path) {
  return (path || "").replace(/\\/g, "/").replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
}

function findFolderWindowByPath(path) {
  path = normalizeFolderPath(path);
  return openFolderWindows.find(x => normalizeFolderPath(x.path) === path && (x.element || x.iconElement)) || null;
}

function focusExistingFolderWindow(folderWindow) {
  if (!folderWindow) {
    return;
  }

  if (folderWindow.minimized && folderWindow.iconElement) {
    flyToElement(folderWindow.iconElement);
    return;
  }

  if (folderWindow.element) {
    bringFolderToFront(folderWindow.element);
    clearSelectedFolders();
    clearSelectedFolderIcons();
    selectFolder(folderWindow.element, false);
    flyToElement(folderWindow.element);
  }
}

function getSwalDarkOptions() {
  return {
    background: "#1e1e1e",
    color: "#ffffff",
    confirmButtonColor: "#0d6efd",
    cancelButtonColor: "#6c757d"
  };
}

function showAlert(type, title, text = "") {
  return Swal.fire({
    ...getSwalDarkOptions(),
    icon: type,
    title: title,
    text: text
  });
}

function showWarning(title, text = "") {
  return showAlert("warning", title, text);
}

function showError(title, text = "") {
  return showAlert("error", title, text);
}

function showSuccess(title, text = "", timer = 900) {
  return Swal.fire({
    ...getSwalDarkOptions(),
    icon: "success",
    title: title,
    text: text,
    timer: timer,
    showConfirmButton: false
  });
}

function showInfo(title, text = "") {
  return showAlert("info", title, text);
}

function showConfirm(title, text = "", confirmButtonText = "Yes", cancelButtonText = "Cancel") {
  return Swal.fire({
    ...getSwalDarkOptions(),
    icon: "question",
    title: title,
    text: text,
    showCancelButton: true,
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText
  });
}

function showInput(title, placeholder = "", confirmButtonText = "OK", cancelButtonText = "Cancel", validator = null) {
  return Swal.fire({
    ...getSwalDarkOptions(),
    title: title,
    input: "text",
    inputPlaceholder: placeholder,
    showCancelButton: true,
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText,
    inputValidator: validator
  });
}

function showFolderNameInput(title = "New Folder") {
  return showInput(title, "Folder name", "Create", "Cancel", value => {
    if (!value.trim()) {
      return "Folder name is required";
    }

    if (/[\\/:*?"<>|]/.test(value)) {
      return "Invalid folder name";
    }

    return null;
  });
}

function showFileNameInput(type) {
  return showInput("New File", "File name", "Create", "Cancel", value => {
    if (!value.trim()) {
      return "File name is required";
    }

    if (/[\\/:*?"<>|]/.test(value)) {
      return "Invalid file name";
    }

    return null;
  });
}

function clearSelectedFolderItems() {
  selectedFolderItems.forEach(x => x.classList.remove("selected"));
  selectedFolderItems = [];
}

function selectFolderItem(item, append = false) {
  if (!append) {
    clearSelectedFolderItems();
  }

  if (!selectedFolderItems.includes(item)) {
    selectedFolderItems.push(item);
    item.classList.add("selected");
}
}

function toggleFolderItemSelection(item) {
  if (selectedFolderItems.includes(item)) {
    selectedFolderItems = selectedFolderItems.filter(x => x !== item);
    item.classList.remove("selected");
    return;
  }

  selectedFolderItems.push(item);
  item.classList.add("selected");
}

function getSelectedExplorerItems() {
  return selectedFolderItems.map(x => ({
      path: x.dataset.path,
      kind: x.dataset.kind
    })).filter(x => x.path && x.kind);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, x => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#039;"
    }[x]));
}

function scheduleSelectedItemsProperties() {
  window.clearTimeout(propertiesLoadTimer);

  propertiesLoadTimer = window.setTimeout(() => {
    showObjectProperties(false);
  }, 120);
}

function isEditableTextFile(type, path) {
  const extension = (path || "").split(".").pop().toLowerCase();

  return ["txt", "json", "php", "html", "htm", "css", "js", "ts", "xml", "yaml", "yml", "md", "sql", "ini", "env", "csv", "log", "vb", "cs", "py", "sh", "bat", "ps1"].includes(extension) || ["php", "html", "css", "javascript", "typescript", "json", "xml", "yaml", "markdown", "sql"].includes(type);
}

function getAceModeFromPath(path) {
  path = normalizeFolderPath(path || "").toLowerCase();

  const fileName = getFileNameFromPath(path);
  const index = fileName.lastIndexOf(".");
  const ext = index === -1 ? "" : fileName.substring(index + 1);

  switch (ext) {
    case "html":
    case "htm":
      return "ace/mode/html";

    case "css":
      return "ace/mode/css";

    case "js":
    case "mjs":
    case "javascript":
      return "ace/mode/javascript";

    case "ts":
    case "typescript":
      return "ace/mode/typescript";

    case "json":
      return "ace/mode/json";

    case "php":
      return "ace/mode/php";

    case "xml":
      return "ace/mode/xml";

    case "sql":
      return "ace/mode/sql";

    case "md":
    case "markdown":
      return "ace/mode/markdown";

    case "vb":
    case "vbnet":
      return "ace/mode/vbscript";

    case "cs":
    case "csharp":
      return "ace/mode/csharp";

    case "py":
    case "python":
      return "ace/mode/python";

    case "sh":
    case "shell":
    case "bash":
      return "ace/mode/sh";

    case "bat":
    case "cmd":
    case "batch":
      return "ace/mode/batchfile";

    case "ps1":
    case "powershell":
      return "ace/mode/powershell";

    case "yml":
    case "yaml":
      return "ace/mode/yaml";

    case "ini":
    case "env":
      return "ace/mode/ini";

    case "txt":
    default:
      return "ace/mode/text";
  }
}

function getPreviewFileIconFromPath(path) {
  const extension = (path || "").split(".").pop().toLowerCase();

  switch (extension) {
    case "php":
      return "fa-brands fa-php";
    case "html":
    case "htm":
      return "fa-brands fa-html5";
    case "css":
      return "fa-brands fa-css3-alt";
    case "js":
      return "fa-brands fa-js";
    case "ts":
      return "fa-solid fa-code";
    case "json":
      return "fa-solid fa-brackets-curly";
    case "xml":
      return "fa-solid fa-code";
    case "yaml":
    case "yml":
      return "fa-solid fa-code";
    case "md":
      return "fa-brands fa-markdown";
    case "sql":
      return "fa-solid fa-database";
    case "pdf":
      return "fa-regular fa-file-pdf";
    case "doc":
    case "docx":
      return "fa-regular fa-file-word";
    case "xls":
    case "xlsx":
      return "fa-regular fa-file-excel";
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "webp":
    case "bmp":
    case "svg":
      return "fa-regular fa-image";
    default:
      return "fa-regular fa-file-lines";
  }
}

function getFileNameFromPath(path) {
  path = normalizeFolderPath(path);
  const parts = path.split("/");
  return parts[parts.length - 1] || "file";
}

function findFileWindowByPath(path) {
  path = normalizeFolderPath(path);
  return openFileWindows.find(x => normalizeFolderPath(x.path) === path && x.element) || null;
}

function clearSelectedFileIcons() {
  selectedFileIcons.forEach(x => x.classList.remove("selected"));
  selectedFileIcons = [];
}

function selectFileIcon(icon, append = false) {
  if (!append) {
    clearSelectedFileIcons();
  }

  if (!selectedFileIcons.includes(icon)) {
    selectedFileIcons.push(icon);
    icon.classList.add("selected");
}
}

function toggleFileIconSelection(icon) {
  if (selectedFileIcons.includes(icon)) {
    selectedFileIcons = selectedFileIcons.filter(x => x !== icon);
    icon.classList.remove("selected");
    return;
  }

  selectedFileIcons.push(icon);
  icon.classList.add("selected");
}

function getVisibleViewportCenterWindowPosition(width, height) {
  const visibleLeft = (-viewportX) / viewportZoom;
  const visibleTop = (-viewportY) / viewportZoom;
  const visibleWidth = viewportContainer.clientWidth / viewportZoom;
  const visibleHeight = viewportContainer.clientHeight / viewportZoom;

  return {
    x: visibleLeft + (visibleWidth - width) / 2,
    y: visibleTop + (visibleHeight - height) / 2
  };
}

function getFolderWindowsFromSelectedFolderItems() {
  const folders = [];

  selectedFolderItems.forEach(item => {
    const folderElement = item.closest(".desktop-folder:not(.ghost-folder)");

    if (!folderElement || !folderElement.__folderWindow) {
      return;
    }

    if (!folders.includes(folderElement.__folderWindow)) {
      folders.push(folderElement.__folderWindow);
    }
  });

  return folders;
}

function clearSelectedFolderItems() {
  selectedFolderItems.forEach(x => x.classList.remove("selected"));
  selectedFolderItems = [];
}

function updateRecycleBinDropHover() {
  const recycleBin = document.getElementById("recycleBinIcon");

  if (!recycleBin) {
    return;
  }

  const hasDraggingStuff = (draggingFolders && draggingFolders.length > 0) || (draggingFolderIcons && draggingFolderIcons.length > 0) || (draggingFileIcons && draggingFileIcons.length > 0) || (selectedFolderItems && selectedFolderItems.length > 0);

  if (!hasDraggingStuff || !lastWorldMousePosition) {
    recycleBin.classList.remove("recycle-drop-hover");
    return;
  }

  const rect = getElementWorldRect(recycleBin);
  const mouse = lastWorldMousePosition;

  if (mouse.x >= rect.left && mouse.x <= rect.left + rect.width && mouse.y >= rect.top && mouse.y <= rect.top + rect.height) {
    recycleBin.classList.add("recycle-drop-hover");
  } else {
    recycleBin.classList.remove("recycle-drop-hover");
  }
}