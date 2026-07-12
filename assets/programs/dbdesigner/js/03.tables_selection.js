function clearSelection() {
  document.querySelectorAll(".db-table.selected").forEach(x => {
    x.classList.remove("selected");
  });

  selectedTables = [];
}

function selectTableByObject(table, append = false) {
  if (!table) {
    return;
  }

  if (!append) {
    clearSelection();
  }

  if (!table.element.classList.contains("selected")) {
    table.element.classList.add("selected");
  }

  if (!selectedTables.includes(table)) {
    selectedTables.push(table);
}
}

function selectTable(tableElement, append = false) {

  if (!append) {
    clearSelection();
  }

  if (!tableElement.classList.contains("selected")) {
    tableElement.classList.add("selected");
  }

  const table = databaseModel.tables.find(x =>
    x.id === tableElement.dataset.id
  );

  if (!table) {
    return;
  }

  if (!selectedTables.includes(table)) {
    selectedTables.push(table);
}
}

function unselectTable(tableElement) {
  tableElement.classList.remove("selected");

  selectedTables = selectedTables.filter(x =>
    x.id !== tableElement.dataset.id
  );
}