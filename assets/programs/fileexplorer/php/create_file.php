<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$ROOT_FOLDER = realpath($_SERVER["DOCUMENT_ROOT"] . "/assets/programs/fileexplorer/root");

function jsonResponse(bool $success, string $message, array $extra = []): void {
  echo json_encode(array_merge(["success" => $success, "message" => $message], $extra), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

function normalizeRelativePath(string $path): string {
  $path = str_replace("\\", "/", $path);
  $path = preg_replace("#/+#", "/", $path);
  return trim($path, "/");
}

function sanitizeFileName(string $name): string {
  $name = trim($name);
  $name = str_replace(["\\", "/", ":", "*", "?", "\"", "<", ">", "|"], "", $name);
  return trim($name);
}

function getFileTypeInfo(string $type): array {
  $types = [
      "html"       => ["ext" => "html", "content" => "<!DOCTYPE html>\n<html>\n<head>\n  <meta charset=\"utf-8\">\n  <title>New Page</title>\n</head>\n<body>\n\n</body>\n</html>\n"],
      "css"        => ["ext" => "css", "content" => "body{\n  margin:0;\n  font-family:Arial,sans-serif;\n}\n"],
      "javascript" => ["ext" => "js", "content" => "\"use strict\";\n\nfunction main(){\n\n}\n\nmain();\n"],
      "typescript" => ["ext" => "ts", "content" => "function main(): void {\n\n}\n\nmain();\n"],
      "json"       => ["ext" => "json", "content" => "{\n\n}\n"],
      "xml"        => ["ext" => "xml", "content" => "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<root>\n</root>\n"],
      "yaml"       => ["ext" => "yml", "content" => "---\n"],
      "markdown"   => ["ext" => "md", "content" => "# New Document\n"],
      "txt"        => ["ext" => "txt", "content" => ""],
      "csv"        => ["ext" => "csv", "content" => ""],
      "rtf"        => ["ext" => "rtf", "content" => "{\\rtf1\\ansi\n}\n"],
      "php"        => ["ext" => "php", "content" => "<?php\n\ndeclare(strict_types=1);\n\n"],
      "vbnet"      => ["ext" => "vb", "content" => "Module Program\n\n  Sub Main()\n\n  End Sub\n\nEnd Module\n"],
      "csharp"     => ["ext" => "cs", "content" => "using System;\n\nclass Program {\n  static void Main() {\n\n  }\n}\n"],
      "python"     => ["ext" => "py", "content" => "def main():\n    pass\n\nif __name__ == \"__main__\":\n    main()\n"],
      "sql"        => ["ext" => "sql", "content" => ""],
      "ini"        => ["ext" => "ini", "content" => ""],
      "env"        => ["ext" => "env", "content" => ""],
      "batch"      => ["ext" => "bat", "content" => "@echo off\r\n"],
      "shell"      => ["ext" => "sh", "content" => "#!/bin/sh\n"],
      "powershell" => ["ext" => "ps1", "content" => ""],
      "svg"        => ["ext" => "svg", "content" => "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"100\" height=\"100\"></svg>\n"],
      "pdf"        => ["ext" => "pdf", "content" => "%PDF-1.1\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n"],
      "png"        => ["ext" => "png", "base64" => "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII="],
      "jpg"        => ["ext" => "jpg", "base64" => "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/ASP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/ASP/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Aqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IX//2gAMAwEAAgADAAAAEP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8QH//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8QH//EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8QH//Z"],
      "gif"        => ["ext" => "gif", "base64" => "R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="],
      "bmp"        => ["ext" => "bmp", "base64" => "Qk1GAAAAAAAAADYAAAAoAAAAAQAAAAEAAAABABgAAAAAABAAAADEDgAAxA4AAAAAAAAAAAAA////AA=="],
      "webp"       => ["ext" => "webp", "base64" => "UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AA/vuUAAA="],
      "docx"       => ["ext" => "docx", "content" => ""],
      "empty"      => ["ext" => "", "content" => ""]
  ];

  return $types[$type] ?? ["ext" => "txt", "content" => ""];
}

if ($ROOT_FOLDER === false || !is_dir($ROOT_FOLDER)) {
  jsonResponse(false, "Root folder not found");
}

$path = normalizeRelativePath($_POST["path"] ?? "");
$type = strtolower(trim($_POST["type"] ?? "empty"));
$name = sanitizeFileName($_POST["name"] ?? "");

if ($name === "") {
  jsonResponse(false, "File name is required");
}

$parentFolder = realpath($ROOT_FOLDER . DIRECTORY_SEPARATOR . $path);

if ($parentFolder === false || !is_dir($parentFolder)) {
  jsonResponse(false, "Parent folder not found");
}

if (!str_starts_with($parentFolder, $ROOT_FOLDER)) {
  jsonResponse(false, "Invalid parent folder");
}

$info      = getFileTypeInfo($type);
$extension = $info["ext"];

if ($extension !== "" && strtolower(pathinfo($name, PATHINFO_EXTENSION)) !== strtolower($extension)) {
  $name .= "." . $extension;
}

$filePath = $parentFolder . DIRECTORY_SEPARATOR . $name;

if (file_exists($filePath)) {
  jsonResponse(false, "File already exists");
}

$content = isset($info["base64"]) ? base64_decode($info["base64"]) : $info["content"];

if (@file_put_contents($filePath, $content) === false) {
  jsonResponse(false, "Could not create file");
}

$newPath = normalizeRelativePath(($path !== "" ? $path . "/" : "") . $name);

jsonResponse(true, "File created", ["name" => $name, "path" => $newPath, "type" => $type]);
