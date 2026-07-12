function clearFolderMoveHover() {
  if (folderMoveHoverTimer) {
    clearTimeout(folderMoveHoverTimer);
  }

  folderMoveHoverTimer = null;

  if (folderMoveHoverTarget) {
    folderMoveHoverTarget.classList.remove("folder-move-target");
  }

  folderMoveHoverTarget = null;
}

function getFolderMoveSources(targetFolderElement) {
  if (!draggingFolders) {
    return [];
  }

  return draggingFolders.map(x => x.element).filter(x => {
    if (!x || x === targetFolderElement || x.classList.contains("ghost-folder")) {
      return false;
    }

    if (!x.__folderWindow || typeof x.__folderWindow.path !== "string") {
      return false;
    }

    return normalizeFolderPath(x.__folderWindow.path) !== "";
  });
}

function getFolderMoveTarget() {
  if (!draggingFolders) {
    return null;
  }

  const sources = draggingFolders.map(x => x.element).filter(x => x && !x.classList.contains("ghost-folder"));
  const sourceRects = sources.map(x => getElementWorldRect(x));

  let bestTarget = null;
  let bestArea = 0;

  document.querySelectorAll(".desktop-folder:not(.ghost-folder)").forEach(folder => {
    if (sources.includes(folder)) {
      return;
    }

    if (!folder.__folderWindow) {
      return;
    }

    if (typeof folder.__folderWindow.path !== "string") {
      return;
    }

    const targetRect = getElementWorldRect(folder);

    sourceRects.forEach(sourceRect => {
      const left = Math.max(sourceRect.left, targetRect.left);
      const top = Math.max(sourceRect.top, targetRect.top);
      const right = Math.min(sourceRect.right, targetRect.right);
      const bottom = Math.min(sourceRect.bottom, targetRect.bottom);

      if (right <= left || bottom <= top) {
        return;
      }

      const area = (right - left) * (bottom - top);

      if (area > bestArea) {
        bestArea = area;
        bestTarget = folder;
      }
    });
  });

  return bestTarget;
}

function scheduleFolderMoveHover(targetFolderElement) {
  if (folderMovePromptOpen) {
    return;
  }

  if (folderMoveHoverTarget === targetFolderElement) {
    return;
  }

  clearFolderMoveHover();

  folderMoveHoverTarget = targetFolderElement;
  folderMoveHoverTarget.classList.add("folder-move-target");

  folderMoveHoverTimer = window.setTimeout(async () => {
    if (!draggingFolders || !folderMoveHoverTarget || folderMovePromptOpen) {
      return;
    }

    if (getFolderMoveTarget() !== folderMoveHoverTarget) {
      clearFolderMoveHover();
      return;
    }

    const target = folderMoveHoverTarget;
    const sources = getFolderMoveSources(target);

    if (sources.length === 0) {
      clearFolderMoveHover();
      return;
    }

    await askMoveFoldersIntoFolder(sources, target);
  }, folderMoveHoverDelay);
}

async function askMoveFoldersIntoFolder(sourceFolderElements, targetFolderElement) {
  folderMovePromptOpen = true;

  const targetWindow = targetFolderElement.__folderWindow;
  const sourceWindows = sourceFolderElements.map(x => x.__folderWindow).filter(Boolean);

  if (!targetWindow || sourceWindows.length === 0) {
    folderMovePromptOpen = false;
    clearFolderMoveHover();
    return;
  }

  const invalid = sourceWindows.some(x => {
    const sourcePath = normalizeFolderPath(x.path);
    const targetPath = normalizeFolderPath(targetWindow.path);

    if (sourcePath === "") {
      return true;
    }

    if (targetPath === "") {
      return false;
    }

    return sourcePath === targetPath || targetPath.startsWith(sourcePath + "/");
  });

  if (invalid) {
    await showWarning("Move blocked", "You cannot move a folder into itself or into one of its own subfolders.");
    folderMovePromptOpen = false;
    clearFolderMoveHover();
    return;
  }

  const names = sourceWindows.map(x => x.title).join(", ");
  const message = sourceWindows.length === 1 ? `Move "${sourceWindows[0].title}" into "${targetWindow.title}"?` : `Move ${sourceWindows.length} folders into "${targetWindow.title}"?`;

  const result = await showConfirm("Move folder?", message, "Move", "Cancel");

  if (!result.isConfirmed) {
    folderMovePromptOpen = false;
    clearFolderMoveHover();
    return;
  }

  await moveFolderWindowsIntoFolder(sourceWindows, targetWindow);

  folderMovePromptOpen = false;
  clearFolderMoveHover();
}

async function moveFolderWindowsIntoFolder(sourceWindows, targetWindow) {
  try {
    const response = await fetch("/assets/programs/fileexplorer/php/move_folder.php", {method: "POST", body: new URLSearchParams({sources: JSON.stringify(sourceWindows.map(x => x.path)), target: targetWindow.path})});
    const data = await response.json();

    if (!data.success) {
      await showWarning("Cannot move folder", data.message);
      return;
    }

    data.moved.forEach(item => {
      const folderWindow = sourceWindows.find(x => normalizeFolderPath(x.path) === normalizeFolderPath(item.old_path) || normalizeFolderPath(item.old_path).endsWith("/" + normalizeFolderPath(x.path)));

      if (!folderWindow) {
        return;
      }

      folderWindow.setFolder(item.name, item.new_path);
    });

    await loadRealFolderContent(targetWindow, targetWindow.path);

    for (const path of data.parents) {
      const parentWindow = openFolderWindows.find(x => normalizeFolderPath(x.path) === normalizeFolderPath(path) || normalizeFolderPath(path).endsWith("/" + normalizeFolderPath(x.path)));
      if (parentWindow && parentWindow.element) {
        await loadRealFolderContent(parentWindow, parentWindow.path);
      }
    }

    await refreshTreeView();
    await showSuccess("Folder moved", sourceWindows.length === 1 ? sourceWindows[0].title : `${sourceWindows.length} folders`);

  } catch (ex) {
    await showError("Error", ex.message);
  }
}

function getPreviewFileIcon(type) {
  switch (type) {
    case "php":
      return "fa-brands fa-php";
    case "html":
      return "fa-brands fa-html5";
    case "css":
      return "fa-brands fa-css3-alt";
    case "javascript":
      return "fa-brands fa-js";
    case "typescript":
      return "fa-solid fa-code";
    case "json":
      return "fa-solid fa-brackets-curly";
    case "xml":
      return "fa-solid fa-code";
    case "yaml":
      return "fa-solid fa-code";
    case "markdown":
      return "fa-brands fa-markdown";
    case "image":
      return "fa-regular fa-image";
    case "pdf":
      return "fa-regular fa-file-pdf";
    case "word":
      return "fa-regular fa-file-word";
    case "excel":
      return "fa-regular fa-file-excel";
    case "sql":
      return "fa-solid fa-database";
    case "archive":
      return "fa-regular fa-file-zipper";
    default:
      return "fa-regular fa-file";
  }
}

async function openRealFolder(title, path, x = 300, y = 150, width = 760, height = 520, closeGhost = true) {
  path = normalizeFolderPath(path);

  const existing = findFolderWindowByPath(path);

  if (existing) {
    if (closeGhost) {
      closeGhostFolder(false);
    }

    focusExistingFolderWindow(existing);

    return existing;
  }

  if (closeGhost) {
    closeGhostFolder(false);
  }

  const folder = new FolderWindow(title, path, x, y, width, height);

  await loadRealFolderContent(folder, path);

  clearSelectedFolders();
  clearSelectedFolderIcons();
  selectFolder(folder.element, false);
  bringFolderToFront(folder.element);

  return folder;
}

function flyToElement(element) {
  if (!element) {
    return;
  }

  const targetX = element.offsetLeft + element.offsetWidth / 2;
  const targetY = element.offsetTop + element.offsetHeight / 2;

  const rect = viewportContainer.getBoundingClientRect();

  const finalX = rect.width / 2 - targetX * viewportZoom;
  const finalY = rect.height / 2 - targetY * viewportZoom;

  const startX = viewportX;
  const startY = viewportY;

  const duration = 260;
  const startTime = performance.now();

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - t, 3);

    viewportX = startX + (finalX - startX) * eased;
    viewportY = startY + (finalY - startY) * eased;

    updateViewport();

    if (t < 1) {
      requestAnimationFrame(animate);
    }
  }

  requestAnimationFrame(animate);
}

async function loadRealFolderContent(folder, path) {
  if (!folder || !folder.element) {
    return;
  }

  const content = folder.element.querySelector(".folder-content");

  content.innerHTML = `<div class="folder-preview-loading">Loading...</div>`;

  try {
    const response = await fetch("/assets/programs/fileexplorer/php/list_directory.php", {method: "POST", body: new URLSearchParams({path: path})});
    const data = await response.json();

    if (!data.success) {
      content.innerHTML = `<div class="folder-preview-error">${data.message}</div>`;
      return;
    }

    renderRealFolderContent(folder, content, data);

  } catch (ex) {
    content.innerHTML = `<div class="folder-preview-error">${ex.message}</div>`;
  }
}

function renderRealFolderContent(folder, container, data) {
  let html = "";

  if (data.folders.length) {
    html += `
      <div class="folder-preview-section">
        <div class="folder-preview-section-title">Folders</div>
        <div class="folder-preview-grid">
          ${data.folders.map(x => `
            <div class="folder-preview-item" data-path="${x.path}" data-kind="folder">
              <i class="fa-solid fa-folder"></i>
              <span>${x.name}</span>
            </div>
          `).join("")}
        </div>
      </div>`;
  }

  Object.keys(data.files_by_type).forEach(type => {
    const files = data.files_by_type[type];

    if (!files.length) {
      return;
    }

    html += `
      <div class="folder-preview-section">
        <div class="folder-preview-section-title">${type.toUpperCase()} files</div>
        <div class="folder-preview-grid">
          ${files.map(x => `
            <div class="folder-preview-item" data-path="${x.path}" data-kind="file" data-type="${x.type}">
              <i class="${getPreviewFileIcon(x.type)}"></i>
              <span>${x.name}</span>
            </div>
          `).join("")}
        </div>
      </div>`;
  });

  if (html === "") {
    html = `<div class="folder-preview-empty">Empty folder</div>`;
  }

  container.innerHTML = html;

  container.querySelectorAll(".folder-preview-item").forEach(item => {
    item.addEventListener("mousedown", e => {
      if (e.button !== 0) {
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        toggleFolderItemSelection(item);
      } else {
        selectFolderItem(item, false);
      }

      clearSelectedFolders();
      clearSelectedFolderIcons();
      selectFolder(folder.element, false);

      scheduleSelectedItemsProperties();

      e.preventDefault();
      e.stopPropagation();
    });
  });

  container.addEventListener("mousedown", e => {
    if (e.button !== 0) {
      return;
    }

    if (e.target.closest(".folder-preview-item")) {
      return;
    }

    if (e.offsetX > container.clientWidth) {
      return;
    }

    clearSelectedFolderItems();

    document.getElementById("ghost-title").textContent = "Properties";
    showObjectProperties(true);
    document.getElementById("ghost-panel").classList.add("visible");

    e.preventDefault();
    e.stopPropagation();
  });

  container.querySelectorAll(".folder-preview-item[data-kind='folder']").forEach(item => {
    item.addEventListener("dblclick", async e => {
      e.preventDefault();
      e.stopPropagation();

      await openRealFolder(item.querySelector("span").textContent, item.dataset.path, folder.element.offsetLeft + 40, folder.element.offsetTop + 40, folder.element.offsetWidth, folder.element.offsetHeight);
    });
  });

  container.querySelectorAll(".folder-preview-item[data-kind='file']").forEach(item => {
    item.addEventListener("dblclick", async e => {
      e.preventDefault();
      e.stopPropagation();

      if (!isEditableTextFile(item.dataset.type, item.dataset.path)) {
        await showInfo("Preview not available", "This file type is not editable as text.");
        return;
      }

      await openTextFileEditor(item.dataset.path);
    });
  });
}

async function openFolderFromGhost() {
  if (!ghostFolder) {
    return;
  }

  const title = ghostFolder.querySelector(".folder-title")?.textContent || "Folder";
  const path = ghostFolder.dataset.path || ghostFolderPath;

  const x = ghostFolder.offsetLeft;
  const y = ghostFolder.offsetTop;
  const width = ghostFolder.offsetWidth;
  const height = ghostFolder.offsetHeight;

  return await openRealFolder(title, path, x, y, width, height, true);
}

async function deleteFolderWindow(folderWindow) {
  if (!folderWindow || !folderWindow.path) {
    return;
  }

  const result = await showConfirm("Delete folder?", `This will delete "${folderWindow.title}" and all its contents.`, "Delete", "Cancel");

  if (!result.isConfirmed) {
    return;
  }

  try {
    const response = await fetch("/assets/programs/fileexplorer/php/delete_folder.php", {method: "POST", body: new URLSearchParams({path: folderWindow.path})});
    const data = await response.json();

    if (!data.success) {
      await showWarning("Cannot delete folder", data.message);
      return;
    }

    closeFolderWindowsInsidePath(data.path);

    if (ghostFolder && normalizeFolderPath(ghostFolder.dataset.path || ghostFolderPath) === normalizeFolderPath(data.path)) {
      closeGhostFolder(false);
    }

    folderWindow.close();

    const parentWindow = findFolderWindowByPath(data.parent_path);

    if (parentWindow && parentWindow.element) {
      await loadRealFolderContent(parentWindow, parentWindow.path);
    }

    await refreshTreeView();
    await showSuccess("Folder deleted", folderWindow.title);

  } catch (ex) {
    await showError("Error", ex.message);
  }
}

function closeFolderWindowsInsidePath(path) {
  path = normalizeFolderPath(path);

  const windows = openFolderWindows.filter(x => {
    const currentPath = normalizeFolderPath(x.path);
    return currentPath === path || currentPath.startsWith(path + "/");
  });

  windows.forEach(x => {
    if (x.element || x.iconElement) {
      x.close();
    }
  });
}

function isExternalFileDrop(e) {
  if (!e.dataTransfer || !e.dataTransfer.types) {
    return false;
  }

  return Array.from(e.dataTransfer.types).includes("Files");
}

function getFolderWindowFromDropTarget(target) {
  const folderElement = target.closest(".desktop-folder:not(.ghost-folder)");

  if (!folderElement) {
    return null;
  }

  return folderElement.__folderWindow || null;
}

async function uploadExternalFilesToFolder(folderWindow, files) {
  if (!folderWindow || !files || files.length === 0) {
    return;
  }

  const formData = new FormData();

  formData.append("path", folderWindow.path);

  Array.from(files).forEach(file => {
    formData.append("files[]", file);
  });

  Swal.fire({
    ...getSwalDarkOptions(),
    title: "Uploading...",
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  try {
    const response = await fetch("/assets/programs/fileexplorer/php/upload_files.php", {method: "POST", body: formData});
    const data = await response.json();

    Swal.close();

    if (!data.success) {
      await showWarning("Upload failed", data.message || "Unknown error");
      return;
    }

    await loadRealFolderContent(folderWindow, folderWindow.path);
    await refreshTreeView();

    if (data.errors && data.errors.length > 0) {
      await showWarning("Upload completed with errors", data.errors.join("<br>"));
      return;
    }

    await showSuccess("Upload completed", `${data.uploaded.length} file(s) uploaded`);

  } catch (ex) {
    Swal.close();
    await showError("Upload error", ex.message);
  }
}

class FolderWindow {

  constructor(title, path, x = 100, y = 100, width = 700, height = 500) {
    this.id = crypto.randomUUID();
    this.title = title;
    this.path = path;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.normalX = x;
    this.normalY = y;
    this.normalWidth = width;
    this.normalHeight = height;
    this.minimized = false;
    this.element = null;
    this.iconElement = null;

    this.render();

    openFolderWindows.push(this);
  }

  render(x = this.normalX, y = this.normalY, width = this.normalWidth, height = this.normalHeight) {
    const folder = document.createElement("div");

    folder.className = "desktop-folder";
    folder.dataset.id = this.id;
    folder.dataset.path = this.path;
    folder.__folderWindow = this;

    folder.style.left = x + "px";
    folder.style.top = y + "px";
    folder.style.width = width + "px";
    folder.style.height = height + "px";

    folder.innerHTML = `
      <div class="folder-surface"></div>

      <div class="folder-tab">
        <button class="folder-close">
          <i class="fa-solid fa-xmark"></i>
        </button>

        <span class="folder-title"></span>
      </div>

      <div class="folder-path">
        <div class="folder-path-left">
          <i class="fa-solid fa-folder-open"></i>
          <span class="folder-path-text"></span>
        </div>

        <button class="folder-delete" title="Delete folder">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>

      <div class="folder-content" style="overflow-y:auto;overflow-x:hidden"></div>
      <div class="folder-resize-handle"></div>`;

    desktop.appendChild(folder);

    this.element = folder;

    this.updateChrome();

    bringFolderToFront(folder);

    folder.querySelector(".folder-close").addEventListener("mousedown", e => {
      e.preventDefault();
      e.stopPropagation();
      this.close();
    });

    folder.querySelector(".folder-delete").addEventListener("mousedown", e => {
      e.preventDefault();
      e.stopPropagation();
    });

    folder.querySelector(".folder-delete").addEventListener("click", async e => {
      e.preventDefault();
      e.stopPropagation();

      await deleteFolderWindow(this);
    });

    folder.querySelector(".folder-tab").addEventListener("dblclick", e => {
      e.preventDefault();
      e.stopPropagation();
      this.minimize();
    });

    folder.querySelector(".folder-resize-handle").addEventListener("mousedown", e => {
      if (e.button !== 0) {
        return;
      }

      resizingFolder = this;
      resizingFolderElement = folder;
      resizingFolderStartMouse = getWorldMousePosition(e);
      resizingFolderStartWidth = folder.offsetWidth;
      resizingFolderStartHeight = folder.offsetHeight;

      draggingFolders = null;
      draggingFolderIcons = null;
      draggingWindow = null;
      isBoxSelecting = false;

      bringFolderToFront(folder);

      e.preventDefault();
      e.stopPropagation();
    }, true);

    folder.addEventListener("mousedown", e => {
      bringFolderToFront(folder);
    });

    return folder;
  }

  updateChrome() {
    if (!this.element) {
      return;
    }

    this.element.dataset.path = this.path;
    this.element.__folderWindow = this;
    this.element.querySelector(".folder-title").textContent = this.title;
    this.element.querySelector(".folder-path-text").textContent = this.path;
  }

  setFolder(title, path, html = null) {
    this.title = title;
    this.path = path;

    if (this.iconElement) {
      this.iconElement.dataset.path = this.path;
      this.iconElement.__folderWindow = this;
      this.iconElement.querySelector("span").textContent = this.title;
    }

    if (!this.element) {
      return;
    }

    this.updateChrome();

    if (html !== null) {
      this.element.querySelector(".folder-content").innerHTML = html;
  }
  }

  setContent(html) {
    if (!this.element) {
      return;
    }

    this.element.querySelector(".folder-content").innerHTML = html;
  }

  createIcon(x, y) {
    const icon = document.createElement("div");

    icon.className = "folder-icon appearing";
    icon.dataset.id = this.id;
    icon.dataset.path = this.path;
    icon.__folderWindow = this;

    icon.style.left = x + "px";
    icon.style.top = y + "px";
    icon.style.zIndex = ++topFolderZIndex;

    icon.innerHTML = `
      <div class="folder-icon-ghost">
        <i class="fa-solid fa-folder"></i>
        <span>${this.title}</span>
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
        toggleFolderIconSelection(icon);

        if (!selectedFolderIcons.includes(icon)) {
          return;
        }
      } else {
        if (!selectedFolderIcons.includes(icon)) {
          clearSelectedFolders();
          selectFolderIcon(icon, false);
        }
      }

      selectedFolderIcons.forEach(x => bringFolderToFront(x));

      const mouse = getWorldMousePosition(e);

      draggingFolderIcons = selectedFolderIcons.map(x => ({element: x, left: x.offsetLeft, top: x.offsetTop}));

      folderIconDragStartX = mouse.x;
      folderIconDragStartY = mouse.y;

      e.preventDefault();
      e.stopPropagation();
    });

    requestAnimationFrame(() => icon.classList.remove("appearing"));

    this.iconElement = icon;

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

    selectedFolders = selectedFolders.filter(x => x !== element);
    element.classList.remove("selected");

    const targetX = this.normalX;
    const targetY = this.normalY;

    this.minimized = true;

    element.classList.add("minimizing");
    element.style.left = targetX + "px";
    element.style.top = targetY + "px";
    element.style.width = "170px";
    element.style.height = "155px";
    element.style.opacity = "0";
    element.style.transform = "scale(.72)";
    element.style.filter = "blur(1px)";

    window.setTimeout(() => {
      if (this.element === element) {
        element.remove();
        this.element = null;
      }

      this.createIcon(targetX, targetY);
    }, 240);
  }

  restore() {
    if (!this.minimized || !this.iconElement) {
      return;
    }

    const icon = this.iconElement;
    const startX = icon.offsetLeft;
    const startY = icon.offsetTop;

    selectedFolderIcons = selectedFolderIcons.filter(x => x !== icon);
    icon.classList.remove("selected");
    icon.classList.add("appearing");

    this.normalX = startX;
    this.normalY = startY;

    const folder = this.render(startX, startY, 170, 155);

    folder.classList.add("restoring");
    folder.style.opacity = "0";
    folder.style.transform = "scale(.72)";
    folder.style.filter = "blur(1px)";

    loadRealFolderContent(this, this.path);

    requestAnimationFrame(() => {
      folder.style.left = startX + "px";
      folder.style.top = startY + "px";
      folder.style.width = this.normalWidth + "px";
      folder.style.height = this.normalHeight + "px";
      folder.style.opacity = "1";
      folder.style.transform = "scale(1)";
      folder.style.filter = "";
    });

    window.setTimeout(() => {
      icon.remove();
      this.iconElement = null;
      this.minimized = false;
      folder.classList.remove("restoring");
    }, 240);
  }

  close() {
    if (this.iconElement) {
      const icon = this.iconElement;

      selectedFolderIcons = selectedFolderIcons.filter(x => x !== icon);

      icon.classList.add("appearing");

      window.setTimeout(() => {
        icon.remove();
      }, 220);

      this.iconElement = null;
      this.minimized = false;
      this.removeFromRegistry();

      return;
    }

    if (!this.element) {
      this.removeFromRegistry();
      return;
    }

    const element = this.element;

    selectedFolders = selectedFolders.filter(x => x !== element);

    element.classList.add("closing");

    window.setTimeout(() => {
      element.remove();

      if (this.element === element) {
        this.element = null;
      }

      this.removeFromRegistry();
    }, 220);
  }

  removeFromRegistry() {
    const index = openFolderWindows.indexOf(this);

    if (index !== -1) {
      openFolderWindows.splice(index, 1);
    }
  }
}