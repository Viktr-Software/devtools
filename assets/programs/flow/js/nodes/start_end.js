class ProgramBeginNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Flow Start", x, y, NODE_COLORS.FLOW, 150);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id, false, true) + nodeDisplay(NODE_ICONS.FLOW, this.title, [], false);

    this.element = node;

    return node;
  }
}

class ProgramEndNode extends FlowNode {

  constructor(x = 100, y = 100) {
    super("Flow End", x, y, NODE_COLORS.FLOW, 140);
  }

  render() {

    const node = this.createElement();

    node.innerHTML = createExecPorts(this.id, true, false) + nodeDisplay(NODE_ICONS.FLOW, this.title, [], false);

    this.element = node;

    return node;
  }
}

