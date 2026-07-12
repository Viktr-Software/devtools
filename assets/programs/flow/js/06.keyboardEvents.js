function refreshVariableLists() {

  for (const node of FlowGraph.nodes) {

    if (typeof node.populateVariables === "function") {
      node.populateVariables();
    }
  }
}

function getSelectedNodes() {
  return FlowGraph.nodes.filter(x => x.element.classList.contains("selected"));
}

function deleteSelection() {

  clearUndoRedo();

  if (selectedConnection) {
    FlowGraph.connections = FlowGraph.connections.filter(x => x !== selectedConnection);

    selectedConnection = null;

    redrawConnections();

    refreshVariableLists();

    updateHiddenFields();

    return;
  }

  const selectedNodes = FlowGraph.nodes.filter(x =>
    x.element.classList.contains("selected") && !(x instanceof ProgramBeginNode) && !(x instanceof ProgramEndNode)
  );

  if (selectedNodes.length === 0) {
    return;
  }

  for (const node of selectedNodes) {

    node.element.classList.add("flow-node-removing");
    setTimeout(() => {
      node.element.remove();
    }, 150);

    FlowGraph.connections = FlowGraph.connections.filter(connection =>
      !node.element.contains(connection.portA) && !node.element.contains(connection.portB)
    );
  }

  FlowGraph.nodes = FlowGraph.nodes.filter(x =>
    !(x.element.classList.contains("selected") && !(x instanceof ProgramBeginNode) && !(x instanceof ProgramEndNode))
  );

  redrawConnections();
}

function selectAllNodes() {

  for (const node of FlowGraph.nodes) {
    node.element.classList.add("selected");
  }

  selectedNode = FlowGraph.nodes[0] ?? null;
}

function handleKeyboardShortcuts(event) {

  const tag = event.target.tagName;

  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target.isContentEditable) {
    return;
  }

  switch (true) {

    case event.key === "Delete":
      deleteSelection();
      break;

    case event.ctrlKey && event.key.toLowerCase() === "x":
      cutSelection();
      break;

    case event.ctrlKey && event.key.toLowerCase() === "c":
      copySelection();
      break;

    case event.ctrlKey && event.key.toLowerCase() === "v":
      pasteSelection();
      break;

    case event.ctrlKey && event.key.toLowerCase() === "d":
      event.preventDefault();

      copySelection();
      pasteSelection();
      break;

    case event.ctrlKey && event.key.toLowerCase() === "a":
      selectAllNodes();
      break;

    case event.ctrlKey && event.key.toLowerCase() === "s":
      event.preventDefault();

      saveGraph();
      break;

    case event.ctrlKey && event.key.toUpperCase() === "Z":
      createGroupFromSelection();
      break;
  }
}

document.addEventListener("keydown", handleKeyboardShortcuts);