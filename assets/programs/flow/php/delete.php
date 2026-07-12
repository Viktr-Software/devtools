<?php

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../auth_guard.php';

header('Content-Type: application/json');

$id_entity   = $_SESSION['id_entity'] ?? 0;
$idFlowGraph = (int) ($_GET['id_flow_graph'] ?? 0);

if ($id_entity <= 0) {

  echo json_encode([
      'ok'      => false,
      'message' => 'Invalid session'
  ]);

  exit;
}

if ($idFlowGraph <= 0) {

  echo json_encode([
      'ok'      => false,
      'message' => 'Invalid graph'
  ]);

  exit;
}

$db = db();

$stmt = $db->prepare("
  DELETE
  FROM flow_graphs
  WHERE id_flow_graph = ?
  AND id_entity = ?
");

$stmt->bind_param('ii', $idFlowGraph, $id_entity);

$ok = $stmt->execute();

$stmt->close();

echo json_encode([
    'ok' => $ok
]);
