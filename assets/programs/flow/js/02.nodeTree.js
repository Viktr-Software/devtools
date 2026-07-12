function sortTree(nodes) {
  nodes.sort((a, b) => a.title.localeCompare(b.title));
  for (const node of nodes) {
    if (node.children) {
      sortTree(node.children);
    }
  }
}

async function loadNodesTree() {
  const response = await fetch('/assets/programs/flow/js/nodes.json');

  console.log(response);

  if (!response.ok) {
    throw new Error('Failed to load nodes.json');
  }

  const nodes = await response.json();

  NodesDefinitions = nodes;

  for (const node of nodes) {
    if (node.folder && node.children) {
      node.data = {count: node.children.length};
    }
  }

  sortTree(nodes);

  $.ui.fancytree.debugLevel = 0;

  $("#flow-sidebar").fancytree({
    extensions: ["filter"],
    filter: {
      autoApply: true,
      autoExpand: true,
      counter: false,
      fuzzy: false,
      hideExpandedCounter: true,
      hideExpanders: false,
      mode: "hide"
    },
    source: nodes,
    dblclick(event, data) {

      if (data.node.folder) {
        return;
      }

      pushUndo();

      const node = createNode(data.node.data.node, (400 - FlowViewport.x) / FlowViewport.zoom, (200 - FlowViewport.y) / FlowViewport.zoom);
      if (!node) {
        return;
      }

      const element = node.render();
      document.getElementById("flow-viewport").appendChild(element);
      FlowGraph.nodes.push(node);
    },
    click(event, data) {

      if (data.targetType !== "title") {
        return;
      }

      if (data.node.folder) {
        data.node.toggleExpanded();
      }
    },
    expand(event, data) {

      if (searchingNodes) {
        return;
      }

      const node = data.node;
      if (!node.folder) {
        return;
      }

      node.getParent().visit(child => {
        if (child !== node && child.folder) {
          child.setExpanded(false);
        }
      });
    },
    renderNode(event, data) {

      if (data.node.folder && data.node.data?.count) {
        const title = data.node.span.querySelector(".fancytree-title");

        title.innerHTML = `<span class="badge bg-primary ms-1" style="min-width: 30px">${data.node.data.count}</span> ${data.node.title}`;
      }

      const description = data.node.data?.description;

      if (description) {

        const span = data.node.span;

        span.setAttribute("data-bs-toggle", "tooltip");
        span.setAttribute("data-bs-placement", "right");
        span.setAttribute("data-bs-html", "true");
        span.setAttribute("data-bs-title", `
          <div style="max-width:300px">
            <b>${data.node.title}</b><hr class="my-1">
            ${description}
          </div>`);

        bootstrap.Tooltip.getOrCreateInstance(span, {
          html: true
        });
      }

      if (!data.node.folder) {

        data.node.span.draggable = true;

        data.node.span.addEventListener("dragstart", e => {

          e.dataTransfer.setData("application/flow-node", JSON.stringify({
            node: data.node.data.node
          }));

          e.dataTransfer.effectAllowed = "copy";
        });
      }
    },
    icon(event, data) {

      const node = data.node;
      if (!node.folder) {
        return NODE_ICONS[node.icon];
      }

      return `fa-duotone fa-${NODE_ICONS[node.title]}` || "fa-duotone fa-folder";
    }
  });
}

function buildFancyTree(nodes) {

  const groups = {};

  for (const node of nodes) {

    const type = node.Type || "OTHER";
    if (!groups[type]) {
      groups[type] = {
        type: type,
        folder: true,
        expanded: true,
        children: []
      };
    }

    groups[type].children.push({
      title: node.Title || "Unnamed",
      icon: NODE_ICONS[type],
      data: {
        id: node.ID || "",
        type: node.Type || "",
        node: node.RealName || "",
        description: node.Description || ""
      }
    });
  }

  return Object.values(groups).sort((a, b) => a.type.localeCompare(b.type)).map(group => ({
      title: `${group.type} (${group.children.length})`,
      folder: true,
      expanded: true,
      children: group.children
    }));
}