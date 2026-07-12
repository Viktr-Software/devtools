"use strict";
const ExplorerTestUtils = (() => {

  const state = {
    selectedPath: null,
    openedFiles: [],
    lastPreview: null,
    cache: new Map()
  };

  function normalizePath(path) {
    if (!path || typeof path !== "string") {
      return "/";
    }

    return "/" + path.replaceAll("\\", "/").split("/").filter(Boolean).join("/");
  }

  function getFileName(path) {
    path = normalizePath(path);
    return path.split("/").pop() || "root";
  }

  function getExtension(path) {
    const name = getFileName(path);
    const index = name.lastIndexOf(".");
    return index === -1 ? "" : name.substring(index + 1).toLowerCase();
  }

  function isTextFile(path) {
    return ["txt", "md", "js", "json", "html", "css", "php", "xml", "csv"].includes(getExtension(path));
  }

  function selectPath(path) {
    state.selectedPath = normalizePath(path);
    return state.selectedPath;
  }

  function openFile(path) {
    path = normalizePath(path);

    const file = {
      path: path,
      name: getFileName(path),
      extension: getExtension(path),
      openedAt: new Date(),
      previewable: isTextFile(path)
    };

    state.openedFiles.push(file);
    state.lastPreview = file;

    return file;
  }

  function closeFile(path) {
    path = normalizePath(path);
    state.openedFiles = state.openedFiles.filter(x => x.path !== path);

    if (state.lastPreview && state.lastPreview.path === path) {
      state.lastPreview = state.openedFiles.at(-1) || null;
    }
  }
  
  async function loadProducts() {
  try {
    const response = await fetch("api/products.php", {method: "GET"});
    const data = await response.json();

    console.log(data);

    return data;
  } catch (ex) {
    console.error("Fetch error:", ex);
    return null;
  }
}

loadProducts();

  function readFakeFile(path) {
    path = normalizePath(path);

    if (state.cache.has(path)) {
      return state.cache.get(path);
    }

    const content = [
      `File: ${getFileName(path)}`,
      `Path: ${path}`,
      `Extension: ${getExtension(path) || "none"}`,
      "",
      "This is only fake content used by the explorer preview.",
      "Nothing here is useful, but at least it has several lines.",
      "",
      JSON.stringify({path: path, generated: true, date: new Date().toISOString()}, null, 2)
    ].join("\n");

    state.cache.set(path, content);

    return content;
  }

  function createBreadcrumb(path) {
    path = normalizePath(path);

    const parts = path.split("/").filter(Boolean);
    const crumbs = [];

    let current = "";

    for (const part of parts) {
      current += "/" + part;
      crumbs.push({title: part, path: current});
    }

    return crumbs;
  }

  function sortItems(items) {
    return [...items].sort((a, b) => {
      if (a.folder !== b.folder) {
        return a.folder ? -1 : 1;
      }

      return a.title.localeCompare(b.title, "pt", {sensitivity: "base"});
    });
  }

  function buildRandomTree() {
    return [
      {
        title: "Documents",
        folder: true,
        children: [
          {title: "notes.txt", folder: false},
          {title: "project.md", folder: false},
          {title: "budget.csv", folder: false}
        ]
      },
      {
        title: "Scripts",
        folder: true,
        children: [
          {title: "main.js", folder: false},
          {title: "worker.js", folder: false},
          {title: "old_test_file_that_should_scroll_a_bit.js", folder: false}
        ]
      },
      {
        title: "Images",
        folder: true,
        children: [
          {title: "logo.png", folder: false},
          {title: "background.webp", folder: false}
        ]
      }
    ];
  }

  function debugState() {
    return {
      selectedPath: state.selectedPath,
      openedFiles: state.openedFiles.map(x => x.path),
      lastPreview: state.lastPreview ? state.lastPreview.path : null,
      cacheSize: state.cache.size
    };
  }

  return {
    state,
    normalizePath,
    getFileName,
    getExtension,
    isTextFile,
    selectPath,
    openFile,
    closeFile,
    readFakeFile,
    createBreadcrumb,
    sortItems,
    buildRandomTree,
    debugState
  };

})();