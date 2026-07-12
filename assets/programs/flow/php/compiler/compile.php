<?php

require_once __DIR__ . '/nodes.php';

header('Content-Type: application/json');

function SetCompiledNode(string $nodeID, array $node): void {
  global $CompiledNodes;
  $CompiledNodes[$nodeID] = $node;
}

function GetCompiledNode(string $nodeID): ?array {
  global $CompiledNodes;
  return $CompiledNodes[$nodeID] ?? null;
}

function IsCompiledNode(string $nodeID): bool {
  global $CompiledNodes;
  return isset($CompiledNodes[$nodeID]);
}

function GetExecutionLinks(array $graph, string $nodeId): array {

  $result = [];

  foreach ($graph["links"] as $link) {

    if ($link["sourceNode"] !== $nodeId) {
      continue;
    }

    if ($link["targetPort"] !== "exec") {
      continue;
    }

    $result[] = $link;
  }

  return $result;
}

try {

  $graph = json_decode(file_get_contents('php://input'), true);

  if (!$graph) {
    throw new Exception('Invalid graph.');
  }

  $code = CompileGraph($graph);

  $file = $_SERVER["DOCUMENT_ROOT"] . "/assets/programs/flow/php/compiler/flow_run.php";

  if (file_exists($file)) {
    unlink($file);
  }

  $oldUmask = umask(0);

  file_put_contents($file, "<?php\n\n" . $code);

  chmod($file, 0777);

  umask($oldUmask);

  echo json_encode([
      "success" => true,
      "url"     => "/assets/programs/flow/php/compiler/flow_run.php?t=" . time()
  ]);
}
catch (Throwable $ex) {

  echo json_encode([
      'success' => false,
      'message' => $ex->getMessage()
  ]);
}

function HasNode(array $graph, string $type): bool {

  foreach ($graph["nodes"] as $node) {
    if (($node["type"] ?? "") === $type) {
      return true;
    }
  }

  return false;
}

function CompileGraph(array $graph): string {

  global $CompiledNodes;

  $CompiledNodes = [];
  $lines         = [];

  if (!HasNode($graph, "NoRenderNode")) {

    $lines = array_merge($lines, [
        'echo <<<HTML',
        '<style>',
        'body{background:#1e1e1e;color:#fff;font-family:Segoe UI,Arial,sans-serif;}',
        'table{border-collapse:collapse;color:#fff;}',
        'td,th{border:1px solid #555;padding:6px;}',
        'input,select,textarea{background:#2b2b2b;color:#fff;border:1px solid #555;}',
        'pre,code{background:#2b2b2b;color:#fff;}',
        'a{color:#4da3ff;}',
        'hr{border-color:#555;}',
        '</style>',
        '<div style="max-width:900px;margin:20px auto;background:#fff;border:1px solid #e5e5e5;border-radius:10px;overflow:hidden;font-family:Segoe UI,Arial,sans-serif;">',
        '  <div style="text-align:center;">',
        '    <img src="/assets/programs/flow/js/flow_engine.png" alt="vCommerce Flow" style="max-width:100%;height:auto;">',
        '  </div>',
        '  <div style="background:#f8f9fa;padding:15px;text-align:center;border-top:1px solid #e5e5e5;">',
        '    <strong>vCommerce Flow Engine</strong><br>',
        '    <span style="color:#666;">Version 1.0</span><br>',
        '    <span style="font-size:12px;color:#999;">© 2026 Viktr Software</span>',
        '  </div>',
        '</div>',
        'HTML;'
    ]);
  }

  $lines = array_merge($lines, [
      'require_once "nodes.php";',
      ""
  ]);

  $beginNode = GetBeginNode($graph);

  if (!$beginNode) {
    throw new Exception("Program Begin node not found");
  }

  $result = CompileBranch($graph, $beginNode["id"]);
  $lines  = array_merge($lines, $result["lines"]);

  return implode(PHP_EOL, $lines);
}

function CompileBranch(array $graph, string $startNodeId, array $stopNodes = []): array {

  $lines = [];

  $nodeId = $startNodeId;

  while ($nodeId !== null) {

    if (in_array($nodeId, $stopNodes, true)) {
      break;
    }

    $node = GetNodeById($graph, $nodeId);

    if (!$node) {
      break;
    }

    if (IsCompiledNode($node["id"])) {
      $nodeId = GetNextExecutionNode($graph, $nodeId);
      continue;
    }

    if (!in_array($node["type"], ["ProgramBeginNode", "ProgramEndNode", "NotesNode"])) {

      $compiled = CompileNode($graph, $node);

      SetCompiledNode($node["id"], $compiled);

      if (!empty($compiled["lines"])) {

        $lines[] = '// <editor-fold defaultstate="collapsed" desc="' . $node["type"] . ' [' . $node["id"] . ']">';

        $lines = array_merge($lines, $compiled["lines"]);

        $lines[] = '// </editor-fold>';
        $lines[] = '';
      }
    }

    $nodeId = GetNextExecutionNode($graph, $nodeId);
  }

  return [
      "lines" => $lines
  ];
}

// <editor-fold defaultstate="collapsed" desc="SYSTEM">
function GetExecutionPath(array $graph, string $startNodeId): array {

  $path   = [];
  $nodeId = $startNodeId;

  while ($nodeId !== null) {

    if (in_array($nodeId, $path, true)) {
      break;
    }

    $path[] = $nodeId;
    $nodeId = GetNextExecutionNode($graph, $nodeId);
  }

  return $path;
}

function GetNodeById(array $graph, string $nodeId): ?array {

  foreach ($graph["nodes"] as $node) {
    if (($node["id"] ?? "") === $nodeId) {
      return $node;
    }
  }

  return null;
}

function GetBeginNode(array $graph): ?array {

  foreach ($graph["nodes"] as $node) {

    if (($node["type"] ?? "") === "ProgramBeginNode") {
      return $node;
    }
  }

  return null;
}

function GetNextExecutionNode(array $graph, string $nodeId): ?string {

  foreach ($graph["links"] as $link) {

    if (($link["sourceNode"] ?? "") !== $nodeId) {
      continue;
    }

    if (!str_starts_with($link["targetPort"] ?? "", "exec")) {
      continue;
    }

    return $link["targetNode"];
  }

  return null;
}

function GetExecutionInputs(array $graph, string $nodeId): array {

  $inputs = [];

  foreach ($graph["links"] as $link) {

    if (($link["targetNode"] ?? "") !== $nodeId) {
      continue;
    }

    $inputs[] = [
        "port" => $link["targetPort"],
        "node" => $link["sourceNode"]
    ];
  }

  return $inputs;
}

function GetExecutionOutputs(array $graph, string $nodeId): array {

  $outputs = [];

  foreach ($graph["links"] as $link) {

    if (($link["sourceNode"] ?? "") !== $nodeId) {
      continue;
    }

    if (!str_starts_with($link["targetPort"] ?? "", "exec")) {
      continue;
    }

    $outputs[] = [
        "sourcePort" => $link["sourcePort"],
        "targetNode" => $link["targetNode"]
    ];
  }

  return $outputs;
}

function GetIfOutputs(array $graph, string $nodeId): array {

  $outputs = [
      "true"  => null,
      "false" => null
  ];

  foreach ($graph["links"] as $link) {

    if (($link["sourceNode"] ?? "") !== $nodeId) {
      continue;
    }

    if (($link["sourcePort"] ?? "") === "true") {
      $outputs["true"] = $link["targetNode"];
    }

    if (($link["sourcePort"] ?? "") === "false") {
      $outputs["false"] = $link["targetNode"];
    }
  }

  return $outputs;
}

// </editor-fold>

function CompileNode(array $graph, array $node): array {

  $type = $node["type"] ?? '';

  return match ($type) {
    "ProgramBeginNode"              => ProgramBeginNode(),
    "ProgramEndNode"                => ProgramEndNode(),
    // CONSTANTS
    "MathConstantNode"              => MathConstantNode($node),
    "GuidConstantNode"              => GuidConstantNode($node),
    "NewListOfStringArrayNode"      => NewListOfStringArrayNode($node),
    "ConstantNode"                  => ConstantNode($graph, $node),
    // DATA
    "AddColumnNode"                 => AddColumnNode($graph, $node),
    "AddHeaderNode"                 => AddHeaderNode($graph, $node),
    "AddRowNode"                    => AddRowNode($graph, $node),
    "ApplyFormulaToColumnNode"      => ApplyFormulaToColumnNode($graph, $node),
    "AverageColumnNode"             => AverageColumnNode($graph, $node),
    "ColumnStatisticsNode"          => ColumnStatisticsNode($graph, $node),
    "Compare2ColumnsNode"           => Compare2ColumnsNode($graph, $node),
    "ContainsValueNode"             => ContainsValueNode($graph, $node),
    "CountRowsNode"                 => CountRowsNode($graph, $node),
    "EnsureUtf8ListNode"            => EnsureUtf8ListNode($graph, $node),
    "FilterRowsByColumnNode"        => FilterRowsByColumnNode($graph, $node),
    "FindDuplicatesOnColumnNode"    => FindDuplicatesOnColumnNode($graph, $node),
    "FindRowByValueNode"            => FindRowByValueNode($graph, $node),
    "GetDataOnIndexInRowNode"       => GetDataOnIndexInRow($graph, $node),
    "Merge2ColumnsNode"             => Merge2ColumnsNode($graph, $node),
    "MergeArraysNode"               => MergeArraysNode($graph, $node),
    "MinimumAndMaximumNode"         => MinimumAndMaximumNode($graph, $node),
    "NormalizeColumnNode"           => NormalizeColumnNode($graph, $node),
    "PriceCalculationNode"          => PriceCalculationNode($graph, $node),
    "RemoveColumnNode"              => RemoveColumnNode($graph, $node),
    "RemoveHeaderNode"              => RemoveHeaderNode($graph, $node),
    "RemoveRowsByValueNode"         => RemoveRowsByValueNode($graph, $node),
    "RoundUpColumnNode"             => RoundUpColumnNode($graph, $node),
    "ReplaceInColumnNode"           => ReplaceInColumnNode($graph, $node),
    "SampleListNode"                => SampleListNode($graph, $node),
    "SelectColumnsNode"             => SelectColumnsNode($graph, $node),
    "RemoveColumnsNode"             => RemoveColumnsNode($graph, $node),
    "SortRowsByColumnNode"          => SortRowsByColumnNode($graph, $node),
    "StandardDeviationNode"         => StandardDeviationNode($graph, $node),
    "SumColumnNode"                 => SumColumnNode($graph, $node),
    "SplitColumnByDelimiterNode"    => SplitColumnByDelimiterNode($graph, $node),
    "TransformColumnNode"           => TransformColumnNode($graph, $node),
    "TruncateColumnNode"            => TruncateColumnNode($graph, $node),
    "UniqueFromColumnNode"          => UniqueFromColumnNode($graph, $node),
    "ValueFrequencyNode"            => ValueFrequencyNode($graph, $node),
    "ConvertTextToListNode"         => ConvertTextToListNode($graph, $node),
    "ConvertListToTextNode"         => ConvertListToTextNode($graph, $node),
    "VATColumnNode"                 => VATColumnNode($graph, $node),
    "RemoveRowsByTextLengthNode"    => RemoveRowsByTextLengthNode($graph, $node),
    "ListDifferenceNode"            => ListDifferenceNode($graph, $node),
    // DATABASE
    "DatabaseConnectionNode"        => DatabaseConnectionNode($node),
    "CheckDatabaseConnectionNode"   => CheckDatabaseConnectionNode($graph, $node),
    "TableCountRowsNode"            => TableCountRowsNode($graph, $node),
    "ValidateConnectionNode"        => ValidateConnectionNode($graph, $node),
    "SetDatabaseTimeoutNode"        => SetDatabaseTimeoutNode($node),
    // FILE PICKER
    "FileOpenDialogNode"            => FileOpenDialogNode($node),
    "FileSaveDialogNode"            => FileSaveDialogNode($node),
    // FILESYSTEM
    "CopyEANImageNode"              => CopyEANImageNode($graph, $node),
    "CopyFileNode"                  => CopyFileNode($graph, $node),
    "CreateDirectoriesNode"         => CreateDirectoriesNode($graph, $node),
    "DeleteDirectoryNode"           => DeleteDirectoryNode($graph, $node),
    "DeleteFileNode"                => DeleteFileNode($graph, $node),
    "DirectoryExistsNode"           => DirectoryExistsNode($graph, $node),
    "EANToFolderNode"               => EANToFolderNode($graph, $node),
    "CSVFileWriteNode"              => CSVFileWriteNode($graph, $node),
    "ExtractFilePathComponentsNode" => ExtractFilePathComponentsNode($graph, $node),
    "FileExistsNode"                => FileExistsNode($graph, $node),
    "GetFileSizeNode"               => GetFileSizeNode($graph, $node),
    "ListFoldersNode"               => ListFoldersNode($graph, $node),
    "ListFilesNode"                 => ListFilesNode($graph, $node),
    "GetEANTreeListNode"            => GetEANTreeListNode($graph, $node),
    "FolderScannerNode"             => FolderScannerNode($graph, $node),
    "MoveFileNode"                  => MoveFileNode($graph, $node),
    "ReadFileMetadataNode"          => ReadFileMetadataNode($graph, $node),
    "ReadCSVNode"                   => ReadCSVNode($graph, $node),
    "ReadTextFileNode"              => ReadTextFileNode($graph, $node),
    "WriteTextFileNode"             => WriteTextFileNode($graph, $node),
    // IO
    "EchoTextNode"                  => EchoTextNode($graph, $node),
    "ConfirmationDialogNode"        => ConfirmationDialogNode($graph, $node),
    "DatePickerNode"                => DatePickerNode($node),
    "DateTimePickerNode"            => DateTimePickerNode($node),
    "DelayNode"                     => DelayNode($graph, $node),
    "EchoListFormattedNode"         => EchoListFormattedNode($graph, $node),
    "EchoListNode"                  => EchoListNode($graph, $node),
    "InputBoxNode"                  => InputBoxNode($node),
    "MessageBoxNode"                => MessageBoxNode($graph, $node),
    "MessageBoxBooleanNode"         => MessageBoxBooleanNode($graph, $node),
    "TextBlockToListNode"           => TextBlockToListNode($graph, $node),
    "TextLineNode"                  => TextLineNode($node),
    "TimePickerNode"                => TimePickerNode($node),
    "ButtonNode"                    => ButtonNode($graph, $node),
    // LOGIC
    "CompareNode"                   => CompareNode($graph, $node),
    "ContainsAnyNode"               => ContainsAnyNode($graph, $node),
    "EndsWithAnyNode"               => EndsWithAnyNode($graph, $node),
    "HasCharNode"                   => HasCharNode($graph, $node),
    "HasDigitsNode"                 => HasDigitsNode($graph, $node),
    "HasNonLetterCharsNode"         => HasNonLetterCharsNode($graph, $node),
    "HasWhiteSpaceNode"             => HasWhiteSpaceNode($graph, $node),
    "IsBooleanNode"                 => IsBooleanNode($graph, $node),
    "IsDateNode"                    => IsDateNode($graph, $node),
    "IsEmailNode"                   => IsEmailNode($graph, $node),
    "IsEmptyNode"                   => IsEmptyNode($graph, $node),
    "IsEqualNode"                   => IsEqualNode($graph, $node),
    "IsGuidNode"                    => IsGuidNode($graph, $node),
    "IsHexadecimalNode"             => IsHexadecimalNode($graph, $node),
    "IsInListNode"                  => IsInListNode($graph, $node),
    "IsLowerCaseNode"               => IsLowerCaseNode($graph, $node),
    "IsNotEqualNode"                => IsNotEqualNode($graph, $node),
    "IsNullNode"                    => IsNullNode($graph, $node),
    "IsNumericNode"                 => IsNumericNode($graph, $node),
    "IsOctalNode"                   => IsOctalNode($graph, $node),
    "IsPatternValidNode"            => IsPatternValidNode($graph, $node),
    "IsPrimeNode"                   => IsPrimeNode($graph, $node),
    "IsUpperCaseNode"               => IsUpperCaseNode($graph, $node),
    "IsUrlNode"                     => IsUrlNode($graph, $node),
    "IsValidBinaryNode"             => IsValidBinaryNode($graph, $node),
    "IsValidJsonNode"               => IsValidJsonNode($graph, $node),
    "IsValidXmlNode"                => IsValidXmlNode($graph, $node),
    "NegateBooleanNode"             => NegateBooleanNode($graph, $node),
    "RandomBooleanNode"             => RandomBooleanNode($node),
    "RegexMatchNode"                => RegexMatchNode($graph, $node),
    "StartsWithAnyNode"             => StartsWithAnyNode($graph, $node),
    // MATH
    "AbsoluteNode"                  => AbsoluteNode($graph, $node),
    "CeilNode"                      => CeilNode($graph, $node),
    "ExtractDecimalPartNode"        => ExtractDecimalPartNode($graph, $node),
    "FloorNode"                     => FloorNode($graph, $node),
    "LerpNode"                      => LerpNode($graph, $node),
    "MathNegateNode"                => MathNegateNode($graph, $node),
    "MathRoundNode"                 => MathRoundNode($graph, $node),
    "SignNode"                      => SignNode($graph, $node),
    "TruncateNode"                  => TruncateNode($graph, $node),
    "MathAddNode"                   => MathAddNode($graph, $node),
    "MathDivideNode"                => MathDivideNode($graph, $node),
    "MathMultiplyNode"              => MathMultiplyNode($graph, $node),
    "MathSubtractNode"              => MathSubtractNode($graph, $node),
    "Log10Node"                     => Log10Node($graph, $node),
    "LogNode"                       => LogNode($graph, $node),
    "CubicRootNode"                 => CubicRootNode($graph, $node),
    "SquareRootNode"                => SquareRootNode($graph, $node),
    "ACosNode"                      => ACosNode($graph, $node),
    "ASinNode"                      => ASinNode($graph, $node),
    "ATanNode"                      => ATanNode($graph, $node),
    "CosNode"                       => CosNode($graph, $node),
    "SinNode"                       => SinNode($graph, $node),
    "TanNode"                       => TanNode($graph, $node),
    // MATH FUNCTIONS
    "FibonacciNthTermNode"          => FibonacciNthTermNode($graph, $node),
    "GreatestCommonDivisorNode"     => GreatestCommonDivisorNode($graph, $node),
    "HypotenuseNode"                => HypotenuseNode($graph, $node),
    "PowerNode"                     => PowerNode($graph, $node),
    "NextPrimeNode"                 => NextPrimeNode($graph, $node),
    "ProportionalScalingNode"       => ProportionalScalingNode($graph, $node),
    "DegreesToRadiansNode"          => DegreesToRadiansNode($graph, $node),
    "RadiansToDegreesNode"          => RadiansToDegreesNode($graph, $node),
    "AreaOfCircleNode"              => AreaOfCircleNode($graph, $node),
    "AreaOfRectangleNode"           => AreaOfRectangleNode($graph, $node),
    "AreaOfTriangleNode"            => AreaOfTriangleNode($graph, $node),
    "Distance2DNode"                => Distance2DNode($graph, $node),
    "Distance3DNode"                => Distance3DNode($graph, $node),
    "BinaryToDecimalNode"           => BinaryToDecimalNode($graph, $node),
    "BinaryToHexNode"               => BinaryToHexNode($graph, $node),
    "DecimalToBinaryNode"           => DecimalToBinaryNode($graph, $node),
    "DecimalToHexNode"              => DecimalToHexNode($graph, $node),
    "DecimalToOctalNode"            => DecimalToOctalNode($graph, $node),
    "HexToBinaryNode"               => HexToBinaryNode($graph, $node),
    "HexToDecimalNode"              => HexToDecimalNode($graph, $node),
    "OctalToDecimalNode"            => OctalToDecimalNode($graph, $node),
    "NormalizeDecimalSeparatorNode" => NormalizeDecimalSeparatorNode($graph, $node),
    "PadBinaryNode"                 => PadBinaryNode($graph, $node),
    "PadHexadecimalNode"            => PadHexadecimalNode($graph, $node),
    "RandomFloatNode"               => RandomFloatNode($graph, $node),
    "SeedRandomNode"                => SeedRandomNode($graph, $node),
    "RandomFromListNode"            => RandomFromListNode($graph, $node),
    "RandomIntegerNode"             => RandomIntegerNode($graph, $node),
    "ClampNode"                     => ClampNode($graph, $node),
    "IsBetweenNode"                 => IsBetweenNode($graph, $node),
    "MathModNode"                   => MathModNode($graph, $node),
    "ModuloRangeNode"               => ModuloRangeNode($graph, $node),
    "RemapNode"                     => RemapNode($graph, $node),
    "WrapNode"                      => WrapNode($graph, $node),
    "CalculatePercentageNode"       => CalculatePercentageNode($graph, $node),
    "CalculateRatioNode"            => CalculateRatioNode($graph, $node),
    "RuleOfThreeNode"               => RuleOfThreeNode($graph, $node),
    "InverseRuleOfThreeNode"        => InverseRuleOfThreeNode($graph, $node),
    "PercentageOfAIsBNode"          => PercentageOfAIsBNode($graph, $node),
    "PercentageOfValueNode"         => PercentageOfValueNode($graph, $node),
    "VolumeConeNode"                => VolumeConeNode($graph, $node),
    "VolumeCubeNode"                => VolumeCubeNode($graph, $node),
    "VolumeCylinderNode"            => VolumeCylinderNode($graph, $node),
    "VolumeRectangularPrismNode"    => VolumeRectangularPrismNode($graph, $node),
    "VolumeSphereNode"              => VolumeSphereNode($graph, $node),
    "VolumeSquarePyramidNode"       => VolumeSquarePyramidNode($graph, $node),
    // SCRIPT
    "ConvertToDateNode"             => ConvertToDateNode($graph, $node),
    "ConvertToDecimalNode"          => ConvertToDecimalNode($graph, $node),
    "ConvertToIntegerNode"          => ConvertToIntegerNode($graph, $node),
    "ConvertToStringNode"           => ConvertToStringNode($graph, $node),
    "PhpScriptNode"                 => PhpScriptNode($graph, $node),
    "TerminateProgramNode"          => TerminateProgramNode($node),
    "IfNode"                        => IfNode($graph, $node),
    "SwitchNode"                    => SwitchNode($graph, $node),
    "RepeatUntilNode"               => RepeatUntilNode($graph, $node),
    "EndLoopNode"                   => EndLoopNode($graph, $node),
    "WhileDoNode"                   => WhileDoNode($graph, $node),
    "TryCatchFinallyNode"           => TryCatchFinallyNode($graph, $node),
    "ForToDoNode"                   => ForToDoNode($graph, $node),
    "BreakNode"                     => BreakNode($graph, $node),
    "ContinueNode"                  => ContinueNode($graph, $node),
    "ThrowExceptionNode"            => ThrowExceptionNode($graph, $node),
    "GetExceptionMessageNode"       => GetExceptionMessageNode($graph, $node),
    // STRINGS
    "CapitalizeNode"                => CapitalizeNode($graph, $node),
    "CheckSimilarityNode"           => CheckSimilarityNode($graph, $node),
    "CleanCharNode"                 => CleanCharNode($graph, $node),
    "CleanHtmlTagsNode"             => CleanHtmlTagsNode($graph, $node),
    "CompressTextNode"              => CompressTextNode($graph, $node),
    "ConvertFromBase64Node"         => ConvertFromBase64Node($graph, $node),
    "ConvertFromUnicodeNode"        => ConvertFromUnicodeNode($graph, $node),
    "ConvertToBase64Node"           => ConvertToBase64Node($graph, $node),
    "ConvertToUnicodeNode"          => ConvertToUnicodeNode($graph, $node),
    "CountOccurrencesNode"          => CountOccurrencesNode($graph, $node),
    "CountWordsNode"                => CountWordsNode($graph, $node),
    "DecompressTextNode"            => DecompressTextNode($graph, $node),
    "DecryptTextNode"               => DecryptTextNode($graph, $node),
    "EncryptTextNode"               => EncryptTextNode($graph, $node),
    "EnsureUtf8TextNode"            => EnsureUtf8TextNode($graph, $node),
    "ExplodeStringNode"             => ExplodeStringNode($graph, $node),
    "ExtractLettersNode"            => ExtractLettersNode($graph, $node),
    "ExtractNumbersNode"            => ExtractNumbersNode($graph, $node),
    "FirstLastStringNode"           => FirstLastStringNode($graph, $node),
    "ImplodeStringNode"             => ImplodeStringNode($graph, $node),
    "IsPalindromeNode"              => IsPalindromeNode($graph, $node),
    "JoinTextNode"                  => JoinTextNode($graph, $node),
    "MaximizeNode"                  => MaximizeNode($graph, $node),
    "MinimizeNode"                  => MinimizeNode($graph, $node),
    "NormalizeSpacesNode"           => NormalizeSpacesNode($graph, $node),
    "RegexExtractNode"              => RegexExtractNode($graph, $node),
    "RemoveAccentsNode"             => RemoveAccentsNode($graph, $node),
    "RepeatStringNode"              => RepeatStringNode($graph, $node),
    "ReplaceNode"                   => ReplaceNode($graph, $node),
    "ReverseStringNode"             => ReverseStringNode($graph, $node),
    "SplitOnLineBreaksNode"         => SplitOnLineBreaksNode($graph, $node),
    "StringLengthNode"              => StringLengthNode($graph, $node),
    "ToMetaphoneNode"               => ToMetaphoneNode($graph, $node),
    "ToSlugNode"                    => ToSlugNode($graph, $node),
    "TrimNode"                      => TrimNode($graph, $node),
    "UrlDecodeNode"                 => UrlDecodeNode($graph, $node),
    "UrlEncodeNode"                 => UrlEncodeNode($graph, $node),
    "SpecialCharacterNode"          => SpecialCharacterNode($node),
    // DATETIME
    "GetDateTimeNode"               => GetDateTimeNode($node),
    "GetMonthSizeNode"              => GetMonthSizeNode($graph, $node),
    "MinutesToSecondsNode"          => MinutesToSecondsNode($graph, $node),
    "MonthNameToNumberNode"         => MonthNameToNumberNode($graph, $node),
    "SecondsToHoursNode"            => SecondsToHoursNode($graph, $node),
    // TOOLS
    "MySQLStrictModeNode"           => MySQLStrictModeNode(),
    "EnablePHPErrorReportingNode"   => EnablePHPErrorReportingNode(),
    "SetExecutionTimeNode"          => SetExecutionTimeNode($graph, $node),
    "SetMemoryLimitNode"            => SetMemoryLimitNode($graph, $node),
    "VarDumpNode"                   => VarDumpNode($graph, $node),
    "NoRenderNode"                  => NoRenderNode(),
    "FlowJunctionNode"              => FlowJunctionNode($graph, $node),
    "GetExecutionTimeNode"          => GetExecutionTimeNode($graph, $node),
    "GetMemoryUsageNode"            => GetMemoryUsageNode($graph, $node),
    // VARIABLES
    "VariableNode"                  => VariableNode($graph, $node),
    "VariableAccessNode"            => VariableAccessNode($graph, $node),
    // BUILD CONDITIONS
    "OrNode"                        => OrNode($graph, $node),
    "AndNode"                       => AndNode($graph, $node),
    "OpenParenthesisNode"           => OpenParenthesisNode($graph, $node),
    "CloseParenthesisNode"          => CloseParenthesisNode($graph, $node),
    "CompareVariablesNode"          => CompareVariablesNode($graph, $node),
    "CompareVariableValueNode"      => CompareVariableValueNode($graph, $node),
    "NotNode"                       => NotNode($graph, $node),
    "ConditionToStringNode"         => ConditionToStringNode($graph, $node),
    default                         => throw new Exception("Compiler not found for node type '{$type}'")
  };
}
