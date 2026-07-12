<?php

// <editor-fold defaultstate="collapsed" desc="HELPERS">
function OpenDatabase(string $database): mysqli {

  $timeout = intval($GLOBALS['FLOW_DB_TIMEOUT'] ?? 10);

  $db = mysqli_init();

  $db->options(MYSQLI_OPT_CONNECT_TIMEOUT, $timeout);

  $db->real_connect(HOST, USER, PASS, $database, PORT);

  return $db;
}

function OpenDatabaseConfig(array $config): mysqli {

  $timeout = intval($GLOBALS['FLOW_DB_TIMEOUT'] ?? 10);

  $db = mysqli_init();

  $db->options(MYSQLI_OPT_CONNECT_TIMEOUT, $timeout);

  $db->real_connect(
          $config['host'],
          $config['username'],
          $config['password'],
          $config['catalog'],
          $config['port']
  );

  return $db;
}

function DatabaseQuery(mysqli $connection, string $sql): array {
  $result = $connection->query($sql);

  if (!$result) {
    return [];
  }

  return $result->fetch_all(MYSQLI_ASSOC);
}

function GenerateNodeVariable(array $node, string $prefix): string {
  return $prefix . "_" . substr(md5($node["id"]), 0, 16);
}

function Lines(string $text): array {
  $text  = str_replace('||', '__DOUBLE_PIPE__', $text);
  $lines = array_filter(array_map('trim', explode('|', $text)));

  foreach ($lines as &$line) {
    $line = str_replace('__DOUBLE_PIPE__', '||', $line);
  }

  return $lines;
}

function CompileFormula(string $formula): string {

  $formula = trim($formula);

  if ($formula === '') {
    return '($val)';
  }

  if (!preg_match('/^[0-9a-zA-Z_+\-*\/%().,\s]+$/', $formula)) {
    throw new Exception("Invalid formula.");
  }

  $allowedFunctions = [
      'abs',
      'round',
      'ceil',
      'floor',
      'sqrt',
      'pow',
      'min',
      'max'
  ];

  preg_match_all('/([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/', $formula, $matches);

  foreach ($matches[1] as $function) {

    if (strtolower($function) === 'x') {
      continue;
    }

    if (!in_array(strtolower($function), $allowedFunctions, true)) {
      throw new Exception("Function '{$function}' is not allowed.");
    }
  }

  return preg_replace('/\bx\b/i', '($val)', $formula);
}

function IndentLines(array $lines, int $spaces = 2): array {

  $indent = str_repeat(' ', $spaces);

  for ($i = 0; $i < count($lines); $i++) {

    if (trim($lines[$i]) !== '') {
      $lines[$i] = $indent . $lines[$i];
    }
  }

  return $lines;
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="RESOLVERS">
function ResolveInputVariable(array $graph, array $node, string $portName): ?string {

  foreach ($graph["links"] as $link) {

    if ($link["targetNode"] !== $node["id"]) {
      continue;
    }

    if ($link["targetPort"] !== $portName) {
      continue;
    }

    $sourceNode = GetCompiledNode($link["sourceNode"]);

    if ($sourceNode === null) {
      return null;
    }

    $outputName = $link["sourcePort"];

    if (!isset($sourceNode["outputs"][$outputName])) {
      return null;
    }

    return '$' . $sourceNode["outputs"][$outputName]["variable"];
  }

  return null;
}

function ResolveInputValue(array $graph, array $node, string $portName, mixed $default = null): string {
  $variable = ResolveInputVariable($graph, $node, $portName);

  if ($variable !== null) {
    return $variable;
  }

  return var_export($default, true);
}

function ResolveInputExpression(array $graph, array $node, string $portName): ?string {

  foreach ($graph["links"] as $link) {

    if ($link["targetNode"] !== $node["id"]) {
      continue;
    }

    if ($link["targetPort"] !== $portName) {
      continue;
    }

    $sourceNode = GetCompiledNode($link["sourceNode"]);

    if ($sourceNode === null) {
      return null;
    }

    $outputName = $link["sourcePort"];

    if (!isset($sourceNode["outputs"][$outputName]["expression"])) {
      return null;
    }

    return $sourceNode["outputs"][$outputName]["expression"];
  }

  return null;
}

function FindConvergenceNode(array $graph, string $trueNodeId, string $falseNodeId): ?string {

  $truePath  = GetExecutionPath($graph, $trueNodeId);
  $falsePath = GetExecutionPath($graph, $falseNodeId);

  foreach ($truePath as $nodeId) {

    if (!in_array($nodeId, $falsePath, true)) {
      continue;
    }

    $node = GetNodeById($graph, $nodeId);

    if ($node && $node["type"] === "FlowJunctionNode") {
      return GetNextExecutionNode($graph, $nodeId);
    }

    return $nodeId;
  }

  return null;
}

function FindMultiConvergenceNode(array $graph, array $startNodes): ?string {

  if (count($startNodes) < 2) {
    return null;
  }

  $paths = [];

  foreach ($startNodes as $nodeId) {
    $paths[] = GetExecutionPath($graph, $nodeId);
  }

  $common = $paths[0];

  for ($i = 1; $i < count($paths); $i++) {
    $common = array_values(array_intersect($common, $paths[$i]));
  }

  foreach ($common as $nodeId) {

    $node = GetNodeById($graph, $nodeId);

    if ($node && $node["type"] === "FlowJunctionNode") {
      return GetNextExecutionNode($graph, $nodeId);
    }

    return $nodeId;
  }

  return null;
}

function GetRepeatUntilPorts(array $graph, string $nodeId): array {

  $ports = [
      "start"     => null,
      "end"       => null,
      "completed" => null
  ];

  foreach ($graph["links"] as $connection) {

    if ($connection["sourceNode"] === "{$nodeId}_loop" && $connection["sourcePort"] === "start") {
      $ports["start"] = $connection["targetNode"];
    }

    if ($connection["targetNode"] === "{$nodeId}_loop" && $connection["targetPort"] === "end") {
      $ports["end"] = $connection["sourceNode"];
    }

    if ($connection["sourceNode"] === $nodeId && $connection["sourcePort"] === "exec") {
      $ports["completed"] = $connection["targetNode"];
    }
  }

  return $ports;
}

function GetTryCatchFinallyPorts(array $graph, string $nodeId): array {

  $ports = [
      "try_start"     => null,
      "try_end"       => null,
      "catch_start"   => null,
      "catch_end"     => null,
      "finally_start" => null,
      "finally_end"   => null
  ];

  foreach ($graph["connections"] as $connection) {

    $source = $connection["source"];
    $target = $connection["target"];

    if (strpos($source, $nodeId . "_try_start_output") === 0) {
      $ports["try_start"] = GetNodeIdFromPort($target);
    }

    if (strpos($target, $nodeId . "_try_end_input") === 0) {
      $ports["try_end"] = GetNodeIdFromPort($source);
    }

    if (strpos($source, $nodeId . "_catch_start_output") === 0) {
      $ports["catch_start"] = GetNodeIdFromPort($target);
    }

    if (strpos($target, $nodeId . "_catch_end_input") === 0) {
      $ports["catch_end"] = GetNodeIdFromPort($source);
    }

    if (strpos($source, $nodeId . "_finally_start_output") === 0) {
      $ports["finally_start"] = GetNodeIdFromPort($target);
    }

    if (strpos($target, $nodeId . "_finally_end_input") === 0) {
      $ports["finally_end"] = GetNodeIdFromPort($source);
    }
  }

  return $ports;
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="PROGRAM BLOCKS">
function ProgramBeginNode(): array {
  return [
      "outputs" => [],
      "lines"   => ["\$__flow_start_time = microtime(true);"]
  ];
}

function ProgramEndNode(): array {
  return [
      "outputs" => [],
      "lines"   => []
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="CONSTANTS">
function MathConstantNode(array $node): array {
  $variable  = GenerateNodeVariable($node, "mathconstant");
  $constants = [
      "PI"      => "M_PI",
      "E"       => "M_E",
      "TAU"     => "(M_PI * 2)",
      "PHI"     => "1.618033988749895",
      "SQRT2"   => "M_SQRT2",
      "SQRT1_2" => "M_SQRT1_2",
      "LN2"     => "M_LN2",
      "LN10"    => "M_LN10",
      "LOG2E"   => "M_LOG2E",
      "LOG10E"  => "M_LOG10E"
  ];
  $value     = $node["properties"]["value"] ?? "PI";
  $constant  = $constants[$value] ?? "M_PI";

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => [
          "\${$variable} = $constant;"
      ]
  ];
}

function NewListOfStringArrayNode(array $node): array {

  $variable = GenerateNodeVariable($node, "list");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => [
          "\${$variable} = [];"
      ]
  ];
}

function GuidConstantNode(array $node): array {

  $variable = GenerateNodeVariable($node, "guid");

  return [
      "outputs" => [
          "guid" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = bin2hex(random_bytes(16));|
        \${$variable} = substr(\${$variable},0,8) . '-' . substr(\${$variable},8,4) . '-' . substr(\${$variable},12,4) . '-' . substr(\${$variable},16,4) . '-' . substr(\${$variable},20,12);"
      )
  ];
}

function ConstantNode(array $graph, array $node): array {

  $graph = [];

  $name  = trim($node["properties"]["variableName"] ?? "MY_CONSTANT");
  $value = $node["properties"]["variableValue"] ?? null;
  $type  = $node["properties"]["variableType"] ?? "Any";

  switch ($type) {

    case "Integer":
      $constantValue = (string) (int) $value;
      break;

    case "Decimal":
      $constantValue = (string) (float) $value;
      break;

    case "Boolean":
      $constantValue = strtolower((string) $value) === "true" ? "true" : "false";
      break;

    case "List":
      $constantValue = "[]";
      break;

    default:
      $constantValue = "'" . addslashes((string) $value) . "'";
      break;
  }

  $safeName = preg_replace('/[^a-zA-Z0-9_]/', '_', $name);

  return [
      "outputs" => [
          "result" => [
              "variable" => $safeName,
              "type"     => strtolower($type)
          ]
      ],
      "lines"   => Lines("
        \${$safeName} = {$constantValue};
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="DATA">
function AddColumnNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "list", []);
  $variable = GenerateNodeVariable($node, "addcolumn");
  $index    = intval($node["properties"]["index"] ?? -1);

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        foreach ({$source} as \$__row) {|
          \$__values = array_values(\$__row);|
          if ({$index} < 0 || {$index} >= count(\$__values)) {|
            \$__values[] = '';|
          } else {|
            array_splice(\$__values, {$index}, 0, ['']);|
          }|
          \${$variable}[] = \$__values;|
        }
      ")
  ];
}

function RemoveRowsByTextLengthNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "list", []);
  $variable = GenerateNodeVariable($node, "filtertextlength");

  $column    = intval($node["properties"]["column"] ?? 0);
  $minLength = intval($node["properties"]["minLength"] ?? 0);

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        foreach ({$source} as \$__row) {|
          \$__values = array_values(\$__row);|
          \$__text = (string)(\$__values[{$column}] ?? '');|
          if (mb_strlen(trim(\$__text)) < {$minLength}) {|
            continue;|
          }|
          \${$variable}[] = \$__row;|
        }
      ")
  ];
}

function ListDifferenceNode(array $graph, array $node): array {

  $listA = ResolveInputValue($graph, $node, "listA", []);
  $listB = ResolveInputValue($graph, $node, "listB", []);

  $variable = GenerateNodeVariable($node, "listdifference");

  $columnA = intval($node["properties"]["columnA"] ?? 0);
  $columnB = intval($node["properties"]["columnB"] ?? 0);

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \$__lookup = [];|
        foreach ({$listA} as \$__row) {|
          \$__value = (string)(array_values(\$__row)[{$columnA}] ?? '');|
          \$__lookup[\$__value] = true;|
        }|
        \${$variable} = [];|
        foreach ({$listB} as \$__row) {|
          \$__value = (string)(array_values(\$__row)[{$columnB}] ?? '');|
          if (isset(\$__lookup[\$__value])) {|
            continue;|
          }|
          \${$variable}[] = \$__row;|
        }
      ")
  ];
}

function AddHeaderNode(array $graph, array $node): array {

  $source     = ResolveInputValue($graph, $node, "data", []);
  $headerData = ResolveInputValue($graph, $node, "header-data", null);
  $variable   = GenerateNodeVariable($node, "addheader");
  $header     = explode(",", $node["properties"]["header"] ?? "");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = {$source};|
      array_unshift(\${$variable}, {$headerData} ?? " . var_export($header, true) . ");
    ")
  ];
}

function AddRowNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $values   = ResolveInputValue($graph, $node, "row", $node["properties"]["header"] ?? "");
  $variable = GenerateNodeVariable($node, "addrow");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = {$source};|
        \$__values = (string)({$values});|
        \$__parts = explode(',', \$__values);|
        \$__row = [];|
        foreach (\$__parts as \$__part) {|
          \$__row[] = trim((string)\$__part);|
        }|
        \${$variable}[] = \$__row;
    ")
  ];
}

function ApplyFormulaToColumnNode(array $graph, array $node): array {
  $source          = ResolveInputValue($graph, $node, "data", []);
  $column          = ResolveInputValue($graph, $node, "column", $node["properties"]["column"] ?? 0);
  $variable        = GenerateNodeVariable($node, "applyformula");
  $formula         = $node["properties"]["formula"] ?? "x";
  $compiledFormula = CompileFormula($formula);

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__column = intval({$column});|
        foreach ({$source} as \$__row) {|
          \$__newRow = is_array(\$__row) ? array_values(\$__row) : [];|
          if (isset(\$__newRow[\$__column]) && is_numeric(\$__newRow[\$__column])) {|
            \$val = (float)\$__newRow[\$__column];|
            \$val = {$compiledFormula};|
            \$__newRow[\$__column] = (string)\$val;|
          }|
          \${$variable}[] = \$__newRow;|
        }
    ")
  ];
}

function AverageColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $variable = GenerateNodeVariable($node, "average");
  $column   = intval($node["properties"]["column"] ?? 0);

  return [
      "outputs" => [
          "average" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = 0;|
        \$__sum = 0;|
        \$__count = 0;|
        foreach ({$source} as \$row) {|
          if (isset(\$row[$column]) && is_numeric(\$row[$column])) {|
            \$__sum += \$row[$column];|
            \$__count++;|
          }|
        }|
        if (\$__count > 0) {|
          \${$variable} = \$__sum / \$__count;|
        }
    ")
  ];
}

function ColumnStatisticsNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $avgVar   = GenerateNodeVariable($node, "average");
  $minVar   = GenerateNodeVariable($node, "minimum");
  $maxVar   = GenerateNodeVariable($node, "maximum");
  $sumVar   = GenerateNodeVariable($node, "sum");
  $countVar = GenerateNodeVariable($node, "count");

  return [
      "outputs" => [
          "average" => ["variable" => $avgVar, "type" => "decimal"],
          "minimum" => ["variable" => $minVar, "type" => "decimal"],
          "maximum" => ["variable" => $maxVar, "type" => "decimal"],
          "sum"     => ["variable" => $sumVar, "type" => "decimal"],
          "count"   => ["variable" => $countVar, "type" => "integer"]
      ],
      "lines"   => Lines("
        \${$sumVar} = 0;|
        \${$countVar} = 0;|
        \${$minVar} = null;|
        \${$maxVar} = null;|
        foreach ({$source} as \$row) {|
          if (!isset(\$row[$column]) || !is_numeric(\$row[$column])) continue;|
          \$value = (float)\$row[$column];|
          \${$sumVar} += \$value;|
          \${$countVar}++;|
          if (\${$minVar} === null || \$value < \${$minVar}) \${$minVar} = \$value;|
          if (\${$maxVar} === null || \$value > \${$maxVar}) \${$maxVar} = \$value;|
        }|
        \${$avgVar} = \${$countVar} > 0 ? \${$sumVar} / \${$countVar} : 0;
    ")
  ];
}

function Compare2ColumnsNode(array $graph, array $node): array {
  $source    = ResolveInputValue($graph, $node, "data", []);
  $left      = intval($node["properties"]["leftColumn"] ?? 0);
  $right     = intval($node["properties"]["rightColumn"] ?? 1);
  $condition = trim($node["properties"]["condition"] ?? ">");

  $variable = GenerateNodeVariable($node, "comparecolumns");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      foreach ({$source} as \$row) {|
        if (!isset(\$row[$left]) || !isset(\$row[$right])) {|
          continue;|
        }|
        \$a = trim((string)\$row[$left]);|
        \$b = trim((string)\$row[$right]);|
        \$matched = false;|
        if (is_numeric(\$a) && is_numeric(\$b)) {|
          \$v1 = (float)\$a;|
          \$v2 = (float)\$b;|
          switch ('{$condition}') {|
            case '>': \$matched = \$v1 > \$v2; break;|
            case '<': \$matched = \$v1 < \$v2; break;|
            case '=': \$matched = \$v1 == \$v2; break;|
            case '<>': \$matched = \$v1 != \$v2; break;|
          }|
        } else {|
          switch ('{$condition}') {|
            case '=': \$matched = (\$a === \$b); break;|
            case '<>': \$matched = (\$a !== \$b); break;|
            case '>': \$matched = strcmp(\$a,\$b) > 0; break;|
            case '<': \$matched = strcmp(\$a,\$b) < 0; break;|
          }|
        }|
        if (\$matched) {|
          \${$variable}[] = \$row;|
        }|
      }
    ")
  ];
}

function ContainsValueNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $value    = ResolveInputValue($graph, $node, "value", "");
  $variable = GenerateNodeVariable($node, "contains");

  return [
      "outputs" => [
          "found" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = false;|
      foreach ({$source} as \$row) {|
        if (in_array({$value}, \$row, false)) {|
          \${$variable} = true;|
          break;|
        }|
      }
    ")
  ];
}

function CountRowsNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $variable = GenerateNodeVariable($node, "countrows");

  return [
      "outputs" => [
          "count" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => [
          "\${$variable} = count({$source});"
      ]
  ];
}

function EnsureUtf8ListNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $variable = GenerateNodeVariable($node, "utf8list");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = {$source};|
      foreach (\${$variable} as &\$row) {|
        foreach (\$row as &\$cell) {|
          \$cell = mb_convert_encoding((string)\$cell, 'UTF-8', 'UTF-8');|
        }|
        unset(\$cell);|
      }|
      unset(\$row);
    ")
  ];
}

function FilterRowsByColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $operator = trim($node["properties"]["operator"] ?? "=");
  $value    = $node["properties"]["value"] ?? "";
  $variable = GenerateNodeVariable($node, "filterrows");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__matchValue = " . var_export($value, true) . ";|
        \$__matchNumber = (float)str_replace(',', '.', \$__matchValue);|
        foreach ({$source} as \$__row) {|
          if (!is_array(\$__row) || !isset(\$__row[$column])) {|
            continue;|
          }|
          \$__cell = (string)\$__row[$column];|
          \$__keep = false;|
          switch ('{$operator}') {|
            case '=':|
              \$__keep = (\$__cell === \$__matchValue);|
              break;|
            case '<>':|
              \$__keep = (\$__cell !== \$__matchValue);|
              break;|
            case '>':|
            case '<':|
            case '>=':|
            case '<=':|
              \$__cellNumber = (float)str_replace(',', '.', trim(\$__cell));|
              if (is_numeric(\$__cellNumber)) {|
                if ('{$operator}' === '>') \$__keep = \$__cellNumber > \$__matchNumber;|
                if ('{$operator}' === '<') \$__keep = \$__cellNumber < \$__matchNumber;|
                if ('{$operator}' === '>=') \$__keep = \$__cellNumber >= \$__matchNumber;|
                if ('{$operator}' === '<=') \$__keep = \$__cellNumber <= \$__matchNumber;|
              }|
              break;|
            case 'Like':|
              \$__keep = stripos(\$__cell, \$__matchValue) !== false;|
              break;|
          }|
          if (\$__keep) {|
            \${$variable}[] = \$__row;|
          }|
        }
    ")
  ];
}

function FindDuplicatesOnColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "duplicates");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__seen = [];|
        foreach ({$source} as \$__row) {|
          if (!is_array(\$__row) || !isset(\$__row[$column])) {|
            continue;|
          }|
          \$__key = (string)\$__row[$column];|
          if (isset(\$__seen[\$__key])) {|
            \${$variable}[] = \$__row;|
          } else {|
            \$__seen[\$__key] = true;|
          }|
        }
    ")
  ];
}

function FindRowByValueNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $value    = ResolveInputValue($graph, $node, "value", $node["properties"]["value"] ?? "");
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "findrow");

  return [
      "outputs" => [
          "row" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = null;|
      \$__search = (string)({$value});|
      foreach ({$source} as \$__row) {|
        if (!is_array(\$__row) || !isset(\$__row[$column])) {|
          continue;|
        }|
        if ((string)\$__row[$column] === \$__search) {|
          \${$variable} = \$__row;|
          break;|
        }|
      }
    ")
  ];
}

function GetDataOnIndexInRow(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "row", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "getindex");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = '';|
      if (!empty({$source}) && isset({$source}[0])) {|
        \$__row = {$source}[0];|
        if (is_array(\$__row) && isset(\$__row[$column])) {|
          \${$variable} = (string)\$__row[$column];|
        }|
      }
    ")
  ];
}

function Merge2ColumnsNode(array $graph, array $node): array {
  $source    = ResolveInputValue($graph, $node, "data", []);
  $left      = intval($node["properties"]["leftColumn"] ?? 0);
  $right     = intval($node["properties"]["rightColumn"] ?? 1);
  $separator = $node["properties"]["separator"] ?? "";
  $variable  = GenerateNodeVariable($node, "mergecolumns");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      foreach ({$source} as \$__row) {|
        if (!is_array(\$__row)) {|
          \${$variable}[] = \$__row;|
          continue;|
        }|
        \$__newRow = array_values(\$__row);|
        if ($left !== $right) {|
          \$__hi = max($left, $right);|
          \$__lo = min($left, $right);|
          if (count(\$__newRow) > \$__hi) {|
            \$__a = (string)\$__newRow[\$__lo];|
            \$__b = (string)\$__newRow[\$__hi];|
            \$__newRow[\$__lo] = \$__a . " . var_export($separator, true) . " . \$__b;|
            array_splice(\$__newRow, \$__hi, 1);|
          }|
        }|
        \${$variable}[] = \$__newRow;|
      }
    ")
  ];
}

function MergeArraysNode(array $graph, array $node): array {
  $array1   = ResolveInputValue($graph, $node, "array1", []);
  $array2   = ResolveInputValue($graph, $node, "array2", []);
  $variable = GenerateNodeVariable($node, "mergearrays");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => [
          "\${$variable} = array_merge({$array1}, {$array2});"
      ]
  ];
}

function MinimumAndMaximumNode(array $graph, array $node): array {
  $source = ResolveInputValue($graph, $node, "data", []);
  $column = intval($node["properties"]["column"] ?? 0);
  $minVar = GenerateNodeVariable($node, "minimum");
  $maxVar = GenerateNodeVariable($node, "maximum");

  return [
      "outputs" => [
          "minimum" => [
              "variable" => $minVar,
              "type"     => "decimal"
          ],
          "maximum" => [
              "variable" => $maxVar,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$minVar} = PHP_FLOAT_MAX;|
        \${$maxVar} = -PHP_FLOAT_MAX;|
        foreach ({$source} as \$row) {|
          if (!isset(\$row[$column])) continue;|
          if (!is_numeric(\$row[$column])) continue;|
          \$v = (float)\$row[$column];|
          if (\$v < \${$minVar}) \${$minVar} = \$v;|
          if (\$v > \${$maxVar}) \${$maxVar} = \$v;|
        }|
        if (\${$minVar} === PHP_FLOAT_MAX) \${$minVar} = 0;|
        if (\${$maxVar} === -PHP_FLOAT_MAX) \${$maxVar} = 0;
      ")
  ];
}

function NormalizeColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "normalize");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      foreach ({$source} as \$row) {|
        if (!is_array(\$row)) continue;|
        \$newRow = \$row;|
        if (isset(\$newRow[$column])) {|
          \$value = (string)\$newRow[$column];|
          \$value = str_replace(\"\t\", ' ', \$value);|
          \$value = str_replace([\"\r\",\"\n\"], '', \$value);|
          while (strpos(\$value, '  ') !== false) {|
            \$value = str_replace('  ', ' ', \$value);|
          }|
          \$newRow[$column] = trim(\$value);|
        }|
        \${$variable}[] = \$newRow;|
      }
    ")
  ];
}

function PriceCalculationNode(array $graph, array $node): array {

  $source = ResolveInputValue($graph, $node, "data", []);
  $column = ResolveInputValue($graph, $node, "column", $node["properties"]["column"] ?? 0);

  $marginHome        = ResolveInputValue($graph, $node, "marginHome", $node["properties"]["marginHome"] ?? 0);
  $marginMarketplace = ResolveInputValue($graph, $node, "marginMarketplace", $node["properties"]["marginMarketplace"] ?? 0);
  $overload          = ResolveInputValue($graph, $node, "overload", $node["properties"]["overload"] ?? 0);
  $extra             = ResolveInputValue($graph, $node, "extra", $node["properties"]["extra"] ?? 0);
  $multibanco        = ResolveInputValue($graph, $node, "multibanco", $node["properties"]["multibanco"] ?? 0);
  $iva               = ResolveInputValue($graph, $node, "iva", $node["properties"]["iva"] ?? 1.23);

  $variable = GenerateNodeVariable($node, "pricecalc");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__errors = 0;|
        \$__column = (int)({$column});|
        \$__mh = (float)({$marginHome});|
        \$__mm = (float)({$marginMarketplace});|
        \$__ov = (float)({$overload});|
        \$__ex = (float)({$extra});|
        \$__mb = (float)({$multibanco});|
        \$__iva = (float)({$iva});|
        if (\$__iva <= 0) \$__iva = 1.0;|
        foreach ({$source} as \$row) {|
          \$newRow = is_array(\$row) ? array_values(\$row) : [];|
          try {|
            if (isset(\$newRow[\$__column])) {|
              \$cost = (float)\$newRow[\$__column];|
              \$cost += \$__ex + \$__mb;|
              \$margin = (\$__mh + \$__mm + \$__ov) / 100;|
              if (\$margin >= 1) {|
                \$newRow[\$__column] = 'ERROR';|
                \$__errors++;|
              } else {|
                \$price = (\$cost / (1 - \$margin)) * \$__iva;|
                \$newRow[\$__column] = number_format(\$price, 2, '.', '');|
              }|
            }|
          } catch (Throwable \$e) {|
            \$newRow[\$__column] = 'ERROR';|
            \$__errors++;|
          }|
          \${$variable}[] = \$newRow;|
        }
      ")
  ];
}

function RemoveColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "removecolumn");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      foreach ({$source} as \$__row) {|
        if (is_array(\$__row) && isset(\$__row[$column])) {|
          \$__newRow = array_values(\$__row);|
          array_splice(\$__newRow, $column, 1);|
          \${$variable}[] = \$__newRow;|
        } else {|
          \${$variable}[] = \$__row;|
        }|
      }
    ")
  ];
}

function RemoveHeaderNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $variable = GenerateNodeVariable($node, "removeheader");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => [
          "\${$variable} = {$source};",
          "if (!empty(\${$variable})) array_shift(\${$variable});"
      ]
  ];
}

function RemoveRowsByValueNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $value    = ResolveInputValue($graph, $node, "value", $node["properties"]["value"] ?? "");
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "removerows");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      \$__value = (string)({$value});|
      foreach ({$source} as \$__row) {|
        if (!is_array(\$__row)) continue;|
        if ($column < 0 || $column >= count(\$__row)) {|
          \${$variable}[] = \$__row;|
          continue;|
        }|
        \$__cell = (string)\$__row[$column];|
        if (strcasecmp(\$__cell, \$__value) !== 0) {|
          \${$variable}[] = \$__row;|
        }|
      }
    ")
  ];
}

function RoundUpColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "roundup");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      foreach ({$source} as \$__row) {|
        \$__newRow = is_array(\$__row) ? array_values(\$__row) : [];|
        if (isset(\$__newRow[$column]) && is_numeric(\$__newRow[$column])) {|
          \$__value = (float)\$__newRow[$column];|
          \$__int = floor(\$__value);|
          \$__decimal = \$__value - \$__int;|
          if (\$__decimal > 0 && \$__decimal <= 0.499) {|
            \$__value = \$__int + 0.5;|
          } elseif (\$__decimal >= 0.501) {|
            \$__value = \$__int + 1;|
          }|
          \$__newRow[$column] = number_format(\$__value,1,'.','');|
        }|
        \${$variable}[] = \$__newRow;|
      }
    ")
  ];
}

function ReplaceInColumnNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "data", []);
  $find     = ResolveInputValue($graph, $node, "find", $node["properties"]["find"] ?? "");
  $replace  = ResolveInputValue($graph, $node, "replace", $node["properties"]["replace"] ?? "");
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "replacecolumn");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      \$__find = (string)({$find});|
      \$__replace = (string)({$replace});|
      foreach ({$source} as \$__row) {|
        \$__newRow = is_array(\$__row) ? array_values(\$__row) : [];|
        if (isset(\$__newRow[$column]) && \$__find !== '') {|
          \$__newRow[$column] = str_replace(\$__find, \$__replace, (string)\$__newRow[$column]);|
        }|
        \${$variable}[] = \$__newRow;|
      }
    ")
  ];
}

function SampleListNode(array $graph, array $node): array {

  $source = ResolveInputValue($graph, $node, "data", []);

  $variable = GenerateNodeVariable($node, "sample");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => [
          "\${$variable} = array_slice({$source}, 0, 15);"
      ]
  ];
}

function SelectColumnsNode(array $graph, array $node): array {

  $source  = ResolveInputValue($graph, $node, "data", []);
  $columns = $node["properties"]["columns"] ?? "0,1,2";

  $variable = GenerateNodeVariable($node, "selectcolumns");

  $indexes = [];

  foreach (explode(",", $columns) as $column) {

    $column = trim($column);

    if ($column !== "" && is_numeric($column)) {
      $indexes[] = intval($column);
    }
  }

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__columns = " . var_export($indexes, true) . ";|
        foreach ({$source} as \$__row) {|
          if (!is_array(\$__row)) {|
            continue;|
          }|
          \$__values = array_values(\$__row);|
          \$__newRow = [];|
          foreach (\$__columns as \$__col) {|
            \$__newRow[] = \$__values[\$__col] ?? '';|
          }|
          \${$variable}[] = \$__newRow;|
        }
      ")
  ];
}

function RemoveColumnsNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $variable = GenerateNodeVariable($node, "removecolumns");

  $columns = array_filter(array_map("trim", explode(",", $node["properties"]["columns"] ?? "")), "strlen");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      foreach ({$source} as \$row) {|
        \$newRow = [];|
        foreach (\$row as \$index => \$value) {|
          if (!in_array((string)\$index, " . var_export($columns, true) . ", true)) {|
            \$newRow[] = \$value;|
          }|
        }|
        \${$variable}[] = \$newRow;|
      }|
    ")
  ];
}

function SortRowsByColumnNode(array $graph, array $node): array {
  $source     = ResolveInputValue($graph, $node, "data", []);
  $column     = intval($node["properties"]["column"] ?? 0);
  $descending = ($node["properties"]["order"] ?? "Ascending") === "Descending";
  $variable   = GenerateNodeVariable($node, "sortrows");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = {$source};|
        usort(\${$variable}, function(\$a, \$b) {|
          \$v1 = \$a[$column] ?? '';|
          \$v2 = \$b[$column] ?? '';|
          if (is_numeric(\$v1) && is_numeric(\$v2)) {|
            return (float)\$v1 <=> (float)\$v2;|
          }|
          return strcmp((string)\$v1, (string)\$v2);|
        });" . ($descending ? "|\\${$variable} = array_reverse(\\${$variable});" : "")
      )
  ];
}

function StandardDeviationNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "stddev");

  return [
      "outputs" => [
          "standardDeviation" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__values = [];|
        foreach ({$source} as \$__row) {|
          if (isset(\$__row[$column]) && is_numeric(\$__row[$column])) {|
            \$__values[] = (float)\$__row[$column];|
          }|
        }|
        \${$variable} = 0;|
        if (count(\$__values) > 0) {|
          \$__mean = array_sum(\$__values) / count(\$__values);|
          \$__variance = 0;|
          foreach (\$__values as \$__v) {|
            \$__variance += pow(\$__v - \$__mean, 2);|
          }|
          \$__variance /= count(\$__values);|
          \${$variable} = sqrt(\$__variance);|
        }
    ")
  ];
}

function SumColumnNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "sumcolumn");

  return [
      "outputs" => [
          "sum" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = 0;|
        foreach ({$source} as \$__row) {|
          if (isset(\$__row[$column]) && is_numeric(\$__row[$column])) {|
            \${$variable} += (float)\$__row[$column];|
          }|
        }
    ")
  ];
}

function SplitColumnByDelimiterNode(array $graph, array $node): array {
  $source    = ResolveInputValue($graph, $node, "data", []);
  $delimiter = ResolveInputValue($graph, $node, "delimiter", $node["properties"]["delimiter"] ?? ";");
  $column    = intval($node["properties"]["column"] ?? 0);
  $variable  = GenerateNodeVariable($node, "splitcolumn");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__delimiter = (string)({$delimiter});|
        foreach ({$source} as \$__row) {|
          if (\$__row === null) {|
            continue;|
          }|
          if ($column < count(\$__row) && \$__delimiter !== '') {|
            \$__newRow = \$__row;|
            \$__cell = (string)(\$__row[$column] ?? '');|
            \$__parts = explode(\$__delimiter, \$__cell);|
            foreach (\$__parts as \$__part) {|
              \$__newRow[] = \$__part;|
            }|
            \${$variable}[] = \$__newRow;|
          } else {|
            \${$variable}[] = \$__row;|
          }|
        }
    ")
  ];
}

function TransformColumnNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $code     = $node["properties"]["code"] ?? '$value';
  $variable = GenerateNodeVariable($node, "transform");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__code = " . var_export($code, true) . ";|
        foreach ({$source} as \$__row) {|
          \$__newRow = \$__row;|
          if (isset(\$__newRow[$column])) {|
            \$value = \$__newRow[$column];|
            try {|
              eval('\$__result = ' . \$__code . ';');|
              \$__newRow[$column] = (string)\$__result;|
            } catch (Throwable \$e) {|
            }|
          }|
          \${$variable}[] = \$__newRow;|
        }
    ")
  ];
}

function TruncateColumnNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "truncate");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        foreach ({$source} as \$__row) {|
          if (\$__row === null) {|
            continue;|
          }|
          \$__newRow = \$__row;|
          if (isset(\$__newRow[$column])) {|
            \$__value = trim((string)\$__newRow[$column]);|
            \$__value = str_replace(',', '.', \$__value);|
            if (is_numeric(\$__value)) {|
              \$__newRow[$column] = (string)((int)((float)\$__value));|
            }|
          }|
          \${$variable}[] = \$__newRow;|
        }
    ")
  ];
}

function UniqueFromColumnNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "unique");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__seen = [];|
        foreach ({$source} as \$__row) {|
          if (\$__row === null) {|
            continue;|
          }|
          if ($column >= count(\$__row)) {|
            continue;|
          }|
          \$__value = (string)(\$__row[$column] ?? '');|
          if (!isset(\$__seen[\$__value])) {|
            \$__seen[\$__value] = true;|
            \${$variable}[] = [\$__value];|
          }|
        }
    ")
  ];
}

function ValueFrequencyNode(array $graph, array $node): array {

  $source   = ResolveInputValue($graph, $node, "data", []);
  $column   = intval($node["properties"]["column"] ?? 0);
  $variable = GenerateNodeVariable($node, "frequency");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = [];|
      \$__freq = [];|
      foreach ({$source} as \$__row) {|
        if (\$__row === null) {|
          continue;|
        }|
        if ($column >= count(\$__row)) {|
          continue;|
        }|
        \$__value = (string)(\$__row[$column] ?? '');|
        if (isset(\$__freq[\$__value])) {|
          \$__freq[\$__value]++;|
        } else {|
          \$__freq[\$__value] = 1;|
        }|
      }|
      foreach (\$__freq as \$__value => \$__count) {|
        \${$variable}[] = [\$__value, (string)\$__count];|
      }
    ")
  ];
}

function ConvertTextToListNode(array $graph, array $node): array {

  $source    = ResolveInputValue($graph, $node, "text", "");
  $delimiter = var_export($node["properties"]["delimiter"] ?? ";", true);
  $variable  = GenerateNodeVariable($node, "texttolist");

  return [
      "outputs" => [
          "list" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__lines = preg_split('/\\r\\n|\\r|\\n/', (string){$source});|
        foreach (\$__lines as \$__line) {|
          \$__line = trim(\$__line);|
          if (\$__line === '') {|
            continue;|
          }|
          \${$variable}[] = explode({$delimiter}, \$__line);|
        }
      ")
  ];
}

function ConvertListToTextNode(array $graph, array $node): array {

  $source    = ResolveInputValue($graph, $node, "list", []);
  $delimiter = var_export($node["properties"]["delimiter"] ?? ";", true);
  $variable  = GenerateNodeVariable($node, "listtotext");

  return [
      "outputs" => [
          "text" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = '';|
        \$__rows = [];|
        foreach ({$source} as \$__row) {|
          if (is_array(\$__row)) {|
            \$__rows[] = implode({$delimiter}, \$__row);|
          } else {|
            \$__rows[] = (string)\$__row;|
          }|
        }|
        \${$variable} = implode(PHP_EOL, \$__rows);
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="DATABASE">
function DatabaseConnectionNode(array $node): array {

  $host     = $node["properties"]["host"] ?? "localhost";
  $username = $node["properties"]["username"] ?? "root";
  $password = $node["properties"]["password"] ?? "";
  $port     = (int) ($node["properties"]["port"] ?? 3306);
  $catalog  = $node["properties"]["catalog"] ?? "products";

  $variable = GenerateNodeVariable($node, "database");

  return [
      "outputs" => [
          "connection" => [
              "variable" => $variable,
              "type"     => "database"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [
          'host' => '{$host}',
          'username' => '{$username}',
          'password' => '{$password}',
          'port' => {$port},
          'catalog' => '{$catalog}'
        ];
      ")
  ];
}

function SetDatabaseTimeoutNode(array $node): array {

  $timeout = intval($node["properties"]["timeout"] ?? 60);

  return [
      "outputs" => [],
      "lines"   => Lines("
        \$GLOBALS['FLOW_DB_TIMEOUT'] = {$timeout};
      ")
  ];
}

function CheckDatabaseConnectionNode(array $graph, array $node): array {

  $database = ResolveInputValue($graph, $node, "connection", "null");

  $connectedVariable = GenerateNodeVariable($node, "connected");
  $errorVariable     = GenerateNodeVariable($node, "error");

  return [
      "outputs" => [
          "connected" => [
              "variable" => $connectedVariable,
              "type"     => "boolean"
          ],
          "error"     => [
              "variable" => $errorVariable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$connectedVariable} = false;|
        \${$errorVariable} = '';|
        try {|
          \$__db = OpenDatabaseConfig({$database});|
          \$__db->close();|
          \${$connectedVariable} = true;|
        } catch (Throwable \$ex) {|
          \${$errorVariable} = \$ex->getMessage();|
        }
      ")
  ];
}

function TableCountRowsNode(array $graph, array $node): array {

  $database  = ResolveInputValue($graph, $node, "connection", "null");
  $tableName = ResolveInputValue($graph, $node, "tableName", $node["properties"]["tableName"] ?? "");

  $variable = GenerateNodeVariable($node, "count");

  return [
      "outputs" => [
          "count" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__db = OpenDatabaseConfig({$database});|
        \$__table = preg_replace('/[^a-zA-Z0-9_\\.]/', '', (string)({$tableName}));|
        \${$variable} = 0;|
        if (\$__table !== '') {|
          \$__result = DatabaseQuery(\$__db, \"SELECT COUNT(*) AS total FROM {\$__table}\");|
          if (count(\$__result) > 0) {|
            \${$variable} = intval(\$__result[0]['total'] ?? 0);|
          }|
        }|
        \$__db->close();
      ")
  ];
}

function ValidateConnectionNode(array $graph, array $node): array {

  $database = ResolveInputValue($graph, $node, "connection", "null");

  $variable = GenerateNodeVariable($node, "connection");

  return [
      "outputs" => [
          "connection" => [
              "variable" => $variable,
              "type"     => "database"
          ]
      ],
      "lines"   => Lines("
        \$__db = OpenDatabaseConfig({$database});|
        \$__db->close();|
        \${$variable} = {$database};
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="FILEPICKER">
function FileOpenDialogNode(array $node): array {

  $filter = $node["properties"]["filter"] ?? "*.*";
  $title  = $node["properties"]["title"] ?? "Select File";

  $variable = GenerateNodeVariable($node, "file");

  return [
      "outputs" => [
          "filePath" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalFire([
          'title' => " . var_export($title, true) . ",
          'input' => 'file',
          'inputAttributes' => [
            'accept' => " . var_export($filter, true) . "
          ]
        ]);
      ")
  ];
}

function FileSaveDialogNode(array $node): array {

  $title       = $node["properties"]["title"] ?? "Save File";
  $defaultName = $node["properties"]["defaultName"] ?? "";

  $variable = GenerateNodeVariable($node, "file");

  return [
      "outputs" => [
          "filePath" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalPrompt(
          " . var_export($title, true) . ",
          " . var_export($defaultName, true) . "
        );
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="FILESYSTEM">
function CopyEANImageNode(array $graph, array $node): array {

  $source = ResolveInputValue($graph, $node, "data", []);
  $column = intval($node["properties"]["column"] ?? 0);

  $variable = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = true;|
        foreach ({$source} as \$__row) {|
          if (\$__row === null || !isset(\$__row[$column])) {|
            continue;|
          }|
          \$__ean = preg_replace('/[^0-9]/', '', (string)\$__row[$column]);|
          if (\$__ean === '') {|
            continue;|
          }|
          \$__path = '/img/prod/' . implode('/', str_split(substr(\$__ean, 0, 5))) . '/' . \$__ean . '/1.jpg';|
          if (!file_exists(\$__path)) {|
            \${$variable} = false;|
          }|
        }
      ")
  ];
}

function CopyFileNode(array $graph, array $node): array {

  $source      = ResolveInputValue($graph, $node, "source", "");
  $destination = ResolveInputValue($graph, $node, "destination", "");
  $variable    = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = false;|
        \$__source = (string)({$source});|
        \$__destination = (string)({$destination});|
        if (\$__source !== '' && \$__destination !== '' && file_exists(\$__source)) {|
          \$__directory = dirname(\$__destination);|
          if (!is_dir(\$__directory)) {|
            mkdir(\$__directory, 0777, true);|
          }|
          \${$variable} = copy(\$__source, \$__destination);|
        }
      ")
  ];
}

function CreateDirectoriesNode(array $graph, array $node): array {

  $path = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");

  $variable = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__path = (string)({$path});|
        \${$variable} = false;|
        if (\$__path !== '') {|
          \${$variable} = is_dir(\$__path) || mkdir(\$__path, 0777, true);|
        }
      ")
  ];
}

function DeleteDirectoryNode(array $graph, array $node): array {

  $path = ResolveInputValue($graph, $node, "path", "");

  $variable = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__path = (string)({$path});|
        \${$variable} = is_dir(\$__path) ? rmdir(\$__path) : false;
      ")
  ];
}

function DeleteFileNode(array $graph, array $node): array {

  $path = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");

  $variable = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__path = (string)({$path});|
        \${$variable} = file_exists(\$__path) ? unlink(\$__path) : false;
      ")
  ];
}

function DirectoryExistsNode(array $graph, array $node): array {

  $path = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");

  $variable = GenerateNodeVariable($node, "exists");

  return [
      "outputs" => [
          "exists" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__path = (string)({$path});|
        \${$variable} = is_dir(\$__path);
      ")
  ];
}

function EANToFolderNode(array $graph, array $node): array {

  $ean = ResolveInputValue($graph, $node, "ean", "");

  $variable = GenerateNodeVariable($node, "folder");

  return [
      "outputs" => [
          "folder" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \$__ean = preg_replace('/[^0-9]/', '', (string)({$ean}));|
        \${$variable} = implode('/', str_split(substr(\$__ean, 0, 5)));
      ")
  ];
}

function CSVFileWriteNode(array $graph, array $node): array {

  $list     = ResolveInputValue($graph, $node, "list", []);
  $variable = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = false;|
      header('Content-Type: text/csv; charset=utf-8');|
      header('Content-Disposition: attachment; filename=\"export.csv\"');|
      \$__fp = fopen('php://output', 'w');|
      foreach ({$list} as \$__row) {|
        fputcsv(\$__fp, \$__row, ';');|
      }|
      fclose(\$__fp);|
      \${$variable} = true;|
      exit;
    ")
  ];
}

function ExtractFilePathComponentsNode(array $graph, array $node): array {

  $filename = ResolveInputValue($graph, $node, "filename", "");
  $pathVar  = GenerateNodeVariable($node, "path");
  $dirsVar  = GenerateNodeVariable($node, "directories");

  return [
      "outputs" => [
          "path"        => [
              "variable" => $pathVar,
              "type"     => "string"
          ],
          "directories" => [
              "variable" => $dirsVar,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \$__filename = (string)({$filename});|
        \${$pathVar} = dirname(\$__filename);|
        \${$dirsVar} = [];|
        foreach (explode(DIRECTORY_SEPARATOR, trim(\${$pathVar}, '/\\\\')) as \$__part) {|
          if (\$__part !== '') {|
            \${$dirsVar}[] = [\$__part];|
          }|
        }
      ")
  ];
}

function FileExistsNode(array $graph, array $node): array {

  $path = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");

  $variable = GenerateNodeVariable($node, "exists");

  return [
      "outputs" => [
          "exists" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__path = (string)({$path});|
        \${$variable} = file_exists(\$__path);
      ")
  ];
}

function GetFileSizeNode(array $graph, array $node): array {

  $path     = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");
  $variable = GenerateNodeVariable($node, "size");

  return [
      "outputs" => [
          "size" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__path = (string)({$path});|
        \${$variable} = file_exists(\$__path) ? filesize(\$__path) : 0;
      ")
  ];
}

function ListFoldersNode(array $graph, array $node): array {

  $path = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");

  $foldersVar = GenerateNodeVariable($node, "folders");
  $countVar   = GenerateNodeVariable($node, "count");

  return [
      "outputs" => [
          "folders" => [
              "variable" => $foldersVar,
              "type"     => "list"
          ],
          "count"   => [
              "variable" => $countVar,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$foldersVar} = [];|
        \$__path = (string)({$path});|
        if (is_dir(\$__path)) {|
          foreach (glob(\$__path . '/*', GLOB_ONLYDIR) as \$__folder) {|
            \${$foldersVar}[] = [\$__folder];|
          }|
        }|
        \${$countVar} = count(\${$foldersVar});
      ")
  ];
}

function ListFilesNode(array $graph, array $node): array {

  $path   = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");
  $filter = $node["properties"]["filter"] ?? "*.*";

  $filesVar = GenerateNodeVariable($node, "files");
  $countVar = GenerateNodeVariable($node, "count");

  return [
      "outputs" => [
          "files" => [
              "variable" => $filesVar,
              "type"     => "list"
          ],
          "count" => [
              "variable" => $countVar,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$filesVar} = [];|
        \$__path = rtrim((string)({$path}), '/\\\\');|
        foreach (glob(\$__path . '/" . addslashes($filter) . "') as \$__file) {|
          if (is_file(\$__file)) {|
            \${$filesVar}[] = [\$__file];|
          }|
        }|
        \${$countVar} = count(\${$filesVar});|
      ")
  ];
}

function GetEANTreeListNode(array $graph, array $node): array {
  $graph    = [];
  $path     = $_SERVER['DOCUMENT_ROOT'] . "/img/prod";
  $variable = GenerateNodeVariable($node, "eantree");

  return [
      "outputs" => [
          "eans" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        \$__queue = [(string)('{$path}')];|
        while (!empty(\$__queue)) {|
          \$__folder = array_shift(\$__queue);|
          if (!is_dir(\$__folder)) {|
            continue;|
          }|
          \${$variable}[] = [\$__folder];|
          foreach (glob(\$__folder . '/*', GLOB_ONLYDIR) as \$__subFolder) {|
            \$__queue[] = \$__subFolder;|
          }|
        }
      ")
  ];
}

function FolderScannerNode(array $graph, array $node): array {

  $path       = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");
  $foldersVar = GenerateNodeVariable($node, "folders");
  $countVar   = GenerateNodeVariable($node, "count");

  return [
      "outputs" => [
          "files" => [
              "variable" => $foldersVar,
              "type"     => "list"
          ],
          "count" => [
              "variable" => $countVar,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$foldersVar} = [];|
        \$__queue = [];|
        \$__root = trim((string)({$path}));|
        if (is_dir(\$__root)) {|
          \$__queue[] = realpath(\$__root);|
        }|
        while (!empty(\$__queue)) {|
          \$__folder = array_shift(\$__queue);|
          foreach (glob(\$__folder . '/*', GLOB_ONLYDIR) as \$__subFolder) {|
            \${$foldersVar}[] = [\$__subFolder];|
            \$__queue[] = \$__subFolder;|
          }|
        }|
        \${$countVar} = count(\${$foldersVar});
      ")
  ];
}

function MoveFileNode(array $graph, array $node): array {

  $source      = ResolveInputValue($graph, $node, "source", "");
  $destination = ResolveInputValue($graph, $node, "destination", "");
  $variable    = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__source = (string)({$source});|
        \$__destination = (string)({$destination});|
        \${$variable} = false;|
        if (\$__source !== '' && \$__destination !== '') {|
          \$__dir = dirname(\$__destination);|
          if (!is_dir(\$__dir)) {|
            mkdir(\$__dir, 0777, true);|
          }|
          \${$variable} = rename(\$__source, \$__destination);|
        }
      ")
  ];
}

function ReadFileMetadataNode(array $graph, array $node): array {
  $path         = ResolveInputValue($graph, $node, "path", $node["properties"]["path"] ?? "");
  $sizeVar      = GenerateNodeVariable($node, "size");
  $createdVar   = GenerateNodeVariable($node, "created");
  $modifiedVar  = GenerateNodeVariable($node, "modified");
  $extensionVar = GenerateNodeVariable($node, "extension");
  $metadataVar  = GenerateNodeVariable($node, "metadata");

  return [
      "outputs" => [
          "size"      => ["variable" => $sizeVar, "type" => "integer"],
          "created"   => ["variable" => $createdVar, "type" => "string"],
          "modified"  => ["variable" => $modifiedVar, "type" => "string"],
          "extension" => ["variable" => $extensionVar, "type" => "string"],
          "metadata"  => ["variable" => $metadataVar, "type" => "list"]
      ],
      "lines"   => Lines("
        \$__file = (string)({$path});|
        \${$sizeVar} = file_exists(\$__file) ? filesize(\$__file) : 0;|
        \${$createdVar} = file_exists(\$__file) ? date('Y-m-d H:i:s', filectime(\$__file)) : '';|
        \${$modifiedVar} = file_exists(\$__file) ? date('Y-m-d H:i:s', filemtime(\$__file)) : '';|
        \${$extensionVar} = file_exists(\$__file) ? strtolower(pathinfo(\$__file, PATHINFO_EXTENSION)) : '';|
        \${$metadataVar} = [|
          ['size',(string)\${$sizeVar}],|
          ['created',\${$createdVar}],|
          ['modified',\${$modifiedVar}],|
          ['extension',\${$extensionVar}]|
        ];
      ")
  ];
}

function ReadCSVNode(array $graph, array $node): array {

  $filename  = ResolveInputValue($graph, $node, "filename", $node["properties"]["filename"] ?? "");
  $delimiter = $node["properties"]["delimiter"] ?? ";";
  $dataVar   = GenerateNodeVariable($node, "data");
  $rowsVar   = GenerateNodeVariable($node, "rows");
  $colsVar   = GenerateNodeVariable($node, "columns");

  return [
      "outputs" => [
          "data"    => ["variable" => $dataVar, "type" => "list"],
          "rows"    => ["variable" => $rowsVar, "type" => "integer"],
          "columns" => ["variable" => $colsVar, "type" => "integer"]
      ],
      "lines"   => Lines("
        \${$dataVar} = [];|
        \${$rowsVar} = 0;|
        \${$colsVar} = 0;|
        \$__file = \$_SERVER['DOCUMENT_ROOT'] . '/csv/flow/' . basename((string)({$filename}));|
        if (file_exists(\$__file)) {|
          \$__fp = fopen(\$__file, 'r');|
          while ((\$__row = fgetcsv(\$__fp, 0, '" . addslashes($delimiter) . "')) !== false) {|
            \${$dataVar}[] = \$__row;|
            \${$rowsVar}++;|
            if (count(\$__row) > \${$colsVar}) {|
              \${$colsVar} = count(\$__row);|
            }|
          }|
          fclose(\$__fp);|
        }
      ")
  ];
}

function ReadTextFileNode(array $graph, array $node): array {

  $filename = ResolveInputValue($graph, $node, "filename", $node["properties"]["filename"] ?? "");
  $textVar  = GenerateNodeVariable($node, "text");
  $linesVar = GenerateNodeVariable($node, "lines");

  return [
      "outputs" => [
          "text"  => ["variable" => $textVar, "type" => "string"],
          "lines" => ["variable" => $linesVar, "type" => "list"]
      ],
      "lines"   => Lines("
        \$__file = (string)({$filename});|
        \${$textVar} = file_exists(\$__file) ? file_get_contents(\$__file) : '';|
        \${$linesVar} = [];|
        foreach (preg_split('/\\r\\n|\\r|\\n/', \${$textVar}) as \$__line) {|
          \${$linesVar}[] = [\$__line];|
        }
      ")
  ];
}

function WriteTextFileNode(array $graph, array $node): array {

  $content  = ResolveInputValue($graph, $node, "content", "");
  $filename = ResolveInputValue($graph, $node, "filename", $node["properties"]["filename"] ?? "");
  $variable = GenerateNodeVariable($node, "success");

  return [
      "outputs" => [
          "success" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__content = {$content};|
        \$__filename = (string)({$filename});|
        \${$variable} = false;|
        if (\$__filename !== '') {|
          \$__dir = dirname(\$__filename);|
          if (!is_dir(\$__dir)) {|
            mkdir(\$__dir, 0777, true);|
          }|
          if (is_array(\$__content)) {|
            \$__content = implode(PHP_EOL, array_map(function(\$r){ return is_array(\$r) ? implode(';', \$r) : (string)\$r; }, \$__content));|
          }|
          \${$variable} = file_put_contents(\$__filename, (string)\$__content) !== false;|
        }
      ")
  ];
}

function VATColumnNode(array $graph, array $node): array {

  $data         = ResolveInputValue($graph, $node, "data", []);
  $column       = ResolveInputValue($graph, $node, "column", $node["properties"]["column"] ?? "0");
  $vat          = ResolveInputValue($graph, $node, "vat", $node["properties"]["vat"] ?? "23");
  $mode         = $node["properties"]["mode"] ?? "Add";
  $ignoreHeader = ($node["properties"]["ignore_header"] ?? "Yes") === "Yes";

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = {$data};|
        \$__column = (int)({$column});|
        \$__vat = (float)({$vat});|
        \$__first = true;|
        foreach (\${$variable} as &\$__row) {|
          if (\$__first && " . ($ignoreHeader ? "true" : "false") . ") {|
            \$__first = false;|
            continue;|
          }|
          \$__first = false;|
          if (!isset(\$__row[\$__column])) {|
            continue;|
          }|
          \$__value = (float)str_replace(',', '.', (string)\$__row[\$__column]);|
          if ('{$mode}' === 'Add') {|
            \$__value *= (1 + (\$__vat / 100));|
          } else {|
            \$__value /= (1 + (\$__vat / 100));|
          }|
          \$__row[\$__column] = number_format(\$__value, 2, '.', '');|
        }|
        unset(\$__row);
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="IO">
function EchoTextNode(array $graph, array $node): array {

  $value = ResolveInputValue($graph, $node, "value", $node["properties"]["value"] ?? "");

  return [
      "outputs" => [],
      "lines"   => Lines("
        echo {$value} .'<br>';
      ")
  ];
}

function ConfirmationDialogNode(array $graph, array $node): array {

  $message = ResolveInputValue($graph, $node, "message", "''");

  $title = addslashes($node["properties"]["title"] ?? "Confirmation");

  $icon = match (strtolower($node["properties"]["style"] ?? "question")) {
    "warning"     => "warning",
    "error"       => "error",
    "information" => "info",
    default       => "question"
  };

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalConfirm('{$title}', {$message}, '{$icon}');
      ")
  ];
}

function DatePickerNode(array $node): array {

  $title       = addslashes($node["properties"]["title"] ?? "Select Date");
  $defaultDate = addslashes($node["properties"]["defaultDate"] ?? "Today");
  $variable    = GenerateNodeVariable($node, "date");

  return [
      "outputs" => [
          "date" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalDatePicker('{$title}', '{$defaultDate}');
      ")
  ];
}

function DateTimePickerNode(array $node): array {

  $title           = addslashes($node["properties"]["title"] ?? "Select Date & Time");
  $defaultDateTime = addslashes($node["properties"]["defaultDateTime"] ?? "Now");

  $variable = GenerateNodeVariable($node, "datetime");

  return [
      "outputs" => [
          "datetime" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalDateTimePicker('{$title}', '{$defaultDateTime}');
      ")
  ];
}

function DelayNode(array $graph, array $node): array {

  $milliseconds = ResolveInputValue($graph, $node, "milliseconds", $node["properties"]["milliseconds"] ?? "1000");

  return [
      "outputs" => [],
      "lines"   => Lines("
        usleep((int)({$milliseconds}) * 1000);
      ")
  ];
}

function EchoListFormattedNode(array $graph, array $node): array {

  $list = ResolveInputValue($graph, $node, "list", []);

  $maxWidth = intval($node["properties"]["maxWidth"] ?? 120);
  $headers  = ($node["properties"]["headers"] ?? "Yes") === "Yes";

  return [
      "outputs" => [],
      "lines"   => Lines("
        echo '<table border=\"1\" cellspacing=\"0\" cellpadding=\"4\">';|
        \$__firstRow = true;|
        foreach ({$list} as \$__row) {|
          echo '<tr>';|
          foreach (\$__row as \$__cell) {|
            \$__cell = substr((string)\$__cell, 0, {$maxWidth});|
            if ({$headers} && \$__firstRow) {|
              echo '<th>' . htmlspecialchars(\$__cell) . '</th>';|
            } else {|
              echo '<td>' . htmlspecialchars(\$__cell) . '</td>';|
            }|
          }|
          echo '</tr>';|
          \$__firstRow = false;|
        }|
        echo '</table>';
      ")
  ];
}

function EchoListNode(array $graph, array $node): array {

  $list = ResolveInputValue($graph, $node, "list", []);

  return [
      "outputs" => [],
      "lines"   => Lines("
        foreach ({$list} as \$__row) {|
          if (is_array(\$__row)) {|
            echo implode(' | ', \$__row) . '<br>';|
          } else {|
            echo \$__row . '<br>';|
          }|
        }
      ")
  ];
}

function InputBoxNode(array $node): array {

  $title        = addslashes($node["properties"]["title"] ?? "Input Required");
  $prompt       = addslashes($node["properties"]["prompt"] ?? "");
  $defaultValue = addslashes($node["properties"]["defaultValue"] ?? "");

  $variable = GenerateNodeVariable($node, "value");

  return [
      "outputs" => [
          "value" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalInputBox('{$title}', '{$prompt}', '{$defaultValue}');
      ")
  ];
}

function MessageBoxNode(array $graph, array $node): array {

  $title   = ResolveInputValue($graph, $node, "title", "'" . addslashes($node["properties"]["title"] ?? "Message") . "'");
  $message = ResolveInputValue($graph, $node, "message", "'" . addslashes($node["properties"]["message"] ?? "") . "'");

  $icon = match (strtolower($node["properties"]["style"] ?? "information")) {
    "success"  => "success",
    "warning"  => "warning",
    "error"    => "error",
    "question" => "question",
    default    => "info"
  };

  return [
      "outputs" => [],
      "lines"   => Lines("
        SwalMessageBox({$title}, {$message}, '{$icon}');
      ")
  ];
}

function MessageBoxBooleanNode(array $graph, array $node): array {

  $value        = ResolveInputValue($graph, $node, "value", "false");
  $trueMessage  = ResolveInputValue($graph, $node, "trueMessage", "'" . addslashes($node["properties"]["trueMessage"] ?? "") . "'");
  $falseMessage = ResolveInputValue($graph, $node, "falseMessage", "'" . addslashes($node["properties"]["falseMessage"] ?? "") . "'");

  $title = addslashes($node["properties"]["title"] ?? "Message");

  $icon = match (strtolower($node["properties"]["style"] ?? "information")) {
    "success"  => "success",
    "warning"  => "warning",
    "error"    => "error",
    "question" => "question",
    default    => "info"
  };

  return [
      "outputs" => [],
      "lines"   => Lines("
        SwalMessageBox(
          '{$title}',
          ((bool)({$value}) ? {$trueMessage} : {$falseMessage}),
          '{$icon}'
        );
      ")
  ];
}

function TextBlockToListNode(array $graph, array $node): array {

  $text = ResolveInputValue($graph, $node, "text", "''");

  $delimiter   = addslashes($node["properties"]["delimiter"] ?? "\n");
  $removeEmpty = ($node["properties"]["removeEmpty"] ?? "Yes") === "Yes";
  $trim        = ($node["properties"]["trim"] ?? "Yes") === "Yes";

  $variable = GenerateNodeVariable($node, "list");

  return [
      "outputs" => [
          "list" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        foreach (explode('{$delimiter}', (string)({$text})) as \$__item) {|
          " . ($trim ? "\$__item = trim(\$__item);" : "") . "|
          " . ($removeEmpty ? "if (\$__item === '') { continue; }" : "") . "|
          \${$variable}[] = [\$__item];|
        }
      ")
  ];
}

function TextLineNode(array $node): array {

  $text = addslashes($node["properties"]["text"] ?? "");

  $variable = GenerateNodeVariable($node, "text");

  return [
      "outputs" => [
          "text" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = '{$text}';
      ")
  ];
}

function TimePickerNode(array $node): array {

  $title       = addslashes($node["properties"]["title"] ?? "Select Time");
  $defaultTime = addslashes($node["properties"]["defaultTime"] ?? "now");

  $variable = GenerateNodeVariable($node, "time");

  return [
      "outputs" => [
          "time" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalTimePicker('{$title}', '{$defaultTime}');
      ")
  ];
}

function ButtonNode(array $graph, array $node): array {

  $caption = ResolveInputValue($graph, $node, "caption", "'" . addslashes($node["properties"]["caption"] ?? "Submit") . "'");

  $value = addslashes($node["properties"]["value"] ?? "submit");
  $style = strtolower($node["properties"]["style"] ?? "primary");

  $variable = GenerateNodeVariable($node, "value");

  return [
      "outputs" => [
          "value" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = SwalButton({$caption}, '{$value}', '{$style}');
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="LOGIC">
function CompareNode(array $graph, array $node): array {
  $a          = ResolveInputValue($graph, $node, "a", "null");
  $b          = ResolveInputValue($graph, $node, "b", "null");
  $operator   = $node["properties"]["operator"] ?? "=";
  $comparison = match ($operator) {
    "="     => "{$a} == {$b}",
    "<>"    => "{$a} != {$b}",
    ">"     => "{$a} > {$b}",
    "<"     => "{$a} < {$b}",
    ">="    => "{$a} >= {$b}",
    "<="    => "{$a} <= {$b}",
    default => "{$a} == {$b}"
  };
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ({$comparison});
      ")
  ];
}

function ContainsAnyNode(array $graph, array $node): array {

  $source     = ResolveInputValue($graph, $node, "source", "''");
  $values     = ResolveInputValue($graph, $node, "values", "[]");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "Yes") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = false;|
        \$__source = (string)({$source});|
        " . ($ignoreCase ? "\$__source = mb_strtolower(\$__source);" : "") . "|
        foreach ({$values} as \$__item) {|
          \$__value = is_array(\$__item) ? (string)(\$__item[0] ?? '') : (string)\$__item;|
          " . ($ignoreCase ? "\$__value = mb_strtolower(\$__value);" : "") . "|
          if (\$__value !== '' && str_contains(\$__source, \$__value)) {|
            \${$variable} = true;|
            break;|
          }|
        }
      ")
  ];
}

function EndsWithAnyNode(array $graph, array $node): array {

  $source     = ResolveInputValue($graph, $node, "source", "''");
  $values     = explode("|", $node["properties"]["values"] ?? "");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "Yes") === "Yes";
  $valuesCode = var_export($values, true);
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = false;|
        \$__source = (string)({$source});|
        " . ($ignoreCase ? "\$__source = mb_strtolower(\$__source);" : "") . "|
        foreach ({$valuesCode} as \$__value) {|
          " . ($ignoreCase ? "\$__value = mb_strtolower(\$__value);" : "") . "|
          if (\$__value !== '' && str_ends_with(\$__source, \$__value)) {|
            \${$variable} = true;|
            break;|
          }|
        }
      ")
  ];
}

function HasCharNode(array $graph, array $node): array {

  $source     = ResolveInputValue($graph, $node, "source", "''");
  $character  = addslashes($node["properties"]["character"] ?? "");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "No") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__source = (string)({$source});|
        \$__char = '{$character}';|
        " . ($ignoreCase ? "\$__source = mb_strtolower(\$__source); \$__char = mb_strtolower(\$__char);" : "") . "|
        \${$variable} = (\$__char !== '' && str_contains(\$__source, \$__char));
      ")
  ];
}

function HasDigitsNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "source", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/\\d/', (string)({$source})) === 1;
      ")
  ];
}

function HasNonLetterCharsNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "source", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/[^\\p{L}]/u', (string)({$source})) === 1;
      ")
  ];
}

function HasWhiteSpaceNode(array $graph, array $node): array {
  $source   = ResolveInputValue($graph, $node, "source", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/\\s/', (string)({$source})) === 1;
      ")
  ];
}

function IsBooleanNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = is_bool({$value});
      ")
  ];
}

function IsDateNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = false;|
        try {|
          new DateTime((string)({$value}));|
          \${$variable} = true;|
        } catch (Throwable \$__ex) {|
        }
      ")
  ];
}

function IsEmailNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = filter_var((string)({$value}), FILTER_VALIDATE_EMAIL) !== false;
      ")
  ];
}

function IsEmptyNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = empty({$value});
      ")
  ];
}

function IsEqualNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "null");
  $b        = ResolveInputValue($graph, $node, "b", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ({$a} == {$b});
      ")
  ];
}

function IsGuidNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/', (string)({$value})) === 1;
      ")
  ];
}

function IsHexadecimalNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/^[0-9a-fA-F]+$/', (string)({$value})) === 1;
      ")
  ];
}

function IsInListNode(array $graph, array $node): array {
  $value      = ResolveInputValue($graph, $node, "value", "null");
  $list       = ResolveInputValue($graph, $node, "list", "[]");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "Yes") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = false;|
        \$__value = (string)({$value});|
        " . ($ignoreCase ? "\$__value = mb_strtolower(\$__value);" : "") . "|
        foreach ({$list} as \$__item) {|
          \$__itemValue = is_array(\$__item) ? (string)(\$__item[0] ?? '') : (string)\$__item;|
          " . ($ignoreCase ? "\$__itemValue = mb_strtolower(\$__itemValue);" : "") . "|
          if (\$__itemValue === \$__value) {|
            \${$variable} = true;|
            break;|
          }|
        }
      ")
  ];
}

function IsLowerCaseNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__value = (string)({$value});|
        \${$variable} = (\$__value !== '' && \$__value === mb_strtolower(\$__value));
      ")
  ];
}

function IsNotEqualNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "null");
  $b        = ResolveInputValue($graph, $node, "b", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ({$a} != {$b});
      ")
  ];
}

function IsNullNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ({$value} === null);
      ")
  ];
}

function IsNumericNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = is_numeric({$value});
      ")
  ];
}

function IsOctalNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "null");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/^[0-7]+$/', (string)({$value})) === 1;
      ")
  ];
}

function IsPatternValidNode(array $graph, array $node): array {
  $value      = ResolveInputValue($graph, $node, "value", "''");
  $pattern    = addslashes($node["properties"]["pattern"] ?? "");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "No") === "Yes";
  $regex      = "/" . $pattern . "/" . ($ignoreCase ? "i" : "");
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('{$regex}', (string)({$value})) === 1;
      ")
  ];
}

function IsPrimeNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__number = (int)({$value});|
        \${$variable} = \$__number >= 2;|
        if (\${$variable}) {|
          for (\$__i = 2; \$__i <= sqrt(\$__number); \$__i++) {|
            if (\$__number % \$__i === 0) {|
              \${$variable} = false;|
              break;|
            }|
          }|
        }
      ")
  ];
}

function IsUpperCaseNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \$__value = (string)({$value});|
        \${$variable} = (\$__value !== '' && \$__value === mb_strtoupper(\$__value));
      ")
  ];
}

function IsUrlNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = filter_var((string)({$value}), FILTER_VALIDATE_URL) !== false;
      ")
  ];
}

function IsValidBinaryNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('/^[01]+$/', trim((string)({$value}))) === 1;
      ")
  ];
}

function IsValidJsonNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        json_decode((string)({$value}), true);|
        \${$variable} = (json_last_error() === JSON_ERROR_NONE);
      ")
  ];
}

function IsValidXmlNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        libxml_use_internal_errors(true);|
        \${$variable} = simplexml_load_string((string)({$value})) !== false;|
        libxml_clear_errors();
      ")
  ];
}

function NegateBooleanNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "false");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = !((bool)({$value}));
      ")
  ];
}

function RandomBooleanNode(array $node): array {
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (bool)random_int(0, 1);
      ")
  ];
}

function RegexMatchNode(array $graph, array $node): array {
  $value      = ResolveInputValue($graph, $node, "value", "''");
  $pattern    = addslashes($node["properties"]["pattern"] ?? "");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "No") === "Yes";
  $regex      = "/" . $pattern . "/" . ($ignoreCase ? "i" : "");
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_match('{$regex}', (string)({$value})) === 1;
      ")
  ];
}

function StartsWithAnyNode(array $graph, array $node): array {
  $source     = ResolveInputValue($graph, $node, "source", "''");
  $values     = explode("|", $node["properties"]["values"] ?? "");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "Yes") === "Yes";
  $valuesCode = var_export($values, true);
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = false;|
        \$__source = (string)({$source});|
        " . ($ignoreCase ? "\$__source = mb_strtolower(\$__source);" : "") . "|
        foreach ({$valuesCode} as \$__value) {|
          " . ($ignoreCase ? "\$__value = mb_strtolower(\$__value);" : "") . "|
          if (\$__value !== '' && str_starts_with(\$__source, \$__value)) {|
            \${$variable} = true;|
            break;|
          }|
        }
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="MATH">
function AbsoluteNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = abs((float)({$value}));
      ")
  ];
}

function CeilNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ceil((float)({$value}));
      ")
  ];
}

function ExtractDecimalPartNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = (float)({$value});|
        \${$variable} = abs(\$__value - (int)\$__value);
      ")
  ];
}

function FloorNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = floor((float)({$value}));
      ")
  ];
}

function LerpNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "0");
  $b        = ResolveInputValue($graph, $node, "b", "0");
  $t        = ResolveInputValue($graph, $node, "t", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ((float)({$a}) + (((float)({$b}) - (float)({$a})) * (float)({$t})));
      ")
  ];
}

function MathNegateNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = -((float)({$value}));
      ")
  ];
}

function MathRoundNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $decimals = ResolveInputValue($graph, $node, "decimals", $node["properties"]["decimals"] ?? "2");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = round((float)({$value}), (int)({$decimals}));
      ")
  ];
}

function SignNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__value = (float)({$value});|
        \${$variable} = \$__value <=> 0;
      ")
  ];
}

function TruncateNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (int)((float)({$value}));
      ")
  ];
}

function MathAddNode(array $graph, array $node): array {
  $left     = ResolveInputValue($graph, $node, "left", "0");
  $right    = ResolveInputValue($graph, $node, "right", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ((float)({$left}) + (float)({$right}));
      ")
  ];
}

function MathDivideNode(array $graph, array $node): array {
  $left     = ResolveInputValue($graph, $node, "left", "0");
  $right    = ResolveInputValue($graph, $node, "right", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__right = (float)({$right});|
        \${$variable} = (\$__right == 0 ? 0 : ((float)({$left}) / \$__right));
      ")
  ];
}

function MathMultiplyNode(array $graph, array $node): array {
  $left     = ResolveInputValue($graph, $node, "left", "0");
  $right    = ResolveInputValue($graph, $node, "right", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ((float)({$left}) * (float)({$right}));
      ")
  ];
}

function MathSubtractNode(array $graph, array $node): array {
  $left     = ResolveInputValue($graph, $node, "left", "0");
  $right    = ResolveInputValue($graph, $node, "right", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ((float)({$left}) - (float)({$right}));
      ")
  ];
}

function Log10Node(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = (float)({$value});|
        \${$variable} = (\$__value <= 0 ? 0 : log10(\$__value));
      ")
  ];
}

function LogNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = (float)({$value});|
        \${$variable} = (\$__value <= 0 ? 0 : log(\$__value));
      ")
  ];
}

function CubicRootNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = (float)({$value});|
        \${$variable} = (\$__value < 0 ? -pow(abs(\$__value), 1 / 3) : pow(\$__value, 1 / 3));
      ")
  ];
}

function SquareRootNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = (float)({$value});|
        \${$variable} = (\$__value < 0 ? 0 : sqrt(\$__value));
      ")
  ];
}

function ACosNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = max(-1, min(1, (float)({$value})));|
        \${$variable} = acos(\$__value);
      ")
  ];
}

function ASinNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = max(-1, min(1, (float)({$value})));|
        \${$variable} = asin(\$__value);
      ")
  ];
}

function ATanNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = atan((float)({$value}));
      ")
  ];
}

function CosNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = cos((float)({$value}));
      ")
  ];
}

function SinNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = sin((float)({$value}));
      ")
  ];
}

function TanNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = tan((float)({$value}));
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="MATH FUNCTIONS">
function FibonacciNthTermNode(array $graph, array $node): array {
  $n        = ResolveInputValue($graph, $node, "n", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__n = max(0, (int)({$n}));|
        \$__a = 0;|
        \$__b = 1;|
        for (\$__i = 0; \$__i < \$__n; \$__i++) {|
          \$__temp = \$__a + \$__b;|
          \$__a = \$__b;|
          \$__b = \$__temp;|
        }|
        \${$variable} = \$__a;
      ")
  ];
}

function GreatestCommonDivisorNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "0");
  $b        = ResolveInputValue($graph, $node, "b", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__a = abs((int)({$a}));|
        \$__b = abs((int)({$b}));|
        while (\$__b != 0) {|
          \$__temp = \$__b;|
          \$__b = \$__a % \$__b;|
          \$__a = \$__temp;|
        }|
        \${$variable} = \$__a;
      ")
  ];
}

function HypotenuseNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "0");
  $b        = ResolveInputValue($graph, $node, "b", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = hypot((float)({$a}), (float)({$b}));
      ")
  ];
}

function PowerNode(array $graph, array $node): array {
  $base     = ResolveInputValue($graph, $node, "base", "0");
  $exponent = ResolveInputValue($graph, $node, "exponent", $node["properties"]["powerUnit"] ?? "2");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = pow((float)({$base}), (float)({$exponent}));
      ")
  ];
}

function NextPrimeNode(array $graph, array $node): array {
  $number   = ResolveInputValue($graph, $node, "number", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__candidate = max(2, (int)({$number}) + 1);|
        while (true) {|
          \$__prime = true;|
          for (\$__i = 2; \$__i <= sqrt(\$__candidate); \$__i++) {|
            if (\$__candidate % \$__i === 0) {|
              \$__prime = false;|
              break;|
            }|
          }|
          if (\$__prime) {|
            break;|
          }|
          \$__candidate++;|
        }|
        \${$variable} = \$__candidate;
      ")
  ];
}

function ProportionalScalingNode(array $graph, array $node): array {
  $value     = ResolveInputValue($graph, $node, "value", "0");
  $sourceMin = ResolveInputValue($graph, $node, "sourceMin", "0");
  $sourceMax = ResolveInputValue($graph, $node, "sourceMax", "100");
  $targetMin = ResolveInputValue($graph, $node, "targetMin", "0");
  $targetMax = ResolveInputValue($graph, $node, "targetMax", "100");

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__sourceRange = ((float)({$sourceMax}) - (float)({$sourceMin}));|
        if (\$__sourceRange == 0) {|
          \${$variable} = 0;|
        } else {|
          \${$variable} = (((float)({$value}) - (float)({$sourceMin})) / \$__sourceRange) * (((float)({$targetMax}) - (float)({$targetMin}))) + (float)({$targetMin});|
        }
      ")
  ];
}

function DegreesToRadiansNode(array $graph, array $node): array {
  $degrees  = ResolveInputValue($graph, $node, "degrees", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = deg2rad((float)({$degrees}));
      ")
  ];
}

function RadiansToDegreesNode(array $graph, array $node): array {
  $radians  = ResolveInputValue($graph, $node, "radians", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = rad2deg((float)({$radians}));
      ")
  ];
}

function AreaOfCircleNode(array $graph, array $node): array {
  $radius   = ResolveInputValue($graph, $node, "radius", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = M_PI * pow((float)({$radius}), 2);
      ")
  ];
}

function AreaOfRectangleNode(array $graph, array $node): array {
  $width    = ResolveInputValue($graph, $node, "width", "0");
  $height   = ResolveInputValue($graph, $node, "height", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ((float)({$width}) * (float)({$height}));
      ")
  ];
}

function AreaOfTriangleNode(array $graph, array $node): array {
  $base     = ResolveInputValue($graph, $node, "base", "0");
  $height   = ResolveInputValue($graph, $node, "height", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (((float)({$base}) * (float)({$height})) / 2);
      ")
  ];
}

function Distance2DNode(array $graph, array $node): array {

  $x1       = ResolveInputValue($graph, $node, "x1", "0");
  $y1       = ResolveInputValue($graph, $node, "y1", "0");
  $x2       = ResolveInputValue($graph, $node, "x2", "0");
  $y2       = ResolveInputValue($graph, $node, "y2", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = sqrt(
          pow((float)({$x2}) - (float)({$x1}), 2) +
          pow((float)({$y2}) - (float)({$y1}), 2)
        );
      ")
  ];
}

function Distance3DNode(array $graph, array $node): array {

  $x1       = ResolveInputValue($graph, $node, "x1", "0");
  $y1       = ResolveInputValue($graph, $node, "y1", "0");
  $z1       = ResolveInputValue($graph, $node, "z1", "0");
  $x2       = ResolveInputValue($graph, $node, "x2", "0");
  $y2       = ResolveInputValue($graph, $node, "y2", "0");
  $z2       = ResolveInputValue($graph, $node, "z2", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = sqrt(
          pow((float)({$x2}) - (float)({$x1}), 2) +
          pow((float)({$y2}) - (float)({$y1}), 2) +
          pow((float)({$z2}) - (float)({$z1}), 2)
        );
      ")
  ];
}

function BinaryToDecimalNode(array $graph, array $node): array {
  $binary   = ResolveInputValue($graph, $node, "binary", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = bindec(trim((string)({$binary})));
      ")
  ];
}

function BinaryToHexNode(array $graph, array $node): array {
  $binary   = ResolveInputValue($graph, $node, "binary", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = strtoupper(dechex(bindec(trim((string)({$binary})))));
      ")
  ];
}

function DecimalToBinaryNode(array $graph, array $node): array {
  $decimal  = ResolveInputValue($graph, $node, "decimal", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = decbin((int)({$decimal}));
      ")
  ];
}

function DecimalToHexNode(array $graph, array $node): array {
  $decimal  = ResolveInputValue($graph, $node, "decimal", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = strtoupper(dechex((int)({$decimal})));
      ")
  ];
}

function DecimalToOctalNode(array $graph, array $node): array {
  $decimal  = ResolveInputValue($graph, $node, "decimal", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = decoct((int)({$decimal}));
      ")
  ];
}

function HexToBinaryNode(array $graph, array $node): array {
  $hex      = ResolveInputValue($graph, $node, "hex", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = decbin(hexdec(trim((string)({$hex}))));
      ")
  ];
}

function HexToDecimalNode(array $graph, array $node): array {
  $hex      = ResolveInputValue($graph, $node, "hex", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = hexdec(trim((string)({$hex})));
      ")
  ];
}

function OctalToDecimalNode(array $graph, array $node): array {
  $octal    = ResolveInputValue($graph, $node, "octal", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = octdec(trim((string)({$octal})));
      ")
  ];
}

function NormalizeDecimalSeparatorNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (float)str_replace(',', '.', trim((string)({$value})));
      ")
  ];
}

function PadBinaryNode(array $graph, array $node): array {
  $binary   = ResolveInputValue($graph, $node, "binary", "''");
  $length   = $node["properties"]["binaryLength"] ?? "8";
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = str_pad(trim((string)({$binary})), (int)({$length}), '0', STR_PAD_LEFT);
      ")
  ];
}

function PadHexadecimalNode(array $graph, array $node): array {
  $hexadecimal = ResolveInputValue($graph, $node, "hex", "''");
  $length      = $node["properties"]["hexLength"] ?? "8";
  $variable    = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = strtoupper(str_pad(trim((string)({$hexadecimal})), (int)({$length}), '0', STR_PAD_LEFT));
      ")
  ];
}

function RandomFloatNode(array $graph, array $node): array {
  $start    = ResolveInputValue($graph, $node, "start", "0");
  $end      = ResolveInputValue($graph, $node, "end", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__start = (float)({$start});|
        \$__end = (float)({$end});|
        \${$variable} = \$__start + ((mt_rand() / mt_getrandmax()) * (\$__end - \$__start));
      ")
  ];
}

function SeedRandomNode(array $graph, array $node): array {
  $seed     = ResolveInputValue($graph, $node, "seed", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        mt_srand((int)({$seed}));|
        \${$variable} = mt_rand() / mt_getrandmax();
      ")
  ];
}

function RandomFromListNode(array $graph, array $node): array {
  $list     = ResolveInputValue($graph, $node, "list", "[]");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "object"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = null;|
        if (!empty({$list})) {|
          \${$variable} = {$list}[array_rand({$list})];|
        }
      ")
  ];
}

function RandomIntegerNode(array $graph, array $node): array {
  $start    = ResolveInputValue($graph, $node, "start", "0");
  $end      = ResolveInputValue($graph, $node, "end", "100");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__start = (int)({$start});|
        \$__end = (int)({$end});|
        if (\$__start > \$__end) {|
          [\$__start, \$__end] = [\$__end, \$__start];|
        }|
        \${$variable} = random_int(\$__start, \$__end);
      ")
  ];
}

function ClampNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $min      = ResolveInputValue($graph, $node, "min", "0");
  $max      = ResolveInputValue($graph, $node, "max", "100");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = min(
          (float)({$max}),
          max((float)({$min}), (float)({$value}))
        );
      ")
  ];
}

function IsBetweenNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $min      = ResolveInputValue($graph, $node, "min", $node["properties"]["min"] ?? "0");
  $max      = ResolveInputValue($graph, $node, "max", $node["properties"]["max"] ?? "100");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (
          (float)({$value}) >= (float)({$min}) &&
          (float)({$value}) <= (float)({$max})
        );
      ")
  ];
}

function MathModNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $divisor  = ResolveInputValue($graph, $node, "divisor", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__divisor = (int)({$divisor});|
        \${$variable} = (\$__divisor == 0 ? 0 : ((int)({$value}) % \$__divisor));
      ")
  ];
}

function ModuloRangeNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $min      = ResolveInputValue($graph, $node, "min", "0");
  $max      = ResolveInputValue($graph, $node, "max", "100");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__min = (int)({$min});|
        \$__max = (int)({$max});|
        \$__range = \$__max - \$__min + 1;|
        if (\$__range <= 0) {|
          \${$variable} = (int)({$value});|
        } else {|
          \${$variable} = (((int)({$value}) - \$__min) % \$__range + \$__range) % \$__range + \$__min;|
        }
      ")
  ];
}

function RemapNode(array $graph, array $node): array {
  $value     = ResolveInputValue($graph, $node, "value", "0");
  $sourceMin = ResolveInputValue($graph, $node, "sourceMin", "0");
  $sourceMax = ResolveInputValue($graph, $node, "sourceMax", "100");
  $targetMin = ResolveInputValue($graph, $node, "targetMin", "0");
  $targetMax = ResolveInputValue($graph, $node, "targetMax", "100");
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__sourceRange = ((float)({$sourceMax}) - (float)({$sourceMin}));|
        if (\$__sourceRange == 0) {|
          \${$variable} = 0;|
        } else {|
          \${$variable} = (((float)({$value}) - (float)({$sourceMin})) / \$__sourceRange) * (((float)({$targetMax}) - (float)({$targetMin}))) + (float)({$targetMin});|
        }
      ")
  ];
}

function WrapNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $min      = ResolveInputValue($graph, $node, "min", "0");
  $max      = ResolveInputValue($graph, $node, "max", "100");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__min = (float)({$min});|
        \$__max = (float)({$max});|
        \$__range = \$__max - \$__min;|
        if (\$__range == 0) {|
          \${$variable} = \$__min;|
        } else {|
          \${$variable} = fmod(fmod((float)({$value}) - \$__min, \$__range) + \$__range, \$__range) + \$__min;|
        }
      ")
  ];
}

function CalculatePercentageNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $total    = ResolveInputValue($graph, $node, "total", "100");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__total = (float)({$total});|
        \${$variable} = (\$__total == 0 ? 0 : (((float)({$value}) / \$__total) * 100));
      ")
  ];
}

function CalculateRatioNode(array $graph, array $node): array {
  $value    = ResolveInputValue($graph, $node, "value", "0");
  $total    = ResolveInputValue($graph, $node, "total", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__total = (float)({$total});|
        \${$variable} = (\$__total == 0 ? 0 : ((float)({$value}) / \$__total));
      ")
  ];
}

function RuleOfThreeNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "0");
  $b        = ResolveInputValue($graph, $node, "b", "0");
  $c        = ResolveInputValue($graph, $node, "c", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__a = (float)({$a});|
        \${$variable} = (\$__a == 0 ? 0 : (((float)({$b}) * (float)({$c})) / \$__a));
      ")
  ];
}

function InverseRuleOfThreeNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "0");
  $b        = ResolveInputValue($graph, $node, "b", "0");
  $c        = ResolveInputValue($graph, $node, "c", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__c = (float)({$c});|
        \${$variable} = (\$__c == 0 ? 0 : (((float)({$a}) * (float)({$b})) / \$__c));
      ")
  ];
}

function PercentageOfAIsBNode(array $graph, array $node): array {
  $a        = ResolveInputValue($graph, $node, "a", "0");
  $b        = ResolveInputValue($graph, $node, "b", "1");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__b = (float)({$b});|
        \${$variable} = (\$__b == 0 ? 0 : (((float)({$a}) / \$__b) * 100));
      ")
  ];
}

function PercentageOfValueNode(array $graph, array $node): array {
  $value      = ResolveInputValue($graph, $node, "value", "0");
  $percentage = ResolveInputValue($graph, $node, "percentage", "0");
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ((float)({$value}) * (float)({$percentage}) / 100);
      ")
  ];
}

function VolumeConeNode(array $graph, array $node): array {
  $radius   = ResolveInputValue($graph, $node, "radius", "0");
  $height   = ResolveInputValue($graph, $node, "height", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (M_PI * pow((float)({$radius}), 2) * (float)({$height})) / 3;
      ")
  ];
}

function VolumeCubeNode(array $graph, array $node): array {
  $side     = ResolveInputValue($graph, $node, "side", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = pow((float)({$side}), 3);
      ")
  ];
}

function VolumeCylinderNode(array $graph, array $node): array {
  $radius   = ResolveInputValue($graph, $node, "radius", "0");
  $height   = ResolveInputValue($graph, $node, "height", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = M_PI * pow((float)({$radius}), 2) * (float)({$height});
      ")
  ];
}

function VolumeRectangularPrismNode(array $graph, array $node): array {
  $width    = ResolveInputValue($graph, $node, "width", "0");
  $height   = ResolveInputValue($graph, $node, "height", "0");
  $depth    = ResolveInputValue($graph, $node, "depth", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (float)({$width}) * (float)({$height}) * (float)({$depth});
      ")
  ];
}

function VolumeSphereNode(array $graph, array $node): array {
  $radius   = ResolveInputValue($graph, $node, "radius", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (4 / 3) * M_PI * pow((float)({$radius}), 3);
      ")
  ];
}

function VolumeSquarePyramidNode(array $graph, array $node): array {
  $baseSide = ResolveInputValue($graph, $node, "baseSide", "0");
  $height   = ResolveInputValue($graph, $node, "height", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (pow((float)({$baseSide}), 2) * (float)({$height})) / 3;
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="SCRIPT">
function ConvertToDateNode(array $graph, array $node): array {
  $value     = ResolveInputValue($graph, $node, "value", "null");
  $format    = $node["properties"]["format"] ?? "yyyy-MM-dd HH:mm:ss";
  $strict    = ($node["properties"]["strict"] ?? "No") === "Yes";
  $phpFormat = str_replace(["yyyy", "MM", "dd", "HH", "mm", "ss"], ["Y", "m", "d", "H", "i", "s"], $format);

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "date"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = null;|
        if ({$value} !== null && {$value} !== '') {|
          \$__dt = DateTime::createFromFormat('{$phpFormat}', (string)({$value}));|
          if (\$__dt !== false) {|
            \${$variable} = \$__dt;|
          }" . ($strict ? "" : " else { \${$variable} = new DateTime((string)({$value})); }") . "|
        }
      ")
  ];
}

function ConvertToDecimalNode(array $graph, array $node): array {
  $value        = ResolveInputValue($graph, $node, "value", "null");
  $defaultValue = $node["properties"]["defaultValue"] ?? "0";
  $useLocale    = ($node["properties"]["useLocale"] ?? "Yes") === "Yes";
  $variable     = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \$__value = (string)({$value});|
        " . ($useLocale ? "\$__value = str_replace(',', '.', \$__value);" : "") . "|
        \${$variable} = is_numeric(\$__value) ? (float)\$__value : (float)({$defaultValue});
      ")
  ];
}

function ConvertToIntegerNode(array $graph, array $node): array {
  $value        = ResolveInputValue($graph, $node, "value", "null");
  $defaultValue = $node["properties"]["defaultValue"] ?? "0";
  $variable     = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = is_numeric({$value}) ? (int)({$value}) : (int)({$defaultValue});
      ")
  ];
}

function ConvertToStringNode(array $graph, array $node): array {
  $value        = ResolveInputValue($graph, $node, "value", "null");
  $defaultValue = addslashes($node["properties"]["defaultValue"] ?? "");
  $variable     = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = ({$value} === null ? '{$defaultValue}' : (string)({$value}));
      ")
  ];
}

function PhpScriptNode(array $graph, array $node): array {
  $var1     = ResolveInputValue($graph, $node, "var1", "null");
  $var2     = ResolveInputValue($graph, $node, "var2", "null");
  $var3     = ResolveInputValue($graph, $node, "var3", "null");
  $script   = $node["properties"]["script"] ?? "";
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "any"
          ]
      ],
      "lines"   => Lines("
        \$var1 = {$var1};|
        \$var2 = {$var2};|
        \$var3 = {$var3};|
        \${$variable} = null;|
        {$script}
      ")
  ];
}

function TerminateProgramNode(array $node): array {
  $exitCode = intval($node["properties"]["exitCode"] ?? 0);

  return [
      "outputs" => [],
      "lines"   => Lines("
        exit({$exitCode});
      ")
  ];
}

function FlowJunctionNode(array $graph, array $node): array {
  $graph = [];
  $node  = [];

  return [
      "outputs" => [],
      "lines"   => []
  ];
}

function IfNode(array $graph, array $node): array {

  $condition = ResolveInputExpression($graph, $node, "condition");

  if ($condition === null) {
    $condition = trim($node["properties"]["condition"] ?? "false");
  }

  $outputs = GetIfOutputs($graph, $node["id"]);

  $convergenceNode = FindConvergenceNode($graph, $outputs["true"], $outputs["false"]);

  $trueBranch  = CompileBranch($graph, $outputs["true"], [$convergenceNode]);
  $falseBranch = CompileBranch($graph, $outputs["false"], [$convergenceNode]);

  $lines = [];

  $lines[] = "if ({$condition}) {";

  foreach ($trueBranch["lines"] as $line) {
    $lines[] = "    " . $line;
  }

  $lines[] = "}";
  $lines[] = "else {";

  foreach ($falseBranch["lines"] as $line) {
    $lines[] = "    " . $line;
  }

  $lines[] = "}";

  return [
      "outputs" => [],
      "lines"   => $lines
  ];
}

function SwitchNode(array $graph, array $node): array {

  $value = ResolveInputVariable($graph, $node, "value");

  if ($value === null) {
    $value = "''";
  }

  $cases  = (int) ($node["properties"]["cases"] ?? 2);
  $values = $node["properties"]["values"] ?? [];

  $outputs = [];

  foreach ($graph["links"] as $link) {

    if ($link["sourceNode"] === $node["id"] . "_case") {
      $outputs[(int) $link["sourcePort"]] = $link["targetNode"];
      continue;
    }

    if ($link["sourceNode"] === $node["id"] && $link["sourcePort"] === "default") {
      $outputs["default"] = $link["targetNode"];
    }
  }

  $targets = [];

  foreach ($outputs as $key => $target) {

    if ($key !== "default") {
      $targets[] = $target;
    }
  }

  if (isset($outputs["default"])) {
    $targets[] = $outputs["default"];
  }

  $convergenceNode = null;

  if (count($targets) > 1) {
    $convergenceNode = FindMultiConvergenceNode($graph, $targets);
  }

  $stopNodes = [];

  if ($convergenceNode !== null) {
    $stopNodes[] = $convergenceNode;
  }

  $lines = [];

  $lines[] = "switch ({$value}) {";

  for ($i = 0; $i < $cases; $i++) {

    $caseValue = trim($values[$i] ?? "");

    $branch = [
        "lines" => []
    ];

    if (isset($outputs[$i])) {
      $branch = CompileBranch($graph, $outputs[$i], $stopNodes);
    }

    $lines[] = "    case " . var_export($caseValue, true) . ":";

    foreach ($branch["lines"] as $line) {
      $lines[] = "        " . $line;
    }

    $lines[] = "        break;";
    $lines[] = "";
  }

  $lines[] = "    default:";

  if (isset($outputs["default"])) {

    $branch = CompileBranch(
            $graph,
            $outputs["default"],
            $stopNodes
    );

    foreach ($branch["lines"] as $line) {
      $lines[] = "        " . $line;
    }
  }

  $lines[] = "        break;";
  $lines[] = "}";

  return [
      "outputs" => [],
      "lines"   => $lines
  ];
}

function RepeatUntilNode(array $graph, array $node): array {

  $condition = ResolveInputExpression($graph, $node, "condition");

  if ($condition === null) {
    $condition = trim($node["properties"]["condition"] ?? "false");
  }

  $ports = GetRepeatUntilPorts($graph, $node["id"]);

  $loopBody = [
      "lines" => []
  ];

  if (!empty($ports["start"])) {
    $loopBody = CompileBranch($graph, $ports["start"], [$ports["end"]]);
  }

  return [
      "outputs" => [],
      "lines"   => array_merge(
              ["do {"],
              IndentLines($loopBody["lines"]),
              ["} while (!({$condition}));"]
      )
  ];
}

function WhileDoNode(array $graph, array $node): array {

  $condition = ResolveInputExpression($graph, $node, "condition");

  if ($condition === null) {
    $condition = trim($node["properties"]["condition"] ?? "false");
  }

  $ports = GetRepeatUntilPorts($graph, $node["id"]);

  $loopBody = [
      "lines" => []
  ];

  if (!empty($ports["start"])) {
    $loopBody = CompileBranch($graph, $ports["start"], [$ports["end"]]);
  }

  return [
      "outputs" => [],
      "lines"   => array_merge(
              ["do {"],
              IndentLines($loopBody["lines"]),
              ["} while ({$condition});"]
      )
  ];
}

function EndLoopNode(array $graph, array $node): array {
  $graph = [];
  $node  = [];

  return [
      "outputs" => [],
      "lines"   => []
  ];
}

function ForToDoNode(array $graph, array $node): array {

  $from = trim($node["properties"]["from"] ?? "0");
  $to   = trim($node["properties"]["to"] ?? "0");
  $step = trim($node["properties"]["step"] ?? "1");

  $ports = GetRepeatUntilPorts($graph, $node["id"]);

  $loopBody = [
      "lines" => []
  ];

  if (!empty($ports["start"])) {
    $loopBody = CompileBranch($graph, $ports["start"], [$ports["end"]]);
  }

  $loopVar = '$__for_' . str_replace('-', '_', $node["id"]);

  if (!is_numeric($step)) {
    $step = 1;
  }

  $step = (float) $step;

  $loopScript = [];
  if ($step > 0) {
    $loopScript = [
        "for ({$loopVar} = {$from}; {$loopVar} <= {$to}; {$loopVar} += {$step}) {",
        ...IndentLines($loopBody["lines"]),
        "  }"
    ];
  }
  else if ($step < 0) {
    $loopScript = [
        "for ({$loopVar} = {$from}; {$loopVar} >= {$to}; {$loopVar} += {$step}) {",
        ...IndentLines($loopBody["lines"]),
        "  }"
    ];
  }
  else {
    $loopScript = [
        "echo('Step value can\\'t be ZERO');",
        "exit;"
    ];
  }

  return [
      "outputs" => [],
      "lines"   => $loopScript
  ];
}

function TryCatchFinallyNode(array $graph, array $node): array {

  $ports = GetTryCatchFinallyPorts($graph, $node["id"]);

  $tryBody = [
      "lines" => []
  ];

  $catchBody = [
      "lines" => []
  ];

  $finallyBody = [
      "lines" => []
  ];

  if (!empty($ports["try_start"])) {
    $tryBody = CompileBranch($graph, $ports["try_start"], [$ports["try_end"]]);
  }

  if (!empty($ports["catch_start"])) {
    $catchBody = CompileBranch($graph, $ports["catch_start"], [$ports["catch_end"]]);
  }

  if (!empty($ports["finally_start"])) {
    $finallyBody = CompileBranch($graph, $ports["finally_start"], [$ports["finally_end"]]);
  }

  return [
      "outputs" => [],
      "lines"   => array_merge(
              ["try {"],
              IndentLines($tryBody["lines"]),
              ["} catch (Throwable \$ex) {"],
              IndentLines($catchBody["lines"]),
              ["} finally {"],
              IndentLines($finallyBody["lines"]),
              ["}"]
      )
  ];
}

function BreakNode(array $graph, array $node): array {
  $graph = [];
  $node  = [];

  return [
      "outputs" => [],
      "lines"   => [
          "break;"
      ]
  ];
}

function ContinueNode(array $graph, array $node): array {
  $graph = [];
  $node  = [];

  return [
      "outputs" => [],
      "lines"   => [
          "continue;"
      ]
  ];
}

function ThrowExceptionNode(array $graph, array $node): array {

  $message = ResolveInputExpression($graph, $node, "message");

  if ($message === null) {
    $message = var_export($node["properties"]["message"] ?? "Exception raised by flow", true);
  }

  return [
      "outputs" => [],
      "lines"   => [
          "throw new Exception({$message});"
      ]
  ];
}

function GetExceptionMessageNode(array $graph, array $node): array {
  $graph = [];

  $variable = GenerateNodeVariable($node, "message");

  return [
      "outputs" => [
          "message" => [
              "variable"   => $variable,
              "expression" => "\$ex->getMessage()",
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="STRINGS">
function CapitalizeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = mb_convert_case((string)({$text}), MB_CASE_TITLE, 'UTF-8');
      ")
  ];
}

function CheckSimilarityNode(array $graph, array $node): array {
  $text1    = ResolveInputValue($graph, $node, "text1", "''");
  $text2    = ResolveInputValue($graph, $node, "text2", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        similar_text((string)({$text1}), (string)({$text2}), \$__similarity);|
        \${$variable} = (float)\$__similarity;
      ")
  ];
}

function CleanCharNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $chars    = ResolveInputValue($graph, $node, "chars", "'" . addslashes($node["properties"]["chars"] ?? "") . "'");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (string)({$text});|
        foreach (explode('|', (string)({$chars})) as \$__char) {|
          if (\$__char === '') { continue; }|
          \${$variable} = str_replace(\$__char, '', \${$variable});|
        }
      ")
  ];
}

function CleanHtmlTagsNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = strip_tags((string)({$text}));
      ")
  ];
}

function CompressTextNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = base64_encode(gzcompress((string)({$text}), 9));
      ")
  ];
}

function ConvertFromBase64Node(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = base64_decode((string)({$text}), true) ?: '';
      ")
  ];
}

function ConvertFromUnicodeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = json_decode('\"' . (string)({$text}) . '\"') ?? '';
      ")
  ];
}

function ConvertToBase64Node(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = base64_encode((string)({$text}));
      ")
  ];
}

function ConvertToUnicodeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = trim(json_encode((string)({$text}), JSON_UNESCAPED_SLASHES), '\"');
      ")
  ];
}

function CountOccurrencesNode(array $graph, array $node): array {
  $text       = ResolveInputValue($graph, $node, "text", "''");
  $search     = ResolveInputValue($graph, $node, "search", "''");
  $ignoreCase = ($node["properties"]["ignoreCase"] ?? "Yes") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (" .
              ($ignoreCase ? "substr_count(mb_strtolower((string)({$text})), mb_strtolower((string)({$search})))" : "substr_count((string)({$text}), (string)({$search}))") .
              ");
      ")
  ];
}

function CountWordsNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        preg_match_all('/\\S+/u', (string)({$text}), \$__matches);|
        \${$variable} = count(\$__matches[0]);
      ")
  ];
}

function DecompressTextNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \$__data = base64_decode((string)({$text}), true);|
        \${$variable} = (\$__data === false ? '' : (gzuncompress(\$__data) ?: ''));
      ")
  ];
}

function DecryptTextNode(array $graph, array $node): array {
  $text      = ResolveInputValue($graph, $node, "text", "''");
  $key       = ResolveInputValue($graph, $node, "key", "''");
  $algorithm = strtoupper($node["properties"]["algorithm"] ?? "AES");
  $cipher    = match ($algorithm) {
    "DES"       => "DES-ECB",
    "TRIPLEDES" => "DES-EDE3",
    default     => "AES-256-ECB"
  };
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = openssl_decrypt(
          base64_decode((string)({$text})),
          '{$cipher}',
          (string)({$key}),
          OPENSSL_RAW_DATA
        ) ?: '';
      ")
  ];
}

function EncryptTextNode(array $graph, array $node): array {
  $text      = ResolveInputValue($graph, $node, "text", "''");
  $key       = ResolveInputValue($graph, $node, "key", "''");
  $algorithm = strtoupper($node["properties"]["algorithm"] ?? "AES");
  $cipher    = match ($algorithm) {
    "DES"       => "DES-ECB",
    "TRIPLEDES" => "DES-EDE3",
    default     => "AES-256-ECB"
  };
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = base64_encode(
          openssl_encrypt(
            (string)({$text}),
            '{$cipher}',
            (string)({$key}),
            OPENSSL_RAW_DATA
          )
        );
      ")
  ];
}

function EnsureUtf8TextNode(array $graph, array $node): array {
  $text       = ResolveInputValue($graph, $node, "text", "''");
  $fixInvalid = ($node["properties"]["fixInvalid"] ?? "Yes") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (string)({$text});|
        if (!mb_check_encoding(\${$variable}, 'UTF-8')) {|
          " . ($fixInvalid ? "\${$variable} = mb_convert_encoding(\${$variable}, 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252');" : "\${$variable} = '';") . "|
        }
      ")
  ];
}

function ExplodeStringNode(array $graph, array $node): array {
  $text      = ResolveInputValue($graph, $node, "text", "''");
  $separator = ResolveInputValue($graph, $node, "separator", "'" . addslashes($node["properties"]["separator"] ?? ",") . "'");
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = [];|
        foreach (explode((string)({$separator}), (string)({$text})) as \$__item) {|
          \${$variable}[] = [\$__item];|
        }
      ")
  ];
}

function ExtractLettersNode(array $graph, array $node): array {
  $text       = ResolveInputValue($graph, $node, "text", "''");
  $uniqueOnly = ($node["properties"]["uniqueOnly"] ?? "No") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_replace('/[^\\p{L}]/u', '', (string)({$text}));|
        " . ($uniqueOnly ? "
        \${$variable} = implode('', array_unique(mb_str_split(\${$variable})));
        " : "") . "
      ")
  ];
}

function ExtractNumbersNode(array $graph, array $node): array {
  $text       = ResolveInputValue($graph, $node, "text", "''");
  $uniqueOnly = ($node["properties"]["uniqueOnly"] ?? "No") === "Yes";
  $variable   = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_replace('/[^0-9]/', '', (string)({$text}));|
        " . ($uniqueOnly ? "
        \${$variable} = implode('', array_unique(str_split(\${$variable})));
        " : "") . "
      ")
  ];
}

function FirstLastStringNode(array $graph, array $node): array {
  $text      = ResolveInputValue($graph, $node, "text", "''");
  $separator = ResolveInputValue($graph, $node, "separator", "'" . addslashes($node["properties"]["separator"] ?? " ") . "'");
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \$__parts = array_values(array_filter(
          explode((string)({$separator}), (string)({$text})),
          fn(\$x) => trim(\$x) !== ''
        ));|
        if (count(\$__parts) === 0) {|
          \${$variable} = '';|
        } elseif (count(\$__parts) === 1) {|
          \${$variable} = \$__parts[0];|
        } else {|
          \${$variable} = \$__parts[0] . ' ' . \$__parts[count(\$__parts)-1];|
        }
      ")
  ];
}

function GetDateTimeNode(array $node): array {
  $type     = strtoupper($node["properties"]["type"] ?? "DATETIME");
  $variable = GenerateNodeVariable($node, "result");
  $format   = match ($type) {
    "DATE"  => "Y-m-d",
    "TIME"  => "H:i:s",
    default => "Y-m-d H:i:s"
  };

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "any"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = date('{$format}');
      ")
  ];
}

function GetMonthSizeNode(array $graph, array $node): array {
  $month    = ResolveInputValue($graph, $node, "month", (int) ($node["properties"]["month"] ?? 1));
  $year     = ResolveInputValue($graph, $node, "year", (int) ($node["properties"]["year"] ?? date("Y")));
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = cal_days_in_month(CAL_GREGORIAN, (int)({$month}), (int)({$year}));
      ")
  ];
}

function ImplodeStringNode(array $graph, array $node): array {
  $list      = ResolveInputValue($graph, $node, "list", "[]");
  $separator = ResolveInputValue($graph, $node, "separator", "'" . addslashes($node["properties"]["separator"] ?? ",") . "'");
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \$__items = [];|
        foreach ((array)({$list}) as \$__item) {|
          \$__items[] = is_array(\$__item) ? reset(\$__item) : \$__item;|
        }|
        \${$variable} = implode((string)({$separator}), \$__items);
      ")
  ];
}

function IsPalindromeNode(array $graph, array $node): array {
  $text         = ResolveInputValue($graph, $node, "text", "''");
  $ignoreCase   = ($node["properties"]["ignoreCase"] ?? "Yes") === "Yes";
  $ignoreSpaces = ($node["properties"]["ignoreSpaces"] ?? "Yes") === "Yes";
  $variable     = GenerateNodeVariable($node, "result");
  $lines        = [];
  $lines[]      = "\$__text = (string)({$text});";

  if ($ignoreSpaces) {
    $lines[] = "\$__text = preg_replace('/\\s+/u', '', \$__text);";
  }

  if ($ignoreCase) {
    $lines[] = "\$__text = mb_strtolower(\$__text);";
  }

  $lines[] = "\${$variable} = \$__text === implode('', array_reverse(mb_str_split(\$__text)));";

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "boolean"
          ]
      ],
      "lines"   => $lines
  ];
}

function JoinTextNode(array $graph, array $node): array {
  $text1     = ResolveInputValue($graph, $node, "text1", "''");
  $text2     = ResolveInputValue($graph, $node, "text2", "''");
  $separator = ResolveInputValue($graph, $node, "separator", $node["properties"]["separator"] ?? "");
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (string)({$text1}) . (string)({$separator}) . (string)({$text2});
      ")
  ];
}

function MaximizeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = mb_strtoupper((string)({$text}));
      ")
  ];
}

function MinimizeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = mb_strtolower((string)({$text}));
      ")
  ];
}

function MinutesToSecondsNode(array $graph, array $node): array {
  $minutes  = ResolveInputValue($graph, $node, "minutes", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (int)round((float)({$minutes}) * 60);
      ")
  ];
}

function MonthNameToNumberNode(array $graph, array $node): array {
  $monthName = ResolveInputValue($graph, $node, "monthName", "''");
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \$__months = [|
          'january'=>1,'february'=>2,'march'=>3,'april'=>4,'may'=>5,'june'=>6,|
          'july'=>7,'august'=>8,'september'=>9,'october'=>10,'november'=>11,'december'=>12,|
          'janeiro'=>1,'fevereiro'=>2,'março'=>3,'marco'=>3,'abril'=>4,'maio'=>5,'junho'=>6,|
          'julho'=>7,'agosto'=>8,'setembro'=>9,'outubro'=>10,'novembro'=>11,'dezembro'=>12|
        ];|
        \${$variable} = \$__months[mb_strtolower(trim((string)({$monthName})))] ?? 0;
      ")
  ];
}

function NormalizeSpacesNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $trim     = ($node["properties"]["trim"] ?? "Yes") === "Yes";
  $variable = GenerateNodeVariable($node, "result");
  $lines    = [];
  $lines[]  = "\${$variable} = preg_replace('/\\s+/u', ' ', (string)({$text}));";

  if ($trim) {
    $lines[] = "\${$variable} = trim(\${$variable});";
  }

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => $lines
  ];
}

function RegexExtractNode(array $graph, array $node): array {
  $text           = ResolveInputValue($graph, $node, "text", "''");
  $pattern        = ResolveInputValue($graph, $node, "pattern", "'" . addslashes($node["properties"]["pattern"] ?? "") . "'");
  $firstMatchOnly = ($node["properties"]["firstMatchOnly"] ?? "Yes") === "Yes";
  $variable       = GenerateNodeVariable($node, "result");

  if ($firstMatchOnly) {

    return [
        "outputs" => [
            "result" => [
                "variable" => $variable,
                "type"     => "string"
            ]
        ],
        "lines"   => Lines("
            \$__matches = [];|
            preg_match((string)({$pattern}), (string)({$text}), \$__matches);|
            \${$variable} = \$__matches[1] ?? \$__matches[0] ?? '';
          ")
    ];
  }

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \$__matches = [];|
        preg_match_all((string)({$pattern}), (string)({$text}), \$__matches);|
        \${$variable} = implode('|', \$__matches[0] ?? []);
      ")
  ];
}

function RemoveAccentsNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = iconv('UTF-8', 'ASCII//TRANSLIT', (string)({$text}));|
        if (\${$variable} === false) \${$variable} = (string)({$text});
      ")
  ];
}

function RepeatStringNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $count    = ResolveInputValue($graph, $node, "count", (int) ($node["properties"]["count"] ?? 2));
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = str_repeat((string)({$text}), max(0, (int)({$count})));
      ")
  ];
}

function ReplaceNode(array $graph, array $node): array {
  $text        = ResolveInputValue($graph, $node, "text", "''");
  $find        = ResolveInputValue($graph, $node, "find", "'" . addslashes($node["properties"]["find"] ?? "") . "'");
  $replaceWith = ResolveInputValue($graph, $node, "replaceWith", "'" . addslashes($node["properties"]["replaceWith"] ?? "") . "'");
  $variable    = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = str_replace((string)({$find}), (string)({$replaceWith}), (string)({$text}));
      ")
  ];
}

function ReverseStringNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = implode('', array_reverse(mb_str_split((string)({$text}))));
      ")
  ];
}

function SecondsToHoursNode(array $graph, array $node): array {
  $seconds  = ResolveInputValue($graph, $node, "seconds", "0");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "decimal"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = (float)({$seconds}) / 3600;
      ")
  ];
}

function SplitOnLineBreaksNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "list"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = preg_split('/\\r\\n|\\r|\\n/', (string)({$text})) ?: [];
      ")
  ];
}

function StringLengthNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "integer"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = mb_strlen((string)({$text}));
      ")
  ];
}

function ToMetaphoneNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = metaphone((string)({$text}));
      ")
  ];
}

function ToSlugNode(array $graph, array $node): array {
  $text      = ResolveInputValue($graph, $node, "text", "''");
  $lowercase = ($node["properties"]["lowercase"] ?? "Yes") === "Yes";
  $variable  = GenerateNodeVariable($node, "result");
  $lines     = [];
  $lines[]   = "\${$variable} = iconv('UTF-8', 'ASCII//TRANSLIT', (string)({$text}));";
  $lines[]   = "\${$variable} = preg_replace('/[^a-zA-Z0-9]+/', '-', \${$variable});";
  $lines[]   = "\${$variable} = trim(\${$variable}, '-');";

  if ($lowercase) {
    $lines[] = "\${$variable} = strtolower(\${$variable});";
  }

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => $lines
  ];
}

function UrlDecodeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = urldecode((string)({$text}));
      ")
  ];
}

function UrlEncodeNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = urlencode((string)({$text}));
      ")
  ];
}

function TrimNode(array $graph, array $node): array {
  $text     = ResolveInputValue($graph, $node, "text", "''");
  $mode     = $node["properties"]["mode"] ?? "Both";
  $variable = GenerateNodeVariable($node, "result");

  switch ($mode) {

    case "Left": {
        $line = "\${$variable} = ltrim((string)({$text}));";
        break;
      }

    case "Right": {
        $line = "\${$variable} = rtrim((string)({$text}));";
        break;
      }

    default: {
        $line = "\${$variable} = trim((string)({$text}));";
        break;
      }
  }

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => [$line]
  ];
}

function SpecialCharacterNode(array $node): array {

  $character = var_export($node["properties"]["character"] ?? "@", true);
  $variable  = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
      \${$variable} = {$character};
    ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="TOOLS">
function MySQLStrictModeNode(): array {
  return [
      "outputs" => [],
      "lines"   => [
          "mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);"
      ]
  ];
}

function EnablePHPErrorReportingNode(): array {
  return [
      "outputs" => [],
      "lines"   => [
          "error_reporting(E_ALL);",
          "ini_set('display_errors', '1');",
          "ini_set('display_startup_errors', '1');"
      ]
  ];
}

function SetExecutionTimeNode(array $graph, array $node): array {

  $seconds = ResolveInputValue($graph, $node, "seconds", $node["properties"]["seconds"] ?? 0);

  return [
      "outputs" => [],
      "lines"   => Lines("
        set_time_limit((int)({$seconds}));|
        ini_set('max_execution_time', (string)((int)({$seconds})));
      ")
  ];
}

function SetMemoryLimitNode(array $graph, array $node): array {

  $memory = ResolveInputValue($graph, $node, "memory", $node["properties"]["memory"] ?? "512M");

  return [
      "outputs" => [],
      "lines"   => Lines("
        ini_set('memory_limit', (string)({$memory}));
      ")
  ];
}

function VarDumpNode(array $graph, array $node): array {

  $value = ResolveInputValue($graph, $node, "value", "null");

  return [
      "outputs" => [],
      "lines"   => Lines("
        echo '<pre>';|
        var_dump({$value});|
        echo '</pre>';
      ")
  ];
}

function NoRenderNode(): array {
  return [
      "outputs" => [],
      "lines"   => []
  ];
}

function GetExecutionTimeNode(array $graph, array $node): array {

  $graph = [];

  $variable = GenerateNodeVariable($node, "seconds");

  return [
      "outputs" => [
          "seconds" => [
              "variable"   => $variable,
              "expression" => "(microtime(true) - \$__flow_start_time)",
              "type"       => "decimal"
          ]
      ],
      "lines"   => []
  ];
}

function GetMemoryUsageNode(array $graph, array $node): array {

  $graph = [];

  $variable = GenerateNodeVariable($node, "bytes");

  return [
      "outputs" => [
          "bytes" => [
              "variable"   => $variable,
              "expression" => "memory_get_usage(true)",
              "type"       => "integer"
          ]
      ],
      "lines"   => []
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="VARIABLES">
function VariableNode(array $graph, array $node): array {
  $name         = trim($node["properties"]["variableName"] ?? "myVariable");
  $defaultValue = $node["properties"]["variableValue"] ?? null;
  $type         = $node["properties"]["variableType"] ?? "Any";
  $inputValue   = ResolveInputValue($graph, $node, "value", null);

  if ($inputValue !== null && strtoupper((string) $inputValue) !== "NULL") {
    $value = $inputValue;
  }
  else {
    switch ($type) {
      case "Integer": {
          $value = (string) (int) $defaultValue;
          break;
        }

      case "Decimal": {
          $value = (string) (float) $defaultValue;
          break;
        }

      case "Boolean": {
          $value = strtolower($defaultValue) === "true" ? "true" : "false";
          break;
        }

      case "List": {
          $value = "[]";
          break;
        }

      default: {
          $value = "'" . addslashes($defaultValue) . "'";
          break;
        }
    }
  }

  $safeName = preg_replace('/[^a-zA-Z0-9_]/', '_', $name);

  return [
      "outputs" => [
          "result" => [
              "variable" => $safeName,
              "type"     => strtolower($type)
          ]
      ],
      "lines"   => Lines("
        \${$safeName} = {$value};
      ")
  ];
}

function VariableAccessNode(array $graph, array $node): array {
  $name       = trim($node["properties"]["variableName"] ?? "");
  $safeName   = preg_replace('/[^a-zA-Z0-9_]/', '_', $name);
  $inputValue = ResolveInputValue($graph, $node, "value", null);
  $variable   = GenerateNodeVariable($node, "result");

  if ($inputValue !== null && strtoupper((string) $inputValue) !== "NULL") {

    return [
        "outputs" => [
            "result" => [
                "variable" => $variable,
                "type"     => "any"
            ]
        ],
        "lines"   => Lines("
          \${$safeName} = {$inputValue};|
          \${$variable} = \${$safeName};
        ")
    ];
  }

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "any"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = \${$safeName};
      ")
  ];
}

// </editor-fold>
// <editor-fold defaultstate="collapsed" desc="CONDITION BUILDER">
function OpenParenthesisNode(array $graph, array $node): array {
  $expression = ResolveInputExpression($graph, $node, "condition") ?? "";

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable"   => $variable,
              "expression" => "(" . $expression,
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

function CloseParenthesisNode(array $graph, array $node): array {

  $variable   = GenerateNodeVariable($node, "result");
  $expression = ResolveInputExpression($graph, $node, "condition");

  return [
      "outputs" => [
          "result" => [
              "variable"   => $variable,
              "expression" => $expression . ")",
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

function OrNode(array $graph, array $node): array {
  $exprA = ResolveInputExpression($graph, $node, "a") ?? "";
  $exprB = ResolveInputExpression($graph, $node, "b") ?? "";

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable"   => $variable,
              "expression" => "(" . $exprA . ") || (" . $exprB . ")",
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

function CompareVariablesNode(array $graph, array $node): array {

  $graph = [];

  $left      = $node["properties"]["leftVariable"] ?? "";
  $right     = $node["properties"]["rightVariable"] ?? "";
  $condition = $node["properties"]["condition"] ?? "==";

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable"   => $variable,
              "expression" => "\${$left} {$condition} \${$right}",
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

function CompareVariableValueNode(array $graph, array $node): array {

  $graph = [];

  $left      = $node["properties"]["leftVariable"] ?? "";
  $right     = $node["properties"]["value"] ?? "";
  $condition = $node["properties"]["condition"] ?? "==";

  $variable = GenerateNodeVariable($node, "result");

  if (is_numeric($right)) {
    $valueExpression = $right;
  }
  else {
    $valueExpression = var_export($right, true);
  }

  return [
      "outputs" => [
          "result" => [
              "variable"   => $variable,
              "expression" => "\${$left} {$condition} {$valueExpression}",
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

function NotNode(array $graph, array $node): array {

  $expression = ResolveInputExpression($graph, $node, "condition") ?? "";

  return [
      "outputs" => [
          "result" => [
              "expression" => "!(" . $expression . ")",
              "type"       => "string"
          ]
      ],
      "lines"   => []
  ];
}

function ConditionToStringNode(array $graph, array $node): array {

  $expression = ResolveInputExpression($graph, $node, "condition") ?? "";

  $variable = GenerateNodeVariable($node, "result");

  return [
      "outputs" => [
          "result" => [
              "variable" => $variable,
              "type"     => "string"
          ]
      ],
      "lines"   => Lines("
        \${$variable} = " . var_export($expression, true) . ";
      ")
  ];
}

// </editor-fold>
