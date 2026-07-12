<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");
$ROOT_NAME   = $ROOT_FOLDER ? basename($ROOT_FOLDER) : "root";

function normalizeRelativePath(string $path): string {
  $path = str_replace("\\", "/", $path);
  $path = preg_replace("#/+#", "/", $path);
  return trim($path, "/");
}

function buildTree(string $folder, string $title, string $relativePath = "", bool $expanded = false): array {
  $relativePath = normalizeRelativePath($relativePath);

  $node = [
      "title"    => $title,
      "key"      => $relativePath,
      "folder"   => true,
      "expanded" => $expanded,
      "data"     => [
          "path" => $relativePath
      ],
      "children" => []
  ];

  $items = @scandir($folder);

  if ($items === false) {
    return $node;
  }

  natcasesort($items);

  foreach ($items as $item) {
    if ($item === "." || $item === "..") {
      continue;
    }

    $fullPath = $folder . DIRECTORY_SEPARATOR . $item;

    if (!is_dir($fullPath)) {
      continue;
    }

    $itemRelativePath = normalizeRelativePath(($relativePath !== "" ? $relativePath . "/" : "") . $item);

    $node["children"][] = buildTree($fullPath, $item, $itemRelativePath, false);
  }

  return $node;
}

if ($ROOT_FOLDER === false || !is_dir($ROOT_FOLDER)) {
  echo json_encode([[
  "title"    => "root not found",
  "key"      => "",
  "folder"   => true,
  "expanded" => true,
  "data"     => [
      "path" => ""
  ],
  "children" => []
      ]], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

echo json_encode([
    buildTree($ROOT_FOLDER, $ROOT_NAME, "", true)
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
