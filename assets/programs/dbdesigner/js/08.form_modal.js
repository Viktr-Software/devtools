async function loadCharsets() {
  if (charsetsData) {
    return;
  }

  const response = await fetch("/assets/programs/dbdesigner/charsets.json");

  charsetsData = await response.json();
}

async function initializeCharsets() {
  await loadCharsets();

  fillCharsets();

  document.getElementById("tableCharset").value = "utf8mb4";

  fillCollations("utf8mb4");

  document.getElementById("tableCollation").value = "utf8mb4_general_ci";
}

async function openTableEditor(options = {}) {
  tableEditorContext = {
    mode: options.mode || "new",
    tableId: options.tableId || null,
    x: options.x || 0,
    y: options.y || 0
  };

  document.getElementById("tableEditorModal").classList.add("show");

  await initializeCharsets();

  if (tableEditorContext.mode === "edit") {
    const table = databaseModel.tables.find(x =>
      x.id === tableEditorContext.tableId
    );

    if (!table) {
      return;
    }

    document.getElementById("tableCharset").value = table.charset || "utf8mb4";

    fillCollations(table.charset || "utf8mb4");

    document.getElementById("tableCollation").value = table.collation || "utf8mb4_general_ci";

    loadTableIntoEditor(table);
  } else {
    clearTableEditor();

    document.getElementById("tableCharset").value = "utf8mb4";

    fillCollations("utf8mb4");

    document.getElementById("tableCollation").value = "utf8mb4_general_ci";
}
}

async function deleteField() {
  if (!selectedFieldRow) {
    return;
  }

  const fieldName = selectedFieldRow.querySelector(".field-name").value;
  const isPrimary = fieldName.toLowerCase() === getPrimaryFieldName().toLowerCase();

  if (isPrimary) {
    const result = await Swal.fire({
      title: "Delete primary key?",
      text: "The primary index will also be removed.",
      icon: "warning",
      showCancelButton: true
    });

    if (!result.isConfirmed) {
      return;
    }

    document.querySelector("#indexesTable tbody").innerHTML = "";
    document.querySelector("#indexFieldsTable tbody").innerHTML = "";
  }

  selectedFieldRow.remove();

  selectedFieldRow = null;

  refreshDataTableStructure();
}

async function deleteIndex() {
  if (!selectedIndexRow) {
    return;
  }

  const type = selectedIndexRow.querySelector(".index-type").value;

  if (type === "PRIMARY") {
    await Swal.fire({
      icon: "warning",
      title: "Primary key cannot be removed here."
    });

    return;
  }

  selectedIndexRow.remove();

  document.querySelector("#indexFieldsTable tbody").innerHTML = "";

  selectedIndexRow = null;
}

async function clearDataRows() {
  const result = await Swal.fire({
    title: "Delete all records?",
    icon: "warning",
    showCancelButton: true
  });

  if (!result.isConfirmed) {
    return;
  }

  document.querySelector("#dataTable tbody").innerHTML = "";
}

function getFieldTypesOptions(selectedValue) {
  const types = [
    "BIGINT",
    "BINARY",
    "BIT",
    "BLOB",
    "BOOLEAN",
    "CHAR",
    "DATE",
    "DATETIME",
    "DECIMAL",
    "DOUBLE",
    "ENUM",
    "FLOAT",
    "INT",
    "JSON",
    "LONGBLOB",
    "LONGTEXT",
    "MEDIUMBLOB",
    "MEDIUMINT",
    "MEDIUMTEXT",
    "SET",
    "SMALLINT",
    "TEXT",
    "TIME",
    "TIMESTAMP",
    "TINYBLOB",
    "TINYINT",
    "TINYTEXT",
    "VARBINARY",
    "VARCHAR",
    "YEAR"
  ];

  return types.map(type => `<option value="${type}" ${type === selectedValue ? "selected" : ""}>${type}</option>`).join("");
}

function addFieldRow(field) {
  const tbody = document.querySelector("#fieldsTable tbody");
  const row = document.createElement("tr");

  row.innerHTML = `
    <td><input class="field-name" value="${field.name || ""}"></td>
    <td>
      <select class="field-type">${getFieldTypesOptions(field.type || "VARCHAR")}</select>
    </td>
    <td><input value="${field.length || ""}"></td>
    <td><input type="checkbox" ${field.not_null ? "checked" : ""}></td>
    <td><input type="checkbox" ${field.auto_increment ? "checked" : ""}></td>
    <td><input type="checkbox" ${field.pk ? "checked" : ""}></td>
    <td><input value="${field.default_value || ""}"></td>
    <td><input value="${field.comment || ""}"></td>`;

  tbody.appendChild(row);

  return row;
}

function loadTableIntoEditor(table) {
  clearTableEditor();

  document.getElementById("tableName").value = table.name || "";
  document.getElementById("tableComment").value = table.comment || "";

  document.getElementById("tableCharset").value = table.charset || "utf8mb4";

  fillCollations(table.charset || "utf8mb4");

  document.getElementById("tableCollation").value = table.collation || "utf8mb4_general_ci";
  document.getElementById("tableEngine").value = table.engine || "InnoDB";

  document.querySelector("#indexesTable tbody").innerHTML = "";

  for (const field of (table.fields || [])) {
    const row = addFieldRow(field);
    applyFieldRules(row);
  }

  for (const index of (table.indexes || [])) {

    const row = document.createElement("tr");
    row._index = structuredClone(index);

    row.innerHTML = `
    <td><input class="index-name" value="${index.name}"></td>
    <td>
      <select class="index-type">
        <option value="PRIMARY" ${index.type === "PRIMARY" ? "selected" : ""}>PRIMARY</option>
        <option value="INDEX" ${index.type === "INDEX" ? "selected" : ""}>INDEX</option>
        <option value="UNIQUE" ${index.type === "UNIQUE" ? "selected" : ""}>UNIQUE</option>
        <option value="FULLTEXT" ${index.type === "FULLTEXT" ? "selected" : ""}>FULLTEXT</option>
      </select>
    </td>`;

    document.querySelector("#indexesTable tbody").appendChild(row);
  }

  refreshDataTableStructure();
}

function fillCharsets() {
  const charset = document.getElementById("tableCharset");

  charset.innerHTML = "";

  Object.keys(charsetsData).sort().forEach(name => {

    const option = document.createElement("option");

    option.value = name;
    option.textContent = name;

    charset.appendChild(option);
  });
}

function fillCollations(charsetName) {
  const collation = document.getElementById("tableCollation");

  collation.innerHTML = "";

  const collations = charsetsData[charsetName] || [];

  for (const value of collations) {

    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;

    collation.appendChild(option);
  }
}

function closeTableEditor() {
  document.getElementById("tableEditorModal").classList.remove("show");
}

function saveTableEditor() {
  let table;

  if (tableEditorContext.mode === "new") {
    table = createTable(document.getElementById("tableName").value, tableEditorContext.x, tableEditorContext.y);
  } else {

    table = databaseModel.tables.find(x =>
      x.id === tableEditorContext.tableId
    );

    if (!table) {
      return;
    }

    table.name = document.getElementById("tableName").value;
    table.element.querySelector(".db-table-title").textContent = table.name;
  }

  table.fields = [];
  table.indexes = [];

  document.querySelectorAll("#fieldsTable tbody tr").forEach(row => {
    table.fields.push({
      name: row.querySelector(".field-name").value,
      type: row.querySelector(".field-type").value,
      length: row.cells[2].querySelector("input").value,
      not_null: row.cells[3].querySelector("input").checked,
      auto_increment: row.cells[4].querySelector("input").checked,
      pk: row.cells[5].querySelector("input").checked,
      default_value: row.cells[6].querySelector("input").value,
      comment: row.cells[7].querySelector("input").value
    });
  });

  document.querySelectorAll("#indexesTable tbody tr").forEach(row => {
    const txtName = row.querySelector(".index-name");
    const cboType = row.querySelector(".index-type");

    table.indexes.push({
      name: txtName ? txtName.value : row.cells[0].textContent,
      type: cboType ? cboType.value : row.cells[1].textContent,
      fields: [...(row._index?.fields || [])]
    });
  });

  table.charset = document.getElementById("tableCharset").value;
  table.collation = document.getElementById("tableCollation").value;
  table.engine = document.getElementById("tableEngine").value;
  table.comment = document.getElementById("tableComment").value;

  renderTableFields(table);

  refreshTablesList();

  closeTableEditor();
}

function clearTableEditor() {
  document.getElementById("tableName").value = "new_table";
  document.getElementById("tableComment").value = "";

  document.getElementById("autoIncrement").value = "1";

  document.getElementById("tableCharset").value = "utf8mb4";

  fillCollations("utf8mb4");

  document.getElementById("tableCollation").value = "utf8mb4_general_ci";
  document.getElementById("tableEngine").value = "InnoDB";

  document.getElementById("tableTemplate").value = "";

  document.querySelector("#fieldsTable tbody").innerHTML = "";
  document.querySelector("#indexesTable tbody").innerHTML = "";
  document.querySelector("#indexFieldsTable tbody").innerHTML = "";
  document.querySelector("#dataTable thead").innerHTML = "";
  document.querySelector("#dataTable tbody").innerHTML = "";

  selectedFieldRow = null;
  selectedIndexRow = null;
  selectedDataRow = null;
}

function getTableName() {
  return document.getElementById("tableName").value.trim() || "new_table";
}

function getPrimaryFieldName() {
  return `id_${getTableName()}`;
}

function getPrimaryIndexName() {
  return `pk_${getPrimaryFieldName()}`;
}

function getUniqueColumnName() {
  const names = [...document.querySelectorAll("#fieldsTable tbody tr")].map(x => x.querySelector(".field-name").value.toLowerCase());

  if (!names.includes("new_column")) {
    return "new_column";
  }

  let index = 1;

  while (names.includes(`new_column_${index}`)) {
    index++;
  }

  return `new_column_${index}`;
}

function getSelectedFieldIndex() {
  if (!selectedFieldRow) {
    return -1;
  }

  return [...selectedFieldRow.parentNode.children].indexOf(selectedFieldRow);
}

function applyFieldRules(row) {
  const txtName = row.querySelector(".field-name");
  const cboType = row.querySelector(".field-type");

  const txtLength = row.cells[2].querySelector("input");
  const chkNN = row.cells[3].querySelector("input");
  const chkAI = row.cells[4].querySelector("input");
  const chkPK = row.cells[5].querySelector("input");

  const txtDefault = row.cells[6].querySelector("input");

  const fieldName = txtName.value.trim().toLowerCase();
  const fieldType = cboType.value.toUpperCase();

  if (chkPK.checked) {
    document.querySelectorAll("#fieldsTable tbody tr").forEach(r => {
      if (r === row) {
        return;
      }

      r.cells[5].querySelector("input").checked = false;
    });

    chkNN.checked = true;
  }

  if (chkAI.checked) {
    document.querySelectorAll("#fieldsTable tbody tr").forEach(r => {
      if (r === row) {
        return;
      }

      r.cells[4].querySelector("input").checked = false;
    });

    chkNN.checked = true;
  }

  switch (fieldName) {
    case "date_created":
    case "date_modified":
    case "date_updated":
      cboType.value = "DATETIME";
      txtLength.value = "";
      txtDefault.value = "CURRENT_TIMESTAMP()";

      return;
  }

  if (fieldName.startsWith("id_")) {
    cboType.value = "INT";

    if (!txtLength.value) {
      txtLength.value = "11";
    }

    if (!txtDefault.value) {
      txtDefault.value = "0";
    }
  }

  switch (fieldType) {
    case "BIGINT":
      txtLength.value = "20";
      txtDefault.value = "0";
      break;
    case "INT":
      txtLength.value = "11";
      txtDefault.value = "0";
      break;
    case "MEDIUMINT":
      txtLength.value = "9";
      txtDefault.value = "0";
      break;
    case "SMALLINT":
      txtLength.value = "6";
      txtDefault.value = "0";
      break;
    case "TINYINT":
      txtLength.value = "4";
      txtDefault.value = "0";
      break;
    case "BOOLEAN":
      txtLength.value = "1";
      txtDefault.value = "1";
      break;
    case "VARCHAR":
      txtLength.value = "250";
      break;
    case "CHAR":
      txtLength.value = "1";
      break;
    case "DECIMAL":
      txtLength.value = "9,2";
      txtDefault.value = "0.00";
      break;
    case "FLOAT":
    case "DOUBLE":
      txtLength.value = "";
      txtDefault.value = "0.00";
      break;
    case "TEXT":
    case "LONGTEXT":
    case "MEDIUMTEXT":
    case "TINYTEXT":
    case "DATE":
    case "DATETIME":
    case "TIME":
    case "TIMESTAMP":
    case "JSON":
    case "BLOB":
    case "LONGBLOB":
    case "MEDIUMBLOB":
    case "TINYBLOB":
      txtLength.value = "";
      break;
  }
}

function addField() {
  const tbody = document.querySelector("#fieldsTable tbody");
  const isFirstField = tbody.children.length === 0;
  const row = document.createElement("tr");

  if (isFirstField) {
    row.innerHTML = `
            <td><input class="field-name" value="${getPrimaryFieldName()}"></td>
            <td><select class="field-type">${getFieldTypesOptions("INT")}</td>
            <td><input value="11"></td>
            <td><input type="checkbox" checked></td>
            <td><input type="checkbox" checked></td>
            <td><input type="checkbox" checked></td>
            <td><input></td>
            <td><input></td>`;

    createPrimaryIndex();
  } else {
    row.innerHTML = `
            <td><input class="field-name" value="${getUniqueColumnName()}"></td>
            <td><select class="field-type">${getFieldTypesOptions("VARCHAR")}</td>
            <td><input value="250"></td>
            <td><input type="checkbox"></td>
            <td><input type="checkbox"></td>
            <td><input type="checkbox"></td>
            <td><input></td>
            <td><input></td>`;
  }

  tbody.appendChild(row);

  document.querySelectorAll("#fieldsTable tbody tr").forEach(x => {
    x.classList.remove("selected");
  });

  row.classList.add("selected");

  selectedFieldRow = row;

  refreshDataTableStructure();
}

function createPrimaryIndex() {
  const index = {
    name: getPrimaryIndexName(),
    type: "PRIMARY",
    fields: [
      getPrimaryFieldName()
    ]
  };

  const tbody = document.querySelector("#indexesTable tbody");

  tbody.innerHTML = "";

  const row = document.createElement("tr");

  row._index = index;

  row.innerHTML = `
          <td>${index.name}</td>
          <td>${index.type}</td>`;

  tbody.appendChild(row);

  renderIndexFields(index);
}

function moveFieldUp() {
  if (!selectedFieldRow) {
    return;
  }

  const previous = selectedFieldRow.previousElementSibling;

  if (!previous) {
    return;
  }

  previous.before(selectedFieldRow);
}

function moveFieldDown() {
  if (!selectedFieldRow) {
    return;
  }

  const next = selectedFieldRow.nextElementSibling;

  if (!next) {
    return;
  }

  next.after(selectedFieldRow);
}

function makePrimaryKey() {
  if (!selectedFieldRow) {
    return;
  }

  document.querySelectorAll("#fieldsTable tbody tr").forEach(row => {
    row.cells[3].querySelector("input").checked = false;
    row.cells[4].querySelector("input").checked = false;
    row.cells[5].querySelector("input").checked = false;
  });

  selectedFieldRow.cells[3].querySelector("input").checked = true;
  selectedFieldRow.cells[4].querySelector("input").checked = true;
  selectedFieldRow.cells[5].querySelector("input").checked = true;

  const fieldName = selectedFieldRow.querySelector(".field-name").value;

  document.querySelector("#indexesTable tbody").innerHTML = `
          <tr>
            <td>pk_${fieldName}</td>
            <td>PRIMARY</td>
          </tr>`;

  document.querySelector("#indexFieldsTable tbody").innerHTML = `
        <tr>
          <td>${fieldName}</td>
        </tr>`;

  refreshDataTableStructure();
}

function getUniqueIndexName() {
  const names = [...document.querySelectorAll("#indexesTable tbody tr")].map(x => x.cells[0].textContent.toLowerCase());

  if (!names.includes("idx_new")) {
    return "idx_new";
  }

  let index = 1;

  while (names.includes(`idx_new_${index}`)) {
    index++;
  }

  return `idx_new_${index}`;
}

function addIndex() {
  const index = {
    name: getUniqueIndexName(),
    type: "INDEX",
    fields: []
  };

  const row = document.createElement("tr");

  row._index = index;

  row.innerHTML = `
          <td><input class="index-name" value="${index.name}"></td>
          <td>
            <select class="index-type">
              <option value="INDEX">INDEX</option>
              <option value="UNIQUE">UNIQUE</option>
              <option value="FULLTEXT">FULLTEXT</option>
              <option value="SPATIAL">SPATIAL</option>
            </select>
          </td>`;

  document.querySelector("#indexesTable tbody").appendChild(row);

  selectIndexRow(row);
}

function selectIndexRow(row) {
  document.querySelectorAll("#indexesTable tbody tr").forEach(x => {
    x.classList.remove("selected");
  });

  row.classList.add("selected");

  selectedIndexRow = row;

  renderIndexFields(row._index);
}

function addFieldToIndex() {
  if (!selectedFieldRow || !selectedIndexRow) {
    return;
  }

  const fieldName = selectedFieldRow.querySelector(".field-name").value;

  const index = selectedIndexRow._index;

  if (index.fields.includes(fieldName)) {
    return;
  }

  index.fields.push(fieldName);

  renderIndexFields(index);
}

function clearIndexFields() {
  if (!selectedIndexRow) {
    return;
  }

  selectedIndexRow._index.fields = [];

  renderIndexFields(selectedIndexRow._index);
}

function renderIndexFields(index) {
  const tbody = document.querySelector("#indexFieldsTable tbody");

  tbody.innerHTML = "";

  for (const field of index.fields) {

    const row = document.createElement("tr");
    row.innerHTML = `<td>${field}</td>`;

    tbody.appendChild(row);
  }
}

function getDataFields() {
  const fields = [];

  document.querySelectorAll("#fieldsTable tbody tr").forEach(row => {

    const name = row.querySelector(".field-name").value;

    const ai = row.cells[4].querySelector("input").checked;
    const pk = row.cells[5].querySelector("input").checked;

    if (pk && ai) {
      return;
    }

    fields.push({
      name,
      defaultValue: row.cells[6].querySelector("input").value
    });

  });

  return fields;
}

function refreshDataTableStructure() {
  const fields = getDataFields();
  const thead = document.querySelector("#dataTable thead");
  const tbody = document.querySelector("#dataTable tbody");
  const oldCount = thead.querySelectorAll("th").length;
  const newCount = fields.length;

  thead.innerHTML = `<tr>${fields.map(x => `<th>${x.name}</th>`).join("")}</tr>`;

  if (newCount > oldCount) {
    const newFields = fields.slice(oldCount);

    tbody.querySelectorAll("tr").forEach(row => {

      for (const field of newFields) {
        const td = document.createElement("td");
        td.innerHTML = `<input type="text" value="${field.defaultValue || ""}">`;

        row.appendChild(td);
      }

    });

  } else if (newCount < oldCount) {
    const removeCount = oldCount - newCount;

    tbody.querySelectorAll("tr").forEach(row => {

      for (let i = 0; i < removeCount; i++) {

        if (row.lastElementChild) {
          row.lastElementChild.remove();
        }
      }
    });
  }
}

function addDataRow() {
  const fields = getDataFields();
  const row = document.createElement("tr");

  row.innerHTML = fields.map(field => `
          <td>
            <input type="text" value="${field.defaultValue || ""}">
          </td>`).join("");

  document.querySelector("#dataTable tbody").appendChild(row);
}

function deleteDataRow() {
  if (!selectedDataRow) {
    return;
  }

  selectedDataRow.remove();

  selectedDataRow = null;
}

function applyTemplate(templateName) {

  clearTableEditor();

  const template = TABLE_TEMPLATES[templateName.trim().replaceAll(" ", "_")];

  if (!template) {
    return;
  }

  clearTableEditor();

  document.getElementById("tableName").value = templateName.trim().replaceAll(" ", "_");

  for (const field of template.fields) {

    addField();
    const row = document.querySelector("#fieldsTable tbody tr:last-child");

    row.querySelector(".field-name").value = field.name;
    row.querySelector(".field-type").value = field.type;

    row.cells[2].querySelector("input").value = field.length || "";
    row.cells[3].querySelector("input").checked = !!field.not_null;
    row.cells[4].querySelector("input").checked = !!field.auto_increment;
    row.cells[5].querySelector("input").checked = !!field.pk;

    applyFieldRules(row);
  }

  refreshDataTableStructure();
}

document.querySelector("#dataTable tbody").addEventListener("click", e => {
  const row = e.target.closest("tr");

  if (!row) {
    return;
  }

  document.querySelectorAll("#dataTable tbody tr").forEach(x => {
    x.classList.remove("selected");
  });

  row.classList.add("selected");

  selectedDataRow = row;

});

document.getElementById("btnCancelTable").addEventListener("click", () => {
  closeTableEditor();
});

document.querySelector(".db-tabs-left").addEventListener("click", e => {
  const button = e.target.closest("button");

  if (!button) {
    return;
  }

  document.querySelectorAll(".db-tabs-left button").forEach(x => {
    x.classList.remove("active");
  });

  document.querySelectorAll(".tab-page").forEach(x => {
    x.classList.remove("active");
  });

  button.classList.add("active");

  switch (button.dataset.tab) {

    case "structure":
      document.getElementById("tabStructure").classList.add("active");
      break;

    case "data":
      document.getElementById("tabData").classList.add("active");
      break;

    case "comments":
      document.getElementById("tabComments").classList.add("active");
      break;
  }

});

document.getElementById("tableCharset").addEventListener("change", e => {
  fillCollations(e.target.value);
});

document.querySelector("#fieldsTable tbody").addEventListener("click", e => {

  const row = e.target.closest("tr");

  if (!row) {
    return;
  }

  document.querySelectorAll("#fieldsTable tbody tr").forEach(x => {
    x.classList.remove("selected");
  });

  row.classList.add("selected");

  selectedFieldRow = row;

});

document.querySelector("#indexesTable tbody").addEventListener("click", e => {

  const row = e.target.closest("tr");

  if (!row) {
    return;
  }

  selectIndexRow(row);

});

document.querySelector("#fieldsTable tbody").addEventListener("change", e => {

  const row = e.target.closest("tr");

  if (!row) {
    return;
  }

  applyFieldRules(row);

});

document.getElementById("tableTemplate").addEventListener("change", e => {
  applyTemplate(e.target.value);
});

document.getElementById("btnAddField").addEventListener("click", addField);

document.getElementById("btnDeleteField").addEventListener("click", deleteField);

document.getElementById("btnFieldUp").addEventListener("click", moveFieldUp);

document.getElementById("btnFieldDown").addEventListener("click", moveFieldDown);

document.getElementById("btnPrimaryKey").addEventListener("click", makePrimaryKey);

document.getElementById("btnAddIndex").addEventListener("click", addIndex);

document.getElementById("btnDeleteIndex").addEventListener("click", deleteIndex);

document.getElementById("btnClearIndexFields").addEventListener("click", clearIndexFields);

document.getElementById("btnAddFieldToIndex").addEventListener("click", addFieldToIndex);

document.getElementById("btnAddRecord").addEventListener("click", addDataRow);

document.getElementById("btnDeleteRecord").addEventListener("click", deleteDataRow);

document.getElementById("btnClearRecords").addEventListener("click", clearDataRows);

document.getElementById("btnSaveTable").addEventListener("click", saveTableEditor);