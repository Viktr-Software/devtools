<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function file_type_from_extension(string $extension): string {
  $extension = strtolower($extension);

  $map = [
      'php'   => 'php', 'phtml' => 'php',
      'html'  => 'html', 'htm'   => 'html',
      'css'   => 'css',
      'js'    => 'javascript', 'mjs'   => 'javascript',
      'ts'    => 'typescript',
      'json'  => 'json',
      'xml'   => 'xml',
      'yml'   => 'yaml', 'yaml'  => 'yaml',
      'md'    => 'markdown',
      'txt'   => 'text',
      'csv'   => 'csv',
      'rtf'   => 'rtf',
      'pdf'   => 'pdf',
      'doc'   => 'word', 'docx'  => 'word',
      'xls'   => 'excel', 'xlsx'  => 'excel',
      'png'   => 'image', 'jpg'   => 'image', 'jpeg'  => 'image', 'gif'   => 'image', 'bmp'   => 'image', 'webp'  => 'image', 'svg'   => 'image',
      'sql'   => 'sql',
      'ini'   => 'config', 'env'   => 'config', 'conf'  => 'config',
      'bat'   => 'batch', 'cmd'   => 'batch',
      'sh'    => 'shell',
      'ps1'   => 'powershell',
      'zip'   => 'archive', 'rar'   => 'archive', '7z'    => 'archive', 'tar'   => 'archive', 'gz'    => 'archive'
  ];

  return $map[$extension] ?? 'other';
}

function normalize_relative_path(string $path): string {
  $path = str_replace('\\', '/', $path);
  $path = preg_replace('#/+#', '/', $path);
  $path = trim($path, '/');

  if ($path === '' || $path === '.') {
    return '';
  }

  $parts = [];

  foreach (explode('/', $path) as $part) {
    if ($part === '' || $part === '.') {
      continue;
    }
    if ($part === '..') {
      array_pop($parts);
      continue;
    }
    $parts[] = $part;
  }

  return implode('/', $parts);
}

try {
  $document_root = realpath($_SERVER['DOCUMENT_ROOT']);

  if ($document_root === false) {
    throw new Exception('Document root not found');
  }

  $base_path = realpath($document_root . '/assets/programs/fileexplorer/root');

  if ($base_path === false || !is_dir($base_path)) {
    throw new Exception('File explorer base path not found');
  }

  if ($base_path === false) {
    throw new Exception('Base path not found');
  }

  $relative_path = isset($_POST['path']) ? normalize_relative_path((string) $_POST['path']) : '';
  $target_path   = realpath($base_path . ($relative_path !== '' ? DIRECTORY_SEPARATOR . $relative_path : ''));

  if ($target_path === false || !is_dir($target_path)) {
    throw new Exception('Directory not found');
  }

  if (strpos($target_path, $base_path) !== 0) {
    throw new Exception('Invalid path');
  }

  $folders       = [];
  $files         = [];
  $files_by_type = [];
  $items         = [];

  $entries = scandir($target_path);

  if ($entries === false) {
    throw new Exception('Unable to read directory');
  }

  foreach ($entries as $entry) {
    if ($entry === '.' || $entry === '..') {
      continue;
    }

    $full_path          = $target_path . DIRECTORY_SEPARATOR . $entry;
    $item_relative_path = trim(($relative_path !== '' ? $relative_path . '/' : '') . $entry, '/');
    $is_dir             = is_dir($full_path);

    if ($is_dir) {
      $data = [
          'name'      => $entry,
          'path'      => $item_relative_path,
          'type'      => 'folder',
          'is_folder' => true,
          'size'      => 0,
          'modified'  => filemtime($full_path) ?: 0
      ];

      $folders[] = $data;
      $items[]   = $data;

      continue;
    }

    if (!is_file($full_path)) {
      continue;
    }

    $extension = strtolower(pathinfo($entry, PATHINFO_EXTENSION));
    $file_type = file_type_from_extension($extension);

    $data = [
        'name'      => $entry,
        'path'      => $item_relative_path,
        'type'      => $file_type,
        'extension' => $extension,
        'is_folder' => false,
        'size'      => filesize($full_path) ?: 0,
        'modified'  => filemtime($full_path) ?: 0
    ];

    $files[] = $data;
    $items[] = $data;

    if (!isset($files_by_type[$file_type])) {
      $files_by_type[$file_type] = [];
    }

    $files_by_type[$file_type][] = $data;
  }

  usort($folders, fn($a, $b) => strcasecmp($a['name'], $b['name']));
  usort($files, fn($a, $b) => strcasecmp($a['name'], $b['name']));
  usort($items, function ($a, $b) {
    if ($a['is_folder'] !== $b['is_folder']) {
      return $a['is_folder'] ? -1 : 1;
    }
    return strcasecmp($a['name'], $b['name']);
  });

  foreach ($files_by_type as $type => $list) {
    usort($files_by_type[$type], fn($a, $b) => strcasecmp($a['name'], $b['name']));
  }

  ksort($files_by_type);

  echo json_encode([
      'success'       => true,
      'path'          => $relative_path,
      'folders'       => $folders,
      'files'         => $files,
      'files_by_type' => $files_by_type,
      'items'         => $items
          ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}
catch (Throwable $e) {
  http_response_code(400);

  echo json_encode([
      'success' => false,
      'message' => $e->getMessage()
          ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}