function getTreeViewControl() {
  return $(".desktop-window.treeview .desktop-window-body > .treeview").first();
}

function clearTreeViewSelection() {
  const treeElement = getTreeViewControl();

  if (!treeElement.length || !treeElement.data("ui-fancytree")) {
    return;
  }

  const tree = treeElement.fancytree("getTree");

  tree.visit(x => {
    x.setActive(false);
    x.setSelected(false);
    x.setFocus(false);
  });

  tree.focusNode = null;
  tree.activeNode = null;

  treeElement.find(".fancytree-active,.fancytree-selected,.fancytree-focused").removeClass("fancytree-active fancytree-selected fancytree-focused");
}

function createTreeView(title = "Project Explorer", x = 100, y = 100, width = 350, height = 500) {

  const id = crypto.randomUUID();

  const tree = document.createElement("div");

  tree.className = "desktop-window";
  tree.dataset.id = id;

  tree.style.left = x + "px";
  tree.style.top = y + "px";
  tree.style.width = width + "px";
  tree.style.height = height + "px";

  tree.classList.add("treeview");

  tree.innerHTML = `
        <div class="desktop-window-header">
          <span class="desktop-window-title">${title}</span>
          <div class="desktop-window-buttons">
            <button class="btn-minimize" title="Minimize">
              <i class="fa-solid fa-window-minimize"></i>
            </button>

            <button class="close-window" title="Close">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div class="desktop-window-body">
          <div class="treeview"></div>
        </div>`;

  desktop.appendChild(tree);

  const treeControl = tree.querySelector(".treeview");

  $(treeControl).fancytree({
    source: {
      url: "/assets/programs/fileexplorer/php/treeview.php"
    },
    clickFolderMode: 4,
    icon: function (event, data) {
      const node = data.node;

      if (node.folder) {
        return "fa-solid fa-folder text-warning fa-2x";
      }
    },
    click: function (event, data) {
      const node = data.node;

      if (!node.folder) {
        window.setTimeout(() => {
          if (!ghostFolder) {
            clearTreeViewSelection();
          }
        }, 0);

        return false;
      }

      if (!node.expanded) {
        node.setExpanded(true);
      }

      const path = getTreeNodePath(node);
      const pos = getGhostPositionNextToTreeView(760, 520);

      showGhostFolder(node.title, path, pos.x, pos.y, pos.width, pos.height);

      return false;
    },
    activate: function (event, data) {
      return false;
    },
    dblclick: function (event, data) {
      const node = data.node;

      if (!node.folder) {
        return false;
      }

      event.preventDefault();
      event.stopPropagation();

      const path = getTreeNodePath(node);

      openRealFolder(node.title, path);

      return false;
    },
    beforeCollapse: function (event, data) {
      if (event.originalEvent && event.originalEvent.type === "click") {
        return false;
      }

      if (event.originalEvent && event.originalEvent.type === "dblclick") {
        return false;
      }
    },
    beforeExpand: function (event, data) {
      if (event.originalEvent && event.originalEvent.type === "dblclick") {
        return false;
      }
    }
  });

  return tree;
}

function toggleTreeView() {

  let treeView = document.querySelector(".desktop-window.treeview");

  if (!treeView) {
    createTreeView();
    return;
  }

  if (treeView.style.display === "none") {

    treeView.style.display = "";
    treeView.classList.remove("minimized");

    treeView.style.left = (-viewportX / viewportZoom + 30) + "px";
    treeView.style.top = (-viewportY / viewportZoom + 30) + "px";

    treeView.style.zIndex = ++topWindowZIndex;

  } else {

    treeView.style.display = "none";

  }

}

function createRecycleBinIcon() {
  if (document.getElementById("recycleBinIcon")) {
    return;
  }

  const icon = document.createElement("div");

  icon.id = "recycleBinIcon";
  icon.className = "recycle-bin-icon";
  icon.dataset.kind = "recycle-bin";

  icon.style.left = "30px";
  icon.style.top = "30px";
  icon.style.zIndex = ++topFolderZIndex;

  icon.innerHTML = `
    <div class="recycle-bin-ghost">
      <i class="fa-duotone fa-trash-can"></i>
      <span>Reciclagem</span>
    </div>`;

  desktop.appendChild(icon);

  icon.querySelectorAll("*").forEach(x => {
    x.draggable = false;
    x.style.pointerEvents = "none";
    x.style.userSelect = "none";
  });

  icon.addEventListener("dblclick", async e => {
    e.preventDefault();
    e.stopPropagation();

    await openRealFolder("Reciclagem", ".trash", icon.offsetLeft + 130, icon.offsetTop, 760, 520, false);
  });

  icon.addEventListener("mousedown", e => {
    if (e.button !== 0) {
      return;
    }

    bringFolderToFront(icon);

    const mouse = getWorldMousePosition(e);

    draggingRecycleBin = {
      element: icon,
      left: icon.offsetLeft,
      top: icon.offsetTop,
      startX: mouse.x,
      startY: mouse.y
    };

    e.preventDefault();
    e.stopPropagation();
  });
}

function getRecycleBinUnderMouse() {
  const bin = document.getElementById("recycleBinIcon");

  if (!bin) {
    return null;
  }

  const rect = getElementWorldRect(bin);
  const mouse = lastWorldMousePosition;

  if (!mouse) {
    return null;
  }

  if (mouse.x >= rect.left && mouse.x <= rect.left + rect.width && mouse.y >= rect.top && mouse.y <= rect.top + rect.height) {
    return bin;
  }

  return null;
}

async function moveExplorerItemToRecycleBin(path) {
  try {
    const response = await fetch("/assets/programs/fileexplorer/php/move_to_trash.php", {method: "POST", body: new URLSearchParams({path: path})});
    const data = await response.json();

    if (!data.success) {
      await showWarning("Reciclagem", data.message);
      return false;
    }

    return true;

  } catch (ex) {
    await showError("Erro", ex.message);
    return false;
  }
}

async function moveSelectedExplorerItemsToRecycleBin() {
  const items = getSelectedExplorerItems();

  if (items.length === 0) {
    return false;
  }

  const foldersToRefresh = getFolderWindowsFromSelectedFolderItems();

  const result = await Swal.fire({
    ...getSwalDarkOptions(),
    icon: "question",
    title: "Mover para a reciclagem?",
    text: items.length === 1 ? "O item seleccionado vai ser movido para a reciclagem." : `${items.length} itens vão ser movidos para a reciclagem.`,
    showCancelButton: true,
    confirmButtonText: "Mover",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#dc3545"
  });

  if (!result.isConfirmed) {
    return false;
  }

  Swal.fire({
    ...getSwalDarkOptions(),
    title: "A mover...",
    html: `<div class="d-flex align-items-center justify-content-center gap-3 py-3"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><span>${items.length} item(s)</span></div>`,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  let moved = 0;
  const errors = [];

  for (const item of items) {
    try {
      const response = await fetch("/assets/programs/fileexplorer/php/move_to_trash.php", {method: "POST", body: new URLSearchParams({path: item.path})});
      const data = await response.json();

      if (!data.success) {
        errors.push(`${item.path}: ${data.message}`);
        continue;
      }

      moved++;

    } catch (ex) {
      errors.push(`${item.path}: ${ex.message}`);
    }
  }

  Swal.close();

  clearSelectedFolderItems();

  for (const folderWindow of foldersToRefresh) {
    await loadRealFolderContent(folderWindow, folderWindow.path);
  }

  await refreshTreeView();

  if (errors.length > 0) {
    await showWarning("Reciclagem", `${moved} item(s) movido(s).<br><br>${errors.join("<br>")}`);
    return true;
  }

  await showSuccess("Reciclagem", `${moved} item(s) movido(s)`);

  return true;
}