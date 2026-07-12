let cssEditor = null;
let cssToolsMode = 'minify';

function initCssTools() {
  document.getElementById('cssToolsMode').addEventListener('click', event => {
    const button = event.target.closest('.css-tools-mode-button');

    console.log(button);

    if (!button)
      return;

    document.querySelectorAll('.css-tools-mode-button').forEach(item => {
      item.classList.remove('selected');
      item.setAttribute('aria-pressed', 'false');
    });

    button.classList.add('selected');
    button.setAttribute('aria-pressed', 'true');

    cssToolsMode = button.dataset.mode;
    setStatus(getModeLabel(cssToolsMode));
  });

  if (typeof ace === 'undefined') {
    console.error('ACE não foi carregado.');
    return;
  }

  cssEditor = ace.edit('cssEditor');
  cssEditor.setTheme('ace/theme/tomorrow_night');
  cssEditor.session.setMode('ace/mode/css');
  cssEditor.session.setUseWorker(false);
  cssEditor.session.setTabSize(2);
  cssEditor.session.setUseSoftTabs(true);
  cssEditor.session.setUseWrapMode(false);
  cssEditor.setShowPrintMargin(false);
  cssEditor.setFontSize(14);

  document.getElementById('btnRun').addEventListener('click', runCssTool);
  document.getElementById('btnCopy').addEventListener('click', copyCss);
  document.getElementById('btnClear').addEventListener('click', clearCss);

  cssEditor.session.on('change', updateEditorStats);

  cssEditor.commands.addCommand({
    name: 'runCssTool',
    bindKey: {
      win: 'Ctrl-Enter',
      mac: 'Command-Enter'
    },
    exec: runCssTool
  });

  updateEditorStats();
  setStatus('Ready');
}

if (document.readyState === 'loading')
  document.addEventListener('DOMContentLoaded', initCssTools);
else
  initCssTools();

function runCssTool() {
  const source = cssEditor.getValue();

  if (!source.trim()) {
    showToast('The editor is empty.', 'warning');
    return;
  }

  try {
    let result = '';


    if (cssToolsMode === 'minify')
      result = minifyCss(source);
    else if (cssToolsMode === 'inflate')
      result = inflateCss(source);
    else if (cssToolsMode === 'organize')
      result = organizeCss(source);

    cssEditor.setValue(result, -1);
    cssEditor.clearSelection();
    updateEditorStats();
    setStatus('Completed');
    showToast(getModeLabel(cssToolsMode) + ' completed.', 'success');


  } catch (error) {
    console.error(error);
    setStatus('Error');
    showToast(error.message || 'Unable to process the CSS.', 'error');
  }
}

function minifyCss(css) {
  css = removeCssComments(css);
  css = css.replace(/\s+/g, ' ');
  css = css.replace(/\s*([{}:;,>+~])\s*/g, '$1');
  css = css.replace(/;}/g, '}');
  css = css.replace(/\s*!important/gi, '!important');
  css = css.replace(/(^|[{:;,])\s+/g, '$1');
  css = css.replace(/\s+([}])/g, '$1');
  return css.trim();
}

function inflateCss(css) {
  css = removeCssComments(css).trim();

  let result = '';
  let indent = 0;
  let token = '';
  let quote = '';
  let escaped = false;
  let parentheses = 0;

  const flushToken = trimCssToken => {
    const value = trimCssToken ? token.trim() : token;


    if (value)
      result += value;

    token = '';


  };

  for (let i = 0; i < css.length; i++) {
    const char = css[i];


    if (quote) {
      token += char;

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === quote)
        quote = '';

      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      token += char;
      continue;
    }

    if (char === '(') {
      parentheses++;
      token += char;
      continue;
    }

    if (char === ')') {
      parentheses = Math.max(0, parentheses - 1);
      token += char;
      continue;
    }

    if (parentheses > 0) {
      token += char;
      continue;
    }

    if (char === '{') {
      flushToken(true);
      result = result.trimEnd() + ' {\n';
      indent++;
      result += getIndent(indent);
      continue;
    }

    if (char === '}') {
      flushToken(true);
      result = result.trimEnd() + '\n';
      indent = Math.max(0, indent - 1);
      result += getIndent(indent) + '}';

      if (i < css.length - 1)
        result += '\n\n';

      continue;
    }

    if (char === ';') {
      flushToken(true);
      result = result.trimEnd() + ';\n' + getIndent(indent);
      continue;
    }

    if (char === ':' && indent > 0) {
      flushToken(true);
      result = result.trimEnd() + ': ';
      continue;
    }

    if (char === ',') {
      flushToken(true);

      const currentLine = result.substring(result.lastIndexOf('\n') + 1);
      const insideSelector = indent === 0 || !currentLine.includes(':');

      result = result.trimEnd() + ',';

      if (insideSelector)
        result += '\n' + getIndent(indent);
      else
        result += ' ';

      continue;
    }

    if (/\s/.test(char)) {
      if (token && !token.endsWith(' '))
        token += ' ';

      continue;
    }

    token += char;


  }

  flushToken(true);

  return result.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function organizeCss(css) {
  const root = parseCssContainer(removeCssComments(css), 0, null);
  return renderCssContainer(root.nodes, 0).trim();
}

function parseCssContainer(css, startIndex, closingCharacter) {
  const nodes = [];
  let index = startIndex;
  let buffer = '';

  while (index < css.length) {
    const char = css[index];


    if (closingCharacter && char === closingCharacter) {
      if (buffer.trim())
        nodes.push(createStatementNode(buffer.trim()));

      return {
        nodes,
        index: index + 1
      };
    }

    if (char === '"' || char === "'") {
      const stringResult = readCssString(css, index);
      buffer += stringResult.value;
      index = stringResult.index;
      continue;
    }

    if (char === '(') {
      const parenthesesResult = readBalancedContent(css, index, '(', ')');
      buffer += parenthesesResult.value;
      index = parenthesesResult.index;
      continue;
    }

    if (char === ';') {
      buffer += ';';

      if (buffer.trim())
        nodes.push(createStatementNode(buffer.trim()));

      buffer = '';
      index++;
      continue;
    }

    if (char === '{') {
      const header = buffer.trim();
      buffer = '';

      const blockResult = parseCssContainer(css, index + 1, '}');
      const rawBody = css.substring(index + 1, blockResult.index - 1);

      if (header.startsWith('@') && hasTopLevelBlock(rawBody)) {
        nodes.push({
          type: 'container',
          header,
          nodes: blockResult.nodes
        });
      } else if (header.startsWith('@') && isDeclarationAtRule(header)) {
        nodes.push({
          type: 'rule',
          selector: header,
          declarations: parseDeclarations(rawBody)
        });
      } else if (header.startsWith('@')) {
        nodes.push({
          type: 'container',
          header,
          nodes: blockResult.nodes
        });
      } else {
        nodes.push({
          type: 'rule',
          selector: normalizeSelector(header),
          declarations: parseDeclarations(rawBody)
        });
      }

      index = blockResult.index;
      continue;
    }

    buffer += char;
    index++;


  }

  if (buffer.trim())
    nodes.push(createStatementNode(buffer.trim()));

  return {
    nodes,
    index
  };
}

function parseDeclarations(body) {
  const parts = splitTopLevel(body, ';');
  const declarations = [];
  const propertyMap = new Map();

  parts.forEach(part => {
    const declaration = part.trim();


    if (!declaration)
      return;

    const colonIndex = findTopLevelCharacter(declaration, ':');

    if (colonIndex === -1) {
      declarations.push({
        property: '',
        value: declaration
      });
      return;
    }

    const property = declaration.substring(0, colonIndex).trim();
    const value = declaration.substring(colonIndex + 1).trim();
    const key = property.toLowerCase();

    if (!propertyMap.has(key)) {
      propertyMap.set(key, declarations.length);
      declarations.push({
        property,
        value
      });
    } else {
      const declarationIndex = propertyMap.get(key);
      declarations[declarationIndex].property = property;
      declarations[declarationIndex].value = value;
    }


  });

  return declarations;
}

function renderCssContainer(nodes, indent) {
  const mergedNodes = mergeCssNodes(nodes);
  const result = [];

  mergedNodes.forEach(node => {
    if (node.type === 'statement') {
      result.push(getIndent(indent) + node.value.trim());
      return;
    }


    if (node.type === 'rule') {
      const declarations = node.declarations.map(declaration => {
        if (!declaration.property)
          return getIndent(indent + 1) + declaration.value + ';';

        return getIndent(indent + 1) + declaration.property + ': ' + declaration.value + ';';
      });

      result.push(getIndent(indent) + node.selector + ' {\n' + declarations.join('\n') + '\n' + getIndent(indent) + '}');
      return;
    }

    if (node.type === 'container') {
      const content = renderCssContainer(node.nodes, indent + 1);
      result.push(getIndent(indent) + node.header + ' {\n' + content + '\n' + getIndent(indent) + '}');
    }


  });

  return result.join('\n\n');
}

function mergeCssNodes(nodes) {
  const result = [];
  const ruleMap = new Map();
  const containerMap = new Map();

  nodes.forEach(node => {
    if (node.type === 'rule') {
      const key = 'rule:' + normalizeSelector(node.selector).toLowerCase();


      if (!ruleMap.has(key)) {
        const clonedNode = {
          type: 'rule',
          selector: normalizeSelector(node.selector),
          declarations: node.declarations.map(item => ({...item}))
        };

        ruleMap.set(key, clonedNode);
        result.push(clonedNode);
      } else {
        mergeDeclarations(ruleMap.get(key).declarations, node.declarations);
      }

      return;
    }

    if (node.type === 'container') {
      const key = 'container:' + node.header.trim().replace(/\s+/g, ' ').toLowerCase();

      if (!containerMap.has(key)) {
        const clonedNode = {
          type: 'container',
          header: node.header.trim().replace(/\s+/g, ' '),
          nodes: node.nodes.map(cloneCssNode)
        };

        containerMap.set(key, clonedNode);
        result.push(clonedNode);
      } else {
        containerMap.get(key).nodes.push(...node.nodes.map(cloneCssNode));
      }

      return;
    }

    result.push(cloneCssNode(node));
  });

  result.forEach(node => {
    if (node.type === 'container')
      node.nodes = mergeCssNodes(node.nodes);
  });

  return result;
}

function mergeDeclarations(target, source) {
  const propertyMap = new Map();

  target.forEach((declaration, index) => {
    if (declaration.property)
      propertyMap.set(declaration.property.toLowerCase(), index);
  });

  source.forEach(declaration => {
    if (!declaration.property) {
      target.push({...declaration});
      return;
    }


    const key = declaration.property.toLowerCase();

    if (propertyMap.has(key)) {
      const index = propertyMap.get(key);
      target[index].property = declaration.property;
      target[index].value = declaration.value;
    } else {
      propertyMap.set(key, target.length);
      target.push({...declaration});
    }


  });
}

function cloneCssNode(node) {
  if (node.type === 'rule') {
    return {
      type: 'rule',
      selector: node.selector,
      declarations: node.declarations.map(item => ({...item}))
    };
  }

  if (node.type === 'container') {
    return {
      type: 'container',
      header: node.header,
      nodes: node.nodes.map(cloneCssNode)
    };
  }

  return {...node};
}

function createStatementNode(value) {
  return {
    type: 'statement',
    value
  };
}

function removeCssComments(css) {
  let result = '';
  let quote = '';
  let escaped = false;

  for (let i = 0; i < css.length; i++) {
    const char = css[i];
    const next = css[i + 1];


    if (quote) {
      result += char;

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === quote)
        quote = '';

      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      result += char;
      continue;
    }

    if (char === '/' && next === '*') {
      i += 2;

      while (i < css.length && !(css[i] === '*' && css[i + 1] === '/'))
        i++;

      i++;
      continue;
    }

    result += char;


  }

  return result;
}

function splitTopLevel(value, separator) {
  const parts = [];
  let buffer = '';
  let quote = '';
  let escaped = false;
  let parentheses = 0;
  let brackets = 0;

  for (let i = 0; i < value.length; i++) {
    const char = value[i];


    if (quote) {
      buffer += char;

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === quote)
        quote = '';

      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      buffer += char;
      continue;
    }

    if (char === '(')
      parentheses++;
    else if (char === ')')
      parentheses = Math.max(0, parentheses - 1);
    else if (char === '[')
      brackets++;
    else if (char === ']')
      brackets = Math.max(0, brackets - 1);

    if (char === separator && parentheses === 0 && brackets === 0) {
      parts.push(buffer);
      buffer = '';
      continue;
    }

    buffer += char;


  }

  parts.push(buffer);
  return parts;
}

function findTopLevelCharacter(value, character) {
  let quote = '';
  let escaped = false;
  let parentheses = 0;
  let brackets = 0;

  for (let i = 0; i < value.length; i++) {
    const char = value[i];


    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === quote)
        quote = '';

      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }

    if (char === '(')
      parentheses++;
    else if (char === ')')
      parentheses = Math.max(0, parentheses - 1);
    else if (char === '[')
      brackets++;
    else if (char === ']')
      brackets = Math.max(0, brackets - 1);

    if (char === character && parentheses === 0 && brackets === 0)
      return i;


  }

  return -1;
}

function readCssString(css, startIndex) {
  const quote = css[startIndex];
  let value = quote;
  let escaped = false;
  let index = startIndex + 1;

  while (index < css.length) {
    const char = css[index];
    value += char;


    if (escaped) {
      escaped = false;
      index++;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      index++;
      continue;
    }

    if (char === quote) {
      index++;
      break;
    }

    index++;


  }

  return {
    value,
    index
  };
}

function readBalancedContent(css, startIndex, openCharacter, closeCharacter) {
  let value = '';
  let depth = 0;
  let index = startIndex;

  while (index < css.length) {
    const char = css[index];


    if (char === '"' || char === "'") {
      const stringResult = readCssString(css, index);
      value += stringResult.value;
      index = stringResult.index;
      continue;
    }

    value += char;

    if (char === openCharacter)
      depth++;
    else if (char === closeCharacter) {
      depth--;

      if (depth === 0) {
        index++;
        break;
      }
    }

    index++;


  }

  return {
    value,
    index
  };
}

function hasTopLevelBlock(value) {
  let quote = '';
  let escaped = false;
  let parentheses = 0;

  for (let i = 0; i < value.length; i++) {
    const char = value[i];


    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === quote)
        quote = '';

      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }

    if (char === '(')
      parentheses++;
    else if (char === ')')
      parentheses = Math.max(0, parentheses - 1);
    else if (char === '{' && parentheses === 0)
      return true;


  }

  return false;
}

function isDeclarationAtRule(header) {
  const name = header.trim().split(/[\s({]/)[0].toLowerCase();

  return [
    '@font-face',
    '@page',
    '@counter-style',
    '@property',
    '@font-feature-values',
    '@viewport'
  ].includes(name);
}

function normalizeSelector(selector) {
  return selector.trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ');
}

function getIndent(level) {
  return '  '.repeat(level);
}

function getModeLabel(mode) {
  if (mode === 'minify')
    return 'Minify';

  if (mode === 'inflate')
    return 'Inflate';

  if (mode === 'organize')
    return 'Organize';

  return mode;
}

async function copyCss() {
  const value = cssEditor.getValue();

  if (!value) {
    showToast('The editor is empty.', 'warning');
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    setStatus('Copied');
    showToast('CSS copied.', 'success');
  } catch {
    cssEditor.selectAll();
    document.execCommand('copy');
    cssEditor.clearSelection();
    setStatus('Copied');
    showToast('CSS copied.', 'success');
  }
}

function clearCss() {
  if (!cssEditor.getValue())
    return;

  Swal.fire({
    title: 'Clear editor?',
    text: 'The current CSS will be removed.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Clear',
    cancelButtonText: 'Cancel',
    reverseButtons: true
  }).then(result => {
    if (!result.isConfirmed)
      return;


    cssEditor.setValue('', -1);
    cssEditor.focus();
    setStatus('Ready');


  });
}

function updateEditorStats() {
  const value = cssEditor.getValue();
  const lines = value ? value.split(/\r\n|\r|\n/).length : 0;
  const characters = value.length;

  document.getElementById('cssToolsLines').textContent = lines + (lines === 1 ? ' line' : ' lines');
  document.getElementById('cssToolsCharacters').textContent = characters + (characters === 1 ? ' character' : ' characters');
}

function setStatus(text) {
  document.getElementById('cssToolsStatus').textContent = text;
}

function showToast(message, icon) {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title: message,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    didOpen: toast => {
      toast.addEventListener('click', () => Swal.close());
    }
  });
}
