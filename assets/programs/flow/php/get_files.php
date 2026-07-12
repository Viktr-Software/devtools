<?php

declare(strict_types=1);

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../auth_guard.php';

header('Content-Type: application/json; charset=utf-8');

$folder = $_SERVER['DOCUMENT_ROOT'] . '/csv/flow';

if (!is_dir($folder)) {
  echo json_encode([]);
  exit;
}

$files = [];

foreach (scandir($folder) as $file) {
  if ($file === '.' || $file === '..') {
    continue;
  }

  if (is_file($folder . '/' . $file)) {
    $files[] = $file;
  }
}

natcasesort($files);

echo json_encode(array_values($files));
