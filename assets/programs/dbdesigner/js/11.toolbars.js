async function newProject() {

  const hasContent = databaseModel.tables.length > 0 || databaseModel.relations.length > 0 || databaseModel.zones.length > 0;
  if (hasContent) {
    const result = await Swal.fire({
      icon: "warning",
      title: "New Project",
      text: "All unsaved changes will be lost. Continue?",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No"
    });

    if (!result.isConfirmed) {
      return;
    }
  }

  databaseModel.tables.length = 0;
  databaseModel.relations.length = 0;
  databaseModel.zones.length = 0;

  document.getElementById("tables-layer").innerHTML = "";
  document.getElementById("relations").innerHTML = "";

  selectedTables = [];

  refreshTablesList();
  refreshZonesList();

  viewportX = 0;
  viewportY = 0;
  viewportZoom = 1;

  updateViewport();

}

async function saveProject() {

  const json = JSON.stringify(databaseModel);

  const stream = new CompressionStream("gzip");
  const writer = stream.writable.getWriter();

  writer.write(new TextEncoder().encode(json));
  writer.close();

  const compressed = await new Response(stream.readable).blob();

  const handle = await window.showSaveFilePicker({
    suggestedName: "project.vdbd",
    types: [{
        description: "Viktr DB Designer Project",
        accept: {
          "application/octet-stream": [".vdbd"]
        }
      }]
  });

  const writable = await handle.createWritable();

  await writable.write(compressed);
  await writable.close();
}

async function loadProject() {
  const [fileHandle] = await window.showOpenFilePicker({
    multiple: false,
    types: [{
        description: "Viktr DB Designer Project",
        accept: {
          "application/octet-stream": [".vdbd"]
        }
      }]
  });

  const file = await fileHandle.getFile();
  const stream = file.stream().pipeThrough(new DecompressionStream("gzip"));
  const json = await new Response(stream).text();
  const model = JSON.parse(json);

  loadProjectModel(model);
}

async function createTableFromSql() {
  const editorId = "sqlEditor_" + crypto.randomUUID().replaceAll("-", "");

  const result = await Swal.fire({
    title: "SQL CREATE / SELECT",
    width: "1000px",
    background: "#1e1e1e",
    color: "#ffffff",
    showCancelButton: true,
    confirmButtonText: "Import",
    html: `<div id="${editorId}" style="height:500px;border:1px solid #444;"></div>`,
    didOpen: () => {
      const editor = ace.edit(editorId);

      editor.setTheme("ace/theme/monokai");
      editor.session.setMode("ace/mode/sql");
      editor.setValue("", -1);

      editor.focus();

      window.sqlImportEditor = editor;
    }
  });

  if (!result.isConfirmed) {
    return;
  }

  const sql = window.sqlImportEditor.getValue().trim();

  if (!sql) {
    return;
  }

  const normalizedSql = sql.replace(/^\s+/, "").toLowerCase();

  if (normalizedSql.startsWith("create table") || normalizedSql.startsWith("create temporary table")) {
    importCreateTable(sql);
    return;
  }

  if (normalizedSql.startsWith("select") || normalizedSql.startsWith("with ")) {
    importSelectTable(sql);
    return;
  }

  Swal.fire({
    icon: "error",
    title: "Invalid SQL",
    text: "Only CREATE TABLE or SELECT statements are supported."
  });
}

async function openDatabaseSettings() {
  databaseModel.settings ??= {
    host: "",
    username: "",
    password: "",
    database: "",
    port: 3306
  };

  const result = await Swal.fire({
    title: "Database Settings",
    width: 700,
    background: "#1e1e1e",
    color: "#ffffff",
    showCancelButton: true,
    showDenyButton: true,
    confirmButtonText: "Save",
    denyButtonText: "Test Connection",
    preDeny: async () => {

      const response = await fetch("/assets/programs/dbdesigner/php/check_connection.php", {
        method: "POST",
        body: new URLSearchParams({
          host: document.getElementById("dbHost").value,
          database: document.getElementById("dbDatabase").value,
          username: document.getElementById("dbUsername").value,
          password: document.getElementById("dbPassword").value,
          port: document.getElementById("dbPort").value
        })
      });

      const test = await response.json();

      if (test.success) {

        Swal.showValidationMessage(`
          <div style="color:#00ff88;font-weight:bold">
            Connection OK (${test.server_version})
          </div>`);

      } else {

        Swal.showValidationMessage(`
          <div style="color:#ff6b6b;font-weight:bold">
            ${test.message}
          </div>`);
      }

      return false;
    },
    html: `
      <div class="row g-3 text-start">

        <div class="col-5">
          <label class="form-label">Host</label>
          <input id="dbHost" class="form-control" value="${databaseModel.settings.host}">
        </div>

        <div class="col-5">
          <label class="form-label">Catalog</label>
          <input id="dbDatabase" class="form-control" value="${databaseModel.settings.database}">
        </div>

        <div class="col-2">
          <label class="form-label">Port</label>
          <input id="dbPort" type="number" class="form-control" value="${databaseModel.settings.port}">
        </div>

        <div class="col-6">
          <label class="form-label">Username</label>
          <input id="dbUsername" class="form-control" value="${databaseModel.settings.username}">
        </div>

        <div class="col-6">
          <label class="form-label">Password</label>
          <input id="dbPassword" type="password" class="form-control" value="${databaseModel.settings.password}">
        </div>
      </div>`
  });

  if (!result.isConfirmed) {
    return;
  }

  databaseModel.settings = {
    host: document.getElementById("dbHost").value.trim(),
    port: parseInt(document.getElementById("dbPort").value) || 3306,
    database: document.getElementById("dbDatabase").value.trim(),
    username: document.getElementById("dbUsername").value.trim(),
    password: document.getElementById("dbPassword").value
  };

}

async function reverseEngineering() {

  if (!databaseModel.settings) {
    await openDatabaseSettings();

    if (!databaseModel.settings) {
      return;
    }
  }

  Swal.fire({
    title: "Reverse Engineering",
    html: "Reading database structure...",
    background: "#1e1e1e",
    color: "#ffffff",
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  const response = await fetch("/assets/programs/dbdesigner/php/reverse_db.php", {
    method: "POST",
    body: new URLSearchParams({
      host: databaseModel.settings.host,
      database: databaseModel.settings.database,
      username: databaseModel.settings.username,
      password: databaseModel.settings.password,
      port: databaseModel.settings.port
    })
  });

  const result = await response.json();

  if (!result.success) {

    Swal.fire({
      icon: "error",
      title: "Reverse Engineering",
      text: result.message
    });

    return;
  }

  importReverseEngineeredModel(result);
}

async function exportGraph() {

  const bounds = getModelBounds();

  if (!bounds) {
    return;
  }

  Swal.fire({
    title: "Export Graph",
    html: "Exporting graph to image...",
    background: "#1e1e1e",
    color: "#ffffff",
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });

  const oldX = viewportX;
  const oldY = viewportY;
  const oldZoom = viewportZoom;

  const padding = 100;

  const availableWidth = viewportContainer.clientWidth - padding;
  const availableHeight = viewportContainer.clientHeight - padding;

  const zoomX = availableWidth / bounds.width;
  const zoomY = availableHeight / bounds.height;

  viewportZoom = Math.min(zoomX, zoomY);

  const modelCenterX = bounds.minX + bounds.width / 2;
  const modelCenterY = bounds.minY + bounds.height / 2;

  viewportX = viewportContainer.clientWidth / 2 - (modelCenterX * viewportZoom);
  viewportY = viewportContainer.clientHeight / 2 - (modelCenterY * viewportZoom);

  updateViewport();
  redrawRelations();

  await new Promise(resolve => setTimeout(resolve, 100));

  const dataUrl = await htmlToImage.toPng(viewportContainer, {
    pixelRatio: 3,
    backgroundColor: "#1e1e1e"
  });

  viewportX = oldX;
  viewportY = oldY;
  viewportZoom = oldZoom;

  updateViewport();
  redrawRelations();

  swal.close();

  const link = document.createElement("a");

  link.href = dataUrl;
  link.download = "database-model.png";

  link.click();
}

function selectAllTables() {
  document.querySelectorAll(".db-table").forEach(table => {
    selectTable(table, true);
  });
}

function invertSelection() {
  document.querySelectorAll(".db-table").forEach(table => {
    if (table.classList.contains("selected")) {
      unselectTable(table);
    } else {
      selectTable(table, true);
    }
  });
}

function loadProjectModel(model) {
  databaseModel.tables.length = 0;
  databaseModel.relations.length = 0;
  databaseModel.zones.length = 0;

  document.getElementById("tables-layer").replaceChildren();
  document.getElementById("relations").replaceChildren();

  selectedTables = [];

  databaseModel.tables.push(...(model.tables || []));
  databaseModel.relations.push(...(model.relations || []));
  databaseModel.zones.push(...(model.zones || []));
  databaseModel.settings = model.settings;

  databaseModel.tables.forEach(table => {
    renderTable(table);

    if (table.zoneId) {
      updateTableZone(table);
    }
  });

  refreshTablesList();
  refreshZonesList();
  redrawRelations();
  updateViewport();
}

function copySelectedTables() {
  clipboardTables = selectedTables.map(table => {
    const copy = JSON.parse(JSON.stringify(table));

    delete copy.element;

    return copy;
  });
}

function cutSelectedTables() {
  copySelectedTables();

  const ids = selectedTables.map(x => x.id);

  databaseModel.tables = databaseModel.tables.filter(x =>
    !ids.includes(x.id)
  );

  databaseModel.relations = databaseModel.relations.filter(x =>
    !ids.includes(x.sourceTableId) && !ids.includes(x.targetTableId)
  );

  document.getElementById("tables-layer").replaceChildren();

  databaseModel.tables.forEach(renderTable);

  clearSelection();

  refreshTablesList();
  refreshZonesList();

  redrawRelations();

}

function pasteTables() {
  if (clipboardTables.length === 0) {
    return;
  }

  clearSelection();

  for (const source of clipboardTables) {

    const table = structuredClone(source);
    table.id = crypto.randomUUID();
    table.x += 40;
    table.y += 40;

    databaseModel.tables.push(table);

    renderTable(table);

    selectTable(table.element, true);
  }

  redrawRelations();
  refreshTablesList();
}

function duplicateSelectedTables() {
  copySelectedTables();
  pasteTables();
}

function importCreateTable(sql) {

  const lines = sql.split(/\r?\n/).map(x => x.trim()).filter(x => x.length);

  if (lines.length === 0) {
    return;
  }

  const tableNameMatch = lines[0].match(/create\s+table\s+`?([a-z0-9_]+)`?/i);

  if (!tableNameMatch) {

    Swal.fire({
      icon: "error",
      title: "Invalid CREATE TABLE"
    });

    return;
  }

  const table = createEmptyTableObject(tableNameMatch[1]);

  let primaryKeyFields = [];

  for (let i = 1; i < lines.length; i++) {

    let line = lines[i];

    line = line.replace(/,$/, "");

    if (line.startsWith(")")) {
      continue;
    }

    const pkMatch = line.match(/^primary\s+key\s*\(([^)]*)\)/i);

    if (pkMatch) {
      primaryKeyFields = pkMatch[1].split(",").map(x => x.replace(/[` ]/g, ""));

      continue;
    }

    if (/^unique\s+/i.test(line) || /^key\s+/i.test(line) || /^index\s+/i.test(line) || /^constraint\s+/i.test(line) || /^foreign\s+/i.test(line)) {
      continue;
    }

    const firstSpace = line.indexOf(" ");

    if (firstSpace === -1) {
      continue;
    }

    const fieldName = line.substring(0, firstSpace).replace(/`/g, "");
    const definition = line.substring(firstSpace + 1);
    const typeMatch = definition.match(/^([a-z0-9]+)/i);

    if (!typeMatch) {
      continue;
    }

    const lengthMatch = definition.match(/\(([^)]*)\)/);

    table.fields.push({
      name: fieldName,
      type: typeMatch[1].toUpperCase(),
      length: lengthMatch ? lengthMatch[1] : "",
      not_null: /\bnot\s+null\b/i.test(definition),
      auto_increment: /\bauto_increment\b/i.test(definition),
      primary_key: false,
      default_value: "",
      comment: ""
    });

  }

  for (const field of table.fields) {

    if (primaryKeyFields.includes(field.name)) {
      field.primary_key = true;
    }

  }

  if (primaryKeyFields.length > 0) {

    table.indexes.push({
      name: `pk_${primaryKeyFields[0]}`,
      type: "PRIMARY",
      fields: [...primaryKeyFields]
    });

  }

  databaseModel.tables.push(table);

  renderTable(table);

  refreshTablesList();

}

function importSelectTable(sql) {
  const normalizedSql = sql.replace(/[\r\n]+/g, " ");
  const fromMatch = normalizedSql.match(/\bfrom\s+([a-z0-9_]+)/i);

  if (!fromMatch) {
    return;
  }

  const tableName = fromMatch[1];
  const table = createEmptyTableObject(tableName);
  const selectMatch = normalizedSql.match(/select\s+(.*?)\s+from\s+/i);

  if (!selectMatch) {
    return;
  }

  const fields = selectMatch[1].split(",").map(x => x.trim());

  let primaryFieldFound = false;

  for (let field of fields) {
    if (field === "*" || field.endsWith(".*")) {
      continue;
    }

    const aliasMatch = field.match(/\s+as\s+([a-z0-9_]+)/i);

    if (aliasMatch) {
      field = aliasMatch[1];
    } else {
      field = field.replace(/.*\./, "");
      field = field.replace(/`/g, "");
    }

    const isPrimaryKey = field.toLowerCase().startsWith("id_");

    if (isPrimaryKey) {
      primaryFieldFound = true;
    }

    table.fields.push({
      name: field,
      type: isPrimaryKey ? "INT" : "VARCHAR",
      length: isPrimaryKey ? "11" : "250",
      not_null: isPrimaryKey,
      auto_increment: isPrimaryKey,
      pk: isPrimaryKey,
      default_value: "",
      comment: ""
    });

  }

  if (!primaryFieldFound) {

    table.fields.unshift({
      name: `id_${tableName}`,
      type: "INT",
      length: "11",
      not_null: true,
      auto_increment: true,
      pk: true,
      default_value: "",
      comment: ""
    });

  }

  const pkField = table.fields.find(x => x.pk);

  if (pkField) {

    table.indexes.push({
      name: `pk_${pkField.name}`,
      type: "PRIMARY",
      fields: [pkField.name]
    });

  }

  databaseModel.tables.push(table);

  renderTable(table);

  refreshTablesList();
}

function createEmptyTableObject(name) {
  return {
    id: crypto.randomUUID(),
    name,
    x: 100,
    y: 100,
    fields: [],
    indexes: [],
    data: [],
    comment: "",
    charset: "utf8mb4",
    collation: "utf8mb4_general_ci",
    engine: "InnoDB"
  };
}

function importReverseEngineeredModel(model) {
  const existingNames = new Set(databaseModel.tables.map(x => x.name.toLowerCase()));

  const importedTables = [];
  const tableIdMap = {};

  let maxX = 100;
  let maxY = 100;

  databaseModel.tables.forEach(table => {
    maxX = Math.max(maxX, table.x || 0);
    maxY = Math.max(maxY, table.y || 0);
  });

  let index = 0;

  for (const sourceTable of model.tables) {

    if (existingNames.has(sourceTable.name.toLowerCase())) {
      continue;
    }

    const table = {
      id: crypto.randomUUID(),
      name: sourceTable.name,
      x: maxX + 400 + ((index % 5) * 350),
      y: maxY + (Math.floor(index / 5) * 250),
      fields: sourceTable.fields || [],
      indexes: sourceTable.indexes || [],
      data: [],
      comment: sourceTable.comment || "",
      charset: sourceTable.charset || "utf8mb4",
      collation: sourceTable.collation || "utf8mb4_general_ci",
      engine: sourceTable.engine || "InnoDB"
    };

    databaseModel.tables.push(table);

    tableIdMap[sourceTable.name.toLowerCase()] = table.id;

    importedTables.push(table);

    index++;
  }

  for (const table of importedTables) {
    renderTable(table);
  }

  for (const relation of model.relations || []) {

    const sourceTableId = tableIdMap[relation.sourceTable.toLowerCase()];
    const targetTableId = tableIdMap[relation.targetTable.toLowerCase()];

    if (!sourceTableId || !targetTableId) {
      continue;
    }

    const exists = databaseModel.relations.some(x =>
      x.sourceTableId === sourceTableId && x.sourceField === relation.sourceField && x.targetTableId === targetTableId && x.targetField === relation.targetField
    );

    if (exists) {
      continue;
    }

    databaseModel.relations.push({
      id: crypto.randomUUID(),
      sourceTableId,
      sourceField: relation.sourceField,
      targetTableId,
      targetField: relation.targetField
    });
  }

  refreshTablesList();
  redrawRelations();

  Swal.fire({
    icon: "success",
    title: "Reverse Engineering",
    text: `${importedTables.length} table(s) imported.`
  });
}

function getModelBounds() {

  if (databaseModel.tables.length === 0) {
    return null;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  databaseModel.tables.forEach(table => {
    minX = Math.min(minX, table.x);
    minY = Math.min(minY, table.y);

    maxX = Math.max(maxX, table.x + table.element.offsetWidth);
    maxY = Math.max(maxY, table.y + table.element.offsetHeight);
  });

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY
  };
}

function generateDDL() {
  const ddl = generateDatabaseDDL();
  const editorId = "ddl_" + crypto.randomUUID();

  Swal.fire({
    title: "Database DDL",
    width: "1200px",
    background: "#1e1e1e",
    color: "#fff",
    html: `
    <div style="margin-bottom:10px;text-align:right">

      <button id="btnCopyDDL" class="swal2-styled">
        Copy
      </button>

      <button id="btnSaveDDL" class="swal2-styled">
        Save
      </button>

    </div>
    <div id="${editorId}" style="height:600px"></div>`,
    showCloseButton: true,
    didOpen: () => {
      const editor = ace.edit(editorId);

      editor.setTheme("ace/theme/monokai");
      editor.session.setMode("ace/mode/sql");

      editor.setValue(ddl, -1);
      editor.setReadOnly(true);

      document.getElementById("btnCopyDDL").addEventListener("click", async () => {
        await navigator.clipboard.writeText(editor.getValue());

        Swal.fire({
          icon: "success",
          title: "Copied",
          timer: 1000,
          showConfirmButton: false
        });
      });

      document.getElementById("btnSaveDDL").addEventListener("click", async () => {
        const handle = await window.showSaveFilePicker({
          suggestedName: "database.sql",
          types: [{
              description: "SQL File",
              accept: {
                "text/sql": [".sql"]
              }
            }]
        });

        const writable = await handle.createWritable();
        await writable.write(editor.getValue());
        await writable.close();
      });
    }
  });
}

function generateDatabaseDDL() {
  const tables = [...databaseModel.tables].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return tables.map(generateTableDDL).join("\n\n");
}

function generateTableDDL(table) {

  const lines = [];

  for (const field of table.fields || []) {

    let line = `\`${field.name}\` ${field.type}`;
    if (field.length) {
      line += `(${field.length})`;
    }

    if (field.not_null) {
      line += " NOT NULL";
    }

    if (field.auto_increment) {
      line += " AUTO_INCREMENT";
    }

    if (field.default_value !== "" && field.default_value !== null && field.default_value !== undefined) {
      line += ` DEFAULT '${field.default_value}'`;
    }

    if (field.comment) {
      line += ` COMMENT '${field.comment.replaceAll("'", "''")}'`;
    }

    lines.push(line);
  }

  for (const index of table.indexes || []) {

    switch (index.type) {

      case "PRIMARY":
        lines.push(`PRIMARY KEY (${index.fields.map(x => `\`${x}\``).join(", ")})`);
        break;
      case "UNIQUE":
        lines.push(`UNIQUE KEY \`${index.name}\` (${index.fields.map(x => `\`${x}\``).join(", ")})`);
        break;
      case "FULLTEXT":
        lines.push(`FULLTEXT KEY \`${index.name}\` (${index.fields.map(x => `\`${x}\``).join(", ")})`);
        break;
      default:
        lines.push(`KEY \`${index.name}\` (${index.fields.map(x => `\`${x}\``).join(", ")})`);
        break;
    }
  }

  return `
CREATE TABLE \`${table.name}\` (
${lines.map(x => "  " + x).join(",\n")}
)
ENGINE=${table.engine || "InnoDB"}
DEFAULT CHARSET=${table.charset || "utf8mb4"}
COLLATE=${table.collation || "utf8mb4_general_ci"}
${table.comment ? `COMMENT='${table.comment.replaceAll("'", "''")}'` : ""}
;`.trim();
}

function alignSelectedTablesToGrid() {

  const tables = selectedTables.length ? selectedTables : databaseModel.tables;

  for (const table of tables) {

    table.x = Math.round(table.x / 40) * 40;
    table.y = Math.round(table.y / 40) * 40;

    table.element.style.left = table.x + "px";
    table.element.style.top = table.y + "px";
  }

  redrawRelations();
}

function autoSpaceSelectedTables() {
  const tables = selectedTables.length ? selectedTables : databaseModel.tables;

  let changed = true;

  while (changed) {
    changed = false;

    for (let i = 0; i < tables.length; i++) {
      for (let j = i + 1; j < tables.length; j++) {
        const a = tables[i];
        const b = tables[j];

        const ax1 = a.x;
        const ay1 = a.y;
        const ax2 = a.x + a.element.offsetWidth + 40;
        const ay2 = a.y + a.element.offsetHeight + 40;

        const bx1 = b.x;
        const by1 = b.y;
        const bx2 = b.x + b.element.offsetWidth;
        const by2 = b.y + b.element.offsetHeight;

        if (ax1 < bx2 && ax2 > bx1 && ay1 < by2 && ay2 > by1) {
          b.x += 40;
          b.y += 40;

          b.element.style.left = b.x + "px";
          b.element.style.top = b.y + "px";

          changed = true;
        }
      }
    }
  }

  redrawRelations();
}

function organizeModel() {

  if (databaseModel.tables.length === 0) {
    return;
  }

  const levels = {};

  for (const table of databaseModel.tables) {
    const hasIncoming = databaseModel.relations.some(r =>
      r.targetTableId === table.id
    );
    if (!hasIncoming) {
      levels[table.id] = 0;
    }
  }

  for (const table of databaseModel.tables) {
    if (levels[table.id] === undefined) {
      levels[table.id] = 0;
    }
  }

  let changed = true;
  let safety = 0;

  while (changed && safety < 1000) {
    changed = false;
    safety++;

    for (const relation of databaseModel.relations) {
      const sourceLevel = levels[relation.sourceTableId];
      const targetLevel = sourceLevel + 1;

      if (levels[relation.targetTableId] < targetLevel) {
        levels[relation.targetTableId] = targetLevel;
        changed = true;
      }
    }
  }

  const columns = {};

  for (const table of databaseModel.tables) {
    const level = levels[table.id] || 0;
    columns[level] ??= [];
    columns[level].push(table);
  }

  const horizontalSpacing = 450;
  const verticalSpacing = 80;

  for (const level of Object.keys(columns).sort((a, b) => a - b)) {
    const tables = columns[level];
    tables.sort((a, b) => a.name.localeCompare(b.name));

    let y = 100;

    for (const table of tables) {

      table.x = 100 + (parseInt(level) * horizontalSpacing);
      table.y = y;

      table.element.style.left = table.x + "px";
      table.element.style.top = table.y + "px";

      y += table.element.offsetHeight + verticalSpacing;
    }
  }

  redrawRelations();
}

document.getElementById("top-toolbar").addEventListener("click", event => {
  const button = event.target.closest(".toolbar-button");

  if (!button) {
    return;
  }

  switch (button.id) {

    case "btnNewProject":
      newProject();
      break;

    case "btnSaveProject":
      saveProject();
      break;

    case "btnLoadProject":
      loadProject();
      break;

    case "btnUndo":
      undo();
      break;

    case "btnRedo":
      redo();
      break;

    case "btnCut":
      cutSelectedTables();
      break;

    case "btnCopy":
      copySelectedTables();
      break;

    case "btnPaste":
      pasteTables();
      break;

    case "btnDuplicate":
      duplicateSelectedTables();
      break;

    case "btnSelectAll":
      selectAllTables();
      break;

    case "btnInvertSelection":
      invertSelection();
      break;

    case "btnCreateTable":
      createTableFromSql();
      break;

    case "btnDatabaseSettings":
      openDatabaseSettings();
      break;

    case "btnReverseEngineering":
      reverseEngineering();
      break;

    case "btnSyncDatabase":
      syncDatabase();
      break;

    case "btnExport":
      break;
  }

});

document.getElementById("top-toolbar").addEventListener("click", event => {

  const item = event.target.closest("[data-action]");

  if (!item) {
    return;
  }

  switch (item.dataset.action) {

    case "export_graph":
      exportGraph();
      break;

    case "html_report":
      exportHtmlReport();
      break;

    case "generate_ddl":
      generateDDL();
      break;
  }

});

document.getElementById("left-toolbar").addEventListener("click", event => {

  const button = event.target.closest(".tool-button");

  if (!button) {
    return;
  }

  switch (button.id) {

    case "btnAlignGrid":
      alignSelectedTablesToGrid();
      break;

    case "btnAutoSpace":
      autoSpaceSelectedTables();
      break;

    case "btnOrganizeModel":
      organizeModel();
      break;
  }

});