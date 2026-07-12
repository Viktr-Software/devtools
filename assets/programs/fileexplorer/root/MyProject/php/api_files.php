<?php

declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

$method   = $_SERVER["REQUEST_METHOD"] ?? "GET";
$action   = $_GET["action"] ?? $_POST["action"] ?? "list";
$basePath = "/root/demo";

function jsonResponse(array $data, int $status = 200): void {
  http_response_code($status);
  echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function fakeDelay(): void {
  usleep(random_int(30000, 180000));
}

function normalizeFakePath(string $path): string {
  $path = str_replace("\\", "/", trim($path));

  if ($path === "") {
    return "/";
  }

  $parts = [];

  foreach (explode("/", $path) as $part) {
    if ($part === "" || $part === ".") {
      continue;
    }

    if ($part === "..") {
      array_pop($parts);
      continue;
    }

    $parts[] = $part;
  }

  return "/" . implode("/", $parts);
}

function fakeFile(string $name, string $type = "file", int $size = 0): array {
  return [
      "id"          => bin2hex(random_bytes(8)),
      "name"        => $name,
      "type"        => $type,
      "folder"      => $type === "folder",
      "size"        => $size,
      "extension"   => pathinfo($name, PATHINFO_EXTENSION),
      "modified"    => date("Y-m-d H:i:s", time() - random_int(2000, 900000)),
      "permissions" => [
          "read"   => true,
          "write"  => random_int(0, 1) === 1,
          "delete" => random_int(0, 4) !== 1
      ]
  ];
}

function fakeFolderItems(string $path): array {
  $items = [
      fakeFile("assets", "folder"),
      fakeFile("scripts", "folder"),
      fakeFile("styles", "folder"),
      fakeFile("archive_" . date("Y") . "_old", "folder"),
      fakeFile("index.html", "file", 5120),
      fakeFile("explorer-test-utils.js", "file", 8452),
      fakeFile("explorer-random-preview.js", "file", 6730),
      fakeFile("explorer-random-style.css", "file", 9120),
      fakeFile("readme.md", "file", 940),
      fakeFile("config.fake.json", "file", 1280),
      fakeFile("very-long-file-name-that-exists-only-to-annoy-your-layout-manager.txt", "file", 2300)
  ];

  if (str_contains($path, "scripts")) {
    $items[] = fakeFile("worker.queue.js", "file", 4100);
    $items[] = fakeFile("drag-drop-handler.js", "file", 5900);
    $items[] = fakeFile("tree-ghost-preview.js", "file", 7600);
  }

  if (str_contains($path, "styles")) {
    $items[] = fakeFile("theme.dark.css", "file", 3400);
    $items[] = fakeFile("theme.light.css", "file", 3200);
    $items[] = fakeFile("desktop-folder.css", "file", 5600);
  }

  return $items;
}

function fakePreview(string $path): array {
  $name      = basename($path);
  $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
  $lines     = [];

  $lines[] = "Fake preview for: " . $name;
  $lines[] = "Path: " . $path;
  $lines[] = "Extension: " . ($extension ?: "none");
  $lines[] = "";

  for ($i = 1; $i <= 35; $i++) {
    $lines[] = str_pad((string) $i, 2, "0", STR_PAD_LEFT) . " | " . match ($extension) {
              "js"    => "const fakeValue{$i} = explorer.open('/demo/file{$i}.js');",
              "css"   => ".fake-class-{$i} { padding: {$i}px; opacity: ." . ($i % 9 + 1) . "; }",
              "html"  => "<div data-row=\"{$i}\">Fake HTML preview line {$i}</div>",
              "json"  => "\"item_{$i}\": { \"enabled\": true, \"order\": {$i} },",
              "php"   => "\$fakeRow{$i} = ['id' => {$i}, 'name' => 'Fake {$i}'];",
              default => "Random preview line {$i} for explorer testing"
            };
  }

  return [
      "name"     => $name,
      "path"     => $path,
      "mime"     => match ($extension) {
        "js"    => "application/javascript",
        "css"   => "text/css",
        "html"  => "text/html",
        "json"  => "application/json",
        "php"   => "application/x-httpd-php",
        default => "text/plain"
      },
      "content"  => implode("\n", $lines),
      "encoding" => "utf-8",
      "readonly" => random_int(0, 3) === 1
  ];
}

fakeDelay();

try {

  if ($method !== "GET" && $method !== "POST") {
    jsonResponse([
        "success" => false,
        "error"   => "Method not allowed",
        "method"  => $method
            ], 405);
  }

  switch ($action) {

    case "list":
      $path = normalizeFakePath($_GET["path"] ?? $_POST["path"] ?? "/");

      jsonResponse([
          "success"     => true,
          "action"      => "list",
          "path"        => $path,
          "basePath"    => $basePath,
          "items"       => fakeFolderItems($path),
          "count"       => count(fakeFolderItems($path)),
          "generatedAt" => date("c")
      ]);

    case "preview":
      $path = normalizeFakePath($_GET["path"] ?? $_POST["path"] ?? "/index.html");

      jsonResponse([
          "success"     => true,
          "action"      => "preview",
          "file"        => fakePreview($path),
          "generatedAt" => date("c")
      ]);

    case "search":
      $query = trim((string) ($_GET["q"] ?? $_POST["q"] ?? ""));

      if ($query === "") {
        jsonResponse([
            "success" => false,
            "error"   => "Missing search query"
                ], 400);
      }

      $results = [];

      foreach (fakeFolderItems("/") as $item) {
        if (stripos($item["name"], $query) !== false || random_int(0, 5) === 2) {
          $item["path"]  = "/root/demo/" . $item["name"];
          $item["score"] = random_int(50, 99) / 100;
          $results[]     = $item;
        }
      }

      jsonResponse([
          "success" => true,
          "action"  => "search",
          "query"   => $query,
          "results" => $results,
          "count"   => count($results)
      ]);

    case "rename":
      $oldPath = normalizeFakePath($_POST["oldPath"] ?? "");
      $newName = trim((string) ($_POST["newName"] ?? ""));

      if ($oldPath === "/" || $newName === "") {
        jsonResponse([
            "success" => false,
            "error"   => "Invalid rename parameters"
                ], 400);
      }

      jsonResponse([
          "success" => true,
          "action"  => "rename",
          "oldPath" => $oldPath,
          "newPath" => dirname($oldPath) . "/" . $newName,
          "message" => "Fake rename completed, nothing actually happened"
      ]);

    case "delete":
      $path = normalizeFakePath($_POST["path"] ?? "");

      if ($path === "/") {
        jsonResponse([
            "success" => false,
            "error"   => "Refusing to delete root, even in fake mode"
                ], 400);
      }

      jsonResponse([
          "success" => true,
          "action"  => "delete",
          "path"    => $path,
          "deleted" => true,
          "message" => "Fake delete completed, filesystem survived"
      ]);

    case "save":
      $path    = normalizeFakePath($_POST["path"] ?? "");
      $content = (string) ($_POST["content"] ?? "");

      if ($path === "/" || $content === "") {
        jsonResponse([
            "success" => false,
            "error"   => "Invalid save parameters"
                ], 400);
      }

      jsonResponse([
          "success"  => true,
          "action"   => "save",
          "path"     => $path,
          "bytes"    => strlen($content),
          "checksum" => substr(hash("sha256", $content), 0, 16),
          "message"  => "Fake save accepted"
      ]);

    default:
      jsonResponse([
          "success"          => false,
          "error"            => "Unknown action",
          "receivedAction"   => $action,
          "availableActions" => ["list", "preview", "search", "rename", "delete", "save"]
              ], 400);
  }
}
catch (Throwable $e) {

  jsonResponse([
      "success" => false,
      "error"   => "Unexpected fake endpoint error",
      "details" => $e->getMessage()
          ], 500);
}