<?php

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../auth_guard.php';

$id_entity = $_SESSION['id_entity'];

$db = db();

$stmt = $db->prepare("
  SELECT
    id_flow_graph,
    graph_name,
    description,
    date_modified
  FROM flow_graphs
  WHERE id_entity = ?
  ORDER BY date_modified DESC
");

$stmt->bind_param("i", $id_entity);
$stmt->execute();

$result = $stmt->get_result();

$graphs = [];

while ($row = $result->fetch_assoc()) {
  $graphs[] = $row;
}

echo json_encode([
    'ok'     => true,
    'graphs' => $graphs
]);
