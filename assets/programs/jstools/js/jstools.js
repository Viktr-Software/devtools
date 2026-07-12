let jsEditor = null;

document.addEventListener('DOMContentLoaded', () => {
  jsEditor = ace.edit('jsEditor');
  jsEditor.setTheme('ace/theme/tomorrow_night');
  jsEditor.session.setMode('ace/mode/javascript');
  jsEditor.session.setUseWorker(false);
  jsEditor.session.setTabSize(2);
  jsEditor.session.setUseSoftTabs(true);
  jsEditor.session.setUseWrapMode(false);
  jsEditor.setShowPrintMargin(false);
  jsEditor.setOptions({
    fontSize: '14px',
    highlightActiveLine: true,
    highlightSelectedWord: true,
    showFoldWidgets: true
  });

  document.getElementById('btnRun').addEventListener('click', runJsOrganizer);
  document.getElementById('btnCopy').addEventListener('click', copyJavascript);
  document.getElementById('btnClear').addEventListener('click', clearJavascript);
  document.getElementById('btnShowOrder').addEventListener('click', showOrganizationOrder);
  document.getElementById('btnReport').addEventListener('click', showJavascriptReport);

  jsEditor.session.on('change', updateEditorStats);

  jsEditor.commands.addCommand({
    name: 'runJsOrganizer',
    bindKey: {win: 'Ctrl-Enter', mac: 'Command-Enter'},
    exec: runJsOrganizer
  });

  updateEditorStats();
  setStatus('Ready');
});

function showJavascriptReport() {
  const source = jsEditor.getValue();

  if (!source.trim()) {
    showToast('The editor is empty.', 'warning');
    return;
  }

  try {
    const blocks = parseTopLevelJavascript(source);
    const report = buildJavascriptReport(blocks);

    document.getElementById('jsReportSummary').innerHTML = renderJavascriptReportSummary(report);
    document.getElementById('jsReportDetails').innerHTML = renderJavascriptReportDetails(report);

    bootstrap.Modal.getOrCreateInstance(document.getElementById('jsReportModal')).show();
  } catch (error) {
    console.error(error);
    showToast(error.message || 'Unable to generate the report.', 'error');
  }
}

function buildJavascriptReport(blocks) {
  const report = {
    import: [],
    const: [],
    let: [],
    var : [],
    class: [],
    asyncAssignedFunction: [],
    assignedFunction: [],
    asyncFunction: [],
    function: [],
    delegatedEvent: [],
    documentEvent: [],
    windowEvent: [],
    remaining: []
  };

  blocks.forEach(block => {
    const data = getJavascriptReportBlockData(block);

    if (block.type === 'import')
      report.import.push(data);
    else if (block.type === 'const')
      report.const.push(data);
    else if (block.type === 'let')
      report.let.push(data);
    else if (block.type === 'var')
      report.var.push(data);
    else if (block.type === 'class')
      report.class.push(data);
    else if (block.type === 'async-assigned-function')
      report.asyncAssignedFunction.push(data);
    else if (block.type === 'assigned-function')
      report.assignedFunction.push(data);
    else if (block.type === 'async-function')
      report.asyncFunction.push(data);
    else if (block.type === 'function')
      report.function.push(data);
    else if (block.type === 'delegated-event')
      report.delegatedEvent.push(data);
    else if (block.type === 'document-event')
      report.documentEvent.push(data);
    else if (block.type === 'window-event')
      report.windowEvent.push(data);
    else
      report.remaining.push(data);
  });

  Object.values(report).forEach(items => {
    items.sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, {sensitivity: 'base', numeric: true}));
  });

  return report;
}

function getJavascriptReportBlockData(block) {
  const code = block.code.trim();

  if (block.type === 'import')
    return getImportReportData(code);

  if (['const', 'let', 'var'].includes(block.type))
    return getVariableReportData(code, block.type);

  if (block.type === 'class')
    return getClassReportData(code);

  if (['async-assigned-function', 'assigned-function', 'async-function', 'function'].includes(block.type))
    return getFunctionReportData(code, block.type);

  if (['delegated-event', 'document-event', 'window-event'].includes(block.type))
    return getEventReportData(code, block.type);

  return {
    name: getJavascriptBlockName(code) || 'Executable statement',
    declaration: getJavascriptDeclarationPreview(code),
    code
  };
}

function getImportReportData(code) {
  const sourceMatch = code.match(/\bfrom\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]/s);
  const declarationMatch = code.match(/^import\s+(.+?)\s+from\b/s);

  return {
    name: sourceMatch ? (sourceMatch[1] || sourceMatch[2]) : 'Import',
    declaration: declarationMatch ? declarationMatch[1].trim() : 'Side-effect import',
    code
  };
}

function getVariableReportData(code, type) {
  const match = code.match(new RegExp('^' + type + '\\s+([$\\w]+)\\s*(?:=\\s*([\\s\\S]*?))?;?$'));

  return {
    name: match ? match[1] : getJavascriptBlockName(code),
    declaration: type,
    value: match && match[2] ? getJavascriptDeclarationPreview(match[2]) : '',
    code
  };
}

function getClassReportData(code) {
  const match = code.match(/^(?:export\s+default\s+|export\s+)?class\s+([$\w]+)(?:\s+extends\s+([$\w.]+))?/);

  return {
    name: match ? match[1] : getJavascriptBlockName(code),
    declaration: 'class',
    extendsName: match && match[2] ? match[2] : '',
    code
  };
}

function getFunctionReportData(code, type) {
  let name = '';
  let parameters = '';

  let match = code.match(/^(?:export\s+default\s+|export\s+)?(?:async\s+)?function\s+([$\w]+)\s*\(([^)]*)\)/s);

  if (match) {
    name = match[1];
    parameters = match[2].trim();
  } else {
    match = code.match(/^(?:const|let|var)\s+([$\w]+)\s*=\s*(?:async\s*)?(?:function\s*)?\(([^)]*)\)/s);

    if (match) {
      name = match[1];
      parameters = match[2].trim();
    } else {
      match = code.match(/^(?:const|let|var)\s+([$\w]+)\s*=\s*(?:async\s*)?([$\w]+)\s*=>/s);

      if (match) {
        name = match[1];
        parameters = match[2].trim();
      }
    }
  }

  return {
    name: name || getJavascriptBlockName(code),
    declaration: getFunctionDeclarationLabel(type),
    parameters: parameters || '',
    code
  };
}

function getEventReportData(code, type) {
  const eventMatch = code.match(/\.addEventListener\s*\(\s*['"]([^'"]+)['"]/s);
  let target = '';

  if (type === 'window-event')
    target = 'window';
  else if (/^(document|document\.body|document\.documentElement)\.addEventListener/s.test(code))
    target = code.match(/^(document(?:\.body|\.documentElement)?)/)[1];
  else {
    const selectorMatch = code.match(/^document\.(getElementById|querySelector|querySelectorAll)\s*\(\s*['"]([^'"]+)['"]/s);
    const variableMatch = code.match(/^([$\w]+)\.addEventListener/s);

    if (selectorMatch)
      target = selectorMatch[1] + '(' + selectorMatch[2] + ')';
    else if (variableMatch)
      target = variableMatch[1];
    else
      target = 'document';
  }

  return {
    name: eventMatch ? eventMatch[1] : 'event',
    declaration: getEventDeclarationLabel(type),
    event: eventMatch ? eventMatch[1] : '',
    target,
    code
  };
}

function getFunctionDeclarationLabel(type) {
  if (type === 'async-assigned-function')
    return 'async assigned function';

  if (type === 'assigned-function')
    return 'assigned function';

  if (type === 'async-function')
    return 'async function';

  return 'function';
}

function getEventDeclarationLabel(type) {
  if (type === 'delegated-event')
    return 'delegated event';

  if (type === 'window-event')
    return 'window event';

  return 'document event';
}

function getJavascriptDeclarationPreview(value) {
  const clean = value.trim().replace(/\s+/g, ' ');

  if (clean.length <= 120)
    return clean;

  return clean.substring(0, 117) + '...';
}

function renderJavascriptReportSummary(report) {
  const items = [
    ['Imports', report.import.length],
    ['Constants', report.const.length],
    ['Let variables', report.let.length],
    ['Var variables', report.var.length],
    ['Classes', report.class.length],
    ['Async assigned', report.asyncAssignedFunction.length],
    ['Assigned functions', report.assignedFunction.length],
    ['Async functions', report.asyncFunction.length],
    ['Functions', report.function.length],
    ['Delegates', report.delegatedEvent.length],
    ['Document events', report.documentEvent.length],
    ['Window events', report.windowEvent.length],
    ['Executable', report.remaining.length]
  ];

  return '<div class="js-report-summary">' + items.map(item => `
    <div class="js-report-summary-card">
      <div class="js-report-summary-name">${escapeHtml(item[0])}</div>
      <div class="js-report-summary-value">${item[1]}</div>
    </div>
  `).join('') + '</div>';
}

function renderJavascriptReportDetails(report) {
  return [
    renderJavascriptReportSection('Imports', report.import, ['Declaration', 'Source'], item => [item.declaration, item.name]),
    renderJavascriptReportSection('Constants', report.const, ['Declaration', 'Name', 'Value'], item => [item.declaration, item.name, item.value]),
    renderJavascriptReportSection('Let variables', report.let, ['Declaration', 'Name', 'Value'], item => [item.declaration, item.name, item.value]),
    renderJavascriptReportSection('Var variables', report.var, ['Declaration', 'Name', 'Value'], item => [item.declaration, item.name, item.value]),
    renderJavascriptReportSection('Classes', report.class, ['Declaration', 'Name', 'Extends'], item => [item.declaration, item.name, item.extendsName]),
    renderJavascriptReportSection('Async assigned functions', report.asyncAssignedFunction, ['Declaration', 'Name', 'Parameters'], item => [item.declaration, item.name, item.parameters]),
    renderJavascriptReportSection('Assigned functions', report.assignedFunction, ['Declaration', 'Name', 'Parameters'], item => [item.declaration, item.name, item.parameters]),
    renderJavascriptReportSection('Async functions', report.asyncFunction, ['Declaration', 'Name', 'Parameters'], item => [item.declaration, item.name, item.parameters]),
    renderJavascriptReportSection('Functions', report.function, ['Declaration', 'Name', 'Parameters'], item => [item.declaration, item.name, item.parameters]),
    renderJavascriptReportSection('Delegated events', report.delegatedEvent, ['Declaration', 'Event', 'Target'], item => [item.declaration, item.event, item.target]),
    renderJavascriptReportSection('Document events', report.documentEvent, ['Declaration', 'Event', 'Target'], item => [item.declaration, item.event, item.target]),
    renderJavascriptReportSection('Window events', report.windowEvent, ['Declaration', 'Event', 'Target'], item => [item.declaration, item.event, item.target]),
    renderJavascriptReportSection('Remaining executable code', report.remaining, ['Declaration', 'Code'], item => [item.name, item.declaration])
  ].join('');
}

function renderJavascriptReportSection(title, items, columns, rowBuilder) {
  if (!items.length)
    return '';

  return `
    <section class="js-report-section">
      <div class="js-report-section-title">
        <span>${escapeHtml(title)}</span>
        <span class="js-report-section-count">${items.length}</span>
      </div>

      <table class="js-report-table">
        <thead>
          <tr>${columns.map(column => `<th>${escapeHtml(column)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr>${rowBuilder(item).map(value => `<td><code>${escapeHtml(value || '—')}</code></td>`).join('')}</tr>
          `).join('')}
        </tbody>
      </table>
    </section>
  `;
}

function escapeHtml(value) {
  return String(value??'').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[char]);
}

function runJsOrganizer() {
  const source = jsEditor.getValue();

  if (!source.trim()) {
    showToast('The editor is empty.', 'warning');
    return;
  }

  try {
    const blocks = parseTopLevelJavascript(source);
    const result = organizeJavascriptBlocks(blocks);

    jsEditor.setValue(result, -1);
    jsEditor.clearSelection();
    jsEditor.focus();

    setStatus('Completed');
    updateEditorStats();
    showToast('JavaScript organized.', 'success');
  } catch (error) {
    console.error(error);
    setStatus('Error');
    showToast(error.message || 'Unable to organize the JavaScript.', 'error');
  }
}

function parseTopLevelJavascript(source) {
  const blocks = [];
  let index = 0;
  let pendingComments = '';

  while (index < source.length) {
    index = skipWhitespace(source, index);

    if (index >= source.length)
      break;

    if (source.startsWith('//', index) || source.startsWith('/*', index)) {
      const commentResult = readCommentBlock(source, index);
      pendingComments += commentResult.value.trimEnd() + '\n';
      index = commentResult.index;
      continue;
    }

    const blockResult = readTopLevelStatement(source, index);
    const code = blockResult.value.trim();

    if (code) {
      blocks.push({
        comments: pendingComments.trim(),
        code,
        type: classifyJavascriptBlock(code),
        name: getJavascriptBlockName(code),
        originalIndex: blocks.length
      });

      pendingComments = '';
    }

    index = blockResult.index;
  }

  if (pendingComments.trim()) {
    blocks.push({
      comments: pendingComments.trim(),
      code: '',
      type: 'remaining',
      name: '',
      originalIndex: blocks.length
    });
  }

  return blocks;
}

function readTopLevelStatement(source, startIndex) {
  let index = startIndex;
  let braces = 0;
  let parentheses = 0;
  let brackets = 0;
  let quote = '';
  let templateDepth = 0;
  let escaped = false;
  let hasBlock = false;

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (quote) {
      if (quote === '`' && char === '$' && next === '{') {
        templateDepth++;
        index += 2;
        continue;
      }

      if (quote === '`' && char === '}' && templateDepth > 0) {
        templateDepth--;
        index++;
        continue;
      }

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

      if (char === quote && templateDepth === 0)
        quote = '';

      index++;
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      index++;
      continue;
    }

    if (char === '/' && next === '/') {
      index = readSingleLineComment(source, index).index;
      continue;
    }

    if (char === '/' && next === '*') {
      index = readMultiLineComment(source, index).index;
      continue;
    }

    if (char === '{') {
      braces++;
      hasBlock = true;
      index++;
      continue;
    }

    if (char === '}') {
      braces = Math.max(0, braces - 1);
      index++;

      if (braces === 0 && parentheses === 0 && brackets === 0 && hasBlock) {
        index = skipWhitespace(source, index);

        if (source[index] === ';')
          index++;

        break;
      }

      continue;
    }

    if (char === '(') {
      parentheses++;
      index++;
      continue;
    }

    if (char === ')') {
      parentheses = Math.max(0, parentheses - 1);
      index++;
      continue;
    }

    if (char === '[') {
      brackets++;
      index++;
      continue;
    }

    if (char === ']') {
      brackets = Math.max(0, brackets - 1);
      index++;
      continue;
    }

    if (char === ';' && braces === 0 && parentheses === 0 && brackets === 0) {
      index++;
      break;
    }

    if (char === '\n' && braces === 0 && parentheses === 0 && brackets === 0 && !hasBlock) {
      const current = source.substring(startIndex, index).trim();

      if (isCompleteLineStatement(current)) {
        index++;
        break;
      }
    }

    index++;
  }

  return {
    value: source.substring(startIndex, index),
    index
  };
}

function classifyJavascriptBlock(code) {
  const trimmed = code.trim();

  if (/^import\b/.test(trimmed))
    return 'import';

  if (/^export\s+default\s+class\b/.test(trimmed) || /^export\s+class\b/.test(trimmed) || /^class\b/.test(trimmed))
    return 'class';

  if (/^export\s+default\s+async\s+function\b/.test(trimmed) || /^export\s+async\s+function\b/.test(trimmed) || /^async\s+function\b/.test(trimmed))
    return 'async-function';

  if (/^export\s+default\s+function\b/.test(trimmed) || /^export\s+function\b/.test(trimmed) || /^function\b/.test(trimmed))
    return 'function';

  if (isDelegatedEvent(trimmed))
    return 'delegated-event';

  if (isDirectDocumentEvent(trimmed))
    return 'document-event';

  if (isWindowEvent(trimmed))
    return 'window-event';

  if (/^const\b/.test(trimmed)) {
    if (isAsyncAssignedFunction(trimmed))
      return 'async-assigned-function';

    if (isAssignedFunction(trimmed))
      return 'assigned-function';

    return 'const';
  }

  if (/^let\b/.test(trimmed))
    return 'let';

  if (/^var\b/.test(trimmed))
    return 'var';

  return 'remaining';
}

function isAsyncAssignedFunction(code) {
  return /^(?:const|let|var)\s+[$\w]+\s*=\s*(?:async\s*\([^)]*\)\s*=>|async\s+[$\w]+\s*=>|async\s+function\b)/s.test(code);
}

function isAssignedFunction(code) {
  return /^(?:const|let|var)\s+[$\w]+\s*=\s*(?:\([^)]*\)\s*=>|[$\w]+\s*=>|function\b)/s.test(code);
}

function isDelegatedEvent(code) {
  if (!/^(?:document|document\.body|document\.documentElement)\.addEventListener\s*\(/s.test(code))
    return false;

  return /\b(?:closest|matches)\s*\(/s.test(code);
}

function isDirectDocumentEvent(code) {
  return /^(?:document\.(?:getElementById|querySelector|querySelectorAll|getElementsByClassName|getElementsByTagName)\s*\([^;]+|[$\w]+)\.addEventListener\s*\(/s.test(code);
}

function isWindowEvent(code) {
  return /^(?:window|globalThis)\.addEventListener\s*\(/s.test(code);
}

function getJavascriptBlockName(code) {
  const trimmed = code.trim();
  let match;

  match = trimmed.match(/^import\s+(?:.+?\s+from\s+)?['"]([^'"]+)['"]/s);
  if (match)
    return match[1];

  match = trimmed.match(/^(?:export\s+default\s+|export\s+)?class\s+([$\w]+)/);
  if (match)
    return match[1];

  match = trimmed.match(/^(?:export\s+default\s+|export\s+)?(?:async\s+)?function\s+([$\w]+)/);
  if (match)
    return match[1];

  match = trimmed.match(/^(?:const|let|var)\s+([$\w]+)/);
  if (match)
    return match[1];

  match = trimmed.match(/^(?:document|window|globalThis)(?:\.[\w$]+)*\.addEventListener\s*\(\s*['"]([^'"]+)['"]/s);
  if (match)
    return match[1];

  match = trimmed.match(/^document\.(?:getElementById|querySelector)\s*\(\s*['"]([^'"]+)['"]/s);
  if (match)
    return match[1];

  match = trimmed.match(/^([$\w]+)\.addEventListener\s*\(\s*['"]([^'"]+)['"]/s);
  if (match)
    return match[1] + ' ' + match[2];

  return trimmed.substring(0, 100);
}

function organizeJavascriptBlocks(blocks) {
  const order = [
    'import',
    'const',
    'let',
    'var',
    'class',
    'async-assigned-function',
    'assigned-function',
    'async-function',
    'function',
    'delegated-event',
    'document-event',
    'window-event',
    'remaining'
  ];

  const groups = {};

  order.forEach(type => groups[type] = []);

  blocks.forEach(block => {
    if (!groups[block.type])
      groups.remaining.push(block);
    else
      groups[block.type].push(block);
  });

  order.forEach(type => {
    if (type === 'remaining')
      return;

    groups[type].sort((a, b) => {
      const comparison = a.name.localeCompare(b.name, undefined, {sensitivity: 'base', numeric: true});

      if (comparison !== 0)
        return comparison;

      return a.originalIndex - b.originalIndex;
    });
  });

  const output = [];

  order.forEach(type => {
    const group = groups[type];

    if (!group.length)
      return;

    group.forEach(block => {
      let value = '';

      if (block.comments)
        value += block.comments + '\n';

      value += block.code;

      if (value.trim())
        output.push(value.trim());
    });
  });

  return output.join('\n\n').trim() + '\n';
}

function readCommentBlock(source, startIndex) {
  let index = startIndex;
  let value = '';

  while (index < source.length) {
    index = skipWhitespaceExceptNewLines(source, index);

    if (source.startsWith('//', index)) {
      const result = readSingleLineComment(source, index);
      value += result.value + '\n';
      index = result.index;
      continue;
    }

    if (source.startsWith('/*', index)) {
      const result = readMultiLineComment(source, index);
      value += result.value + '\n';
      index = result.index;
      continue;
    }

    break;
  }

  return {value, index};
}

function readSingleLineComment(source, startIndex) {
  let index = startIndex;

  while (index < source.length && source[index] !== '\n')
    index++;

  if (index < source.length)
    index++;

  return {
    value: source.substring(startIndex, index).trimEnd(),
    index
  };
}

function readMultiLineComment(source, startIndex) {
  let index = startIndex + 2;

  while (index < source.length && !(source[index] === '*' && source[index + 1] === '/'))
    index++;

  if (index < source.length)
    index += 2;

  return {
    value: source.substring(startIndex, index),
    index
  };
}

function skipWhitespace(source, index) {
  while (index < source.length && /\s/.test(source[index]))
    index++;

  return index;
}

function skipWhitespaceExceptNewLines(source, index) {
  while (index < source.length && (source[index] === ' ' || source[index] === '\t' || source[index] === '\r'))
    index++;

  return index;
}

function isCompleteLineStatement(code) {
  if (!code)
    return false;

  if (/^(?:import|export)\b/.test(code))
    return true;

  if (/^(?:break|continue|return|throw)\b/.test(code))
    return true;

  return false;
}

async function copyJavascript() {
  const value = jsEditor.getValue();

  if (!value) {
    showToast('The editor is empty.', 'warning');
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
  } catch {
    jsEditor.selectAll();
    document.execCommand('copy');
    jsEditor.clearSelection();
  }

  setStatus('Copied');
  showToast('JavaScript copied.', 'success');
}

function clearJavascript() {
  if (!jsEditor.getValue())
    return;

  Swal.fire({
    title: 'Clear editor?',
    text: 'The current JavaScript will be removed.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Clear',
    cancelButtonText: 'Cancel',
    reverseButtons: true
  }).then(result => {
    if (!result.isConfirmed)
      return;

    jsEditor.setValue('', -1);
    jsEditor.focus();
    setStatus('Ready');
  });
}

function showOrganizationOrder() {
  bootstrap.Modal.getOrCreateInstance(document.getElementById('organizationOrderModal')).show();
}

function updateEditorStats() {
  const value = jsEditor.getValue();
  const lines = value ? value.split(/\r\n|\r|\n/).length : 0;
  const characters = value.length;

  document.getElementById('jsToolsLines').textContent = lines + (lines === 1 ? ' line' : ' lines');
  document.getElementById('jsToolsCharacters').textContent = characters + (characters === 1 ? ' character' : ' characters');
}

function setStatus(text) {
  document.getElementById('jsToolsStatus').textContent = text;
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