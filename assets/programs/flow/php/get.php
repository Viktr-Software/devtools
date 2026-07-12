<?php

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../auth_guard.php';

$id_entity     = $_SESSION['id_entity'];
$id_flow_graph = (int) ($_GET['id_flow_graph'] ?? 0);

$db = db();

$stmt = $db->prepare("
  SELECT
    id_flow_graph,
    graph_name,
    description,
    json_data
  FROM flow_graphs
  WHERE id_flow_graph = ?
  AND id_entity = ?
");

$stmt->bind_param("ii", $id_flow_graph, $id_entity);
$stmt->execute();

$result = $stmt->get_result();

$row = $result->fetch_assoc();

if (!$row) {

  echo json_encode([
      'ok' => false
  ]);

  exit;
}

echo json_encode([
    'ok'    => true,
    'graph' => $row
]);
