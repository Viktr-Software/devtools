function exportHtmlReport() {
  const html = generateHtmlReport();
  const win = window.open("", "_blank");

  win.document.write(html);
  win.document.close();
}

function generateHtmlReport() {

  const totalFields = databaseModel.tables.reduce((a, t) => a + (t.fields?.length || 0), 0);

  const totalIndexes = databaseModel.tables.reduce((a, t) => a + (t.indexes?.length || 0), 0);

  const totalRelations = databaseModel.relations.length;

  const generatedDate = new Date().toLocaleString();

  return `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Database Report</title>

    <style>
      body{font-family:Segoe UI,Arial,sans-serif; margin:40px; color:#222;}
      h1,h2,h3{margin:0;}
      .cover{text-align:center;margin-bottom:50px;}
      .stats{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:40px;}
      .stat{border:1px solid #ccc;padding:15px;text-align:center;border-radius:6px;}
      .stat-value{font-size:28px;font-weight:bold;}
      .summary-table, .fields-table{width:100%;border-collapse:collapse;}
      .summary-table th, .summary-table td, .fields-table th, .fields-table td{border:1px solid #ddd;padding:6px;}
      .table-section{page-break-before:always; margin-top:40px;}
      .table-header{color:white; padding:12px; font-size:22px; font-weight:bold;}
      .comment-box{background:#f5f5f5; border-left:4px solid #999; padding:10px; margin:10px 0;}
      .index-box{margin:10px 0; padding:10px; background:#fafafa; border:1px solid #ddd;}
      .footer{margin-top:20px; font-size:12px; color:#666;}
      @media print{.print-button{display:none;}}
    </style>

  </head>
  <body>
    <button class="print-button" onclick="window.print()">Print Report</button>

    <div class="cover">
      <h1>VIKTR DB DESIGNER</h1>
      <h2>Database Documentation</h2>
      <br>
      <div>Generated: ${generatedDate}</div>
      <div>Database: ${databaseModel.settings?.database || "N/A"}</div>
    </div>

    <div class="stats">
      <div class="stat">
        <div class="stat-value">${databaseModel.tables.length}</div>
        <div>Tables</div>
      </div>

      <div class="stat">
        <div class="stat-value">${totalFields}</div>
        <div>Fields</div>
      </div>

      <div class="stat">
        <div class="stat-value">${totalIndexes}</div>
        <div>Indexes</div>
      </div>

      <div class="stat">
        <div class="stat-value">${totalRelations}</div>
        <div>Relations</div>
      </div>

      <div class="stat">
        <div class="stat-value">${databaseModel.zones.length}</div>
        <div>Zones</div>
      </div>

    </div>

    ${generateTablesSummary()}

    ${generateTablesSections()}

  </body>
</html>
`;
}

function generateTablesSummary() {

  const tables = [...databaseModel.tables].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return `
<h2>Tables Summary</h2>

<table class="summary-table">
<thead>
<tr>
<th>Table</th>
<th>Fields</th>
<th>Indexes</th>
<th>Relations</th>
</tr>
</thead>
<tbody>
${tables.map(table => {

    const relationCount = databaseModel.relations.filter(r =>
      r.sourceTableId === table.id || r.targetTableId === table.id
    ).length;

    return `
<tr>
<td><a href="#table_${table.id}">${table.name}</a></td>
<td>${table.fields?.length || 0}</td>
<td>${table.indexes?.length || 0}</td>
<td>${relationCount}</td>
</tr>`;
  }).join("")}
</tbody></table>`;
}

function generateTablesSections() {
  const tables = [...databaseModel.tables].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return tables.map(table => {
    const zone = databaseModel.zones.find(x => x.id === table.zoneId);
    const zoneColor = zone?.background || "#355a58";

    return `
<div class="table-section" id="table_${table.id}">

<div class="table-header" style="background:${zoneColor}">${table.name}</div>
<p>
  <b>Zone:</b> ${zone?.name || "None"}
</p>

<div class="comment-box">${table.comment || "No comments"}</div>

${generateFieldsTable(table)}

${generateIndexesTable(table)}

${generateRelationsTable(table)}

</div>`;
  }).join("");
}

function generateFieldsTable(table) {

  return `
<h3>Fields</h3>

<table class="fields-table">

<thead>
<tr>
<th>Name</th>
<th>Type</th>
<th>Length</th>
<th>PK</th>
<th>AI</th>
<th>NN</th>
<th>Default</th>
<th>Comment</th>
</tr>
</thead>

<tbody>

${(table.fields || []).map(field => `
<tr>
<td>${field.name || ""}</td>
<td>${field.type || ""}</td>
<td>${field.length || ""}</td>
<td>${field.pk ? "✓" : ""}</td>
<td>${field.auto_increment ? "✓" : ""}</td>
<td>${field.not_null ? "✓" : ""}</td>
<td>${field.default_value || ""}</td>
<td>${field.comment || ""}</td>
</tr>`).join("")}

</tbody>
</table>`;
}

function generateIndexesTable(table) {

  if (!table.indexes?.length) {
    return "";
  }

  return `
<h3>Indexes</h3>

${table.indexes.map(index => `
<div class="index-box">

<b>${index.name}</b>
<br>

Type: ${index.type}

<br><br>

Fields:
${(index.fields || []).join(", ")}

</div>
`).join("")}
`;
}

function generateRelationsTable(table) {

  const relations = databaseModel.relations.filter(r =>
    r.sourceTableId === table.id ||
            r.targetTableId === table.id
  );

  if (relations.length === 0) {
    return "";
  }

  return `
<h3>Relations</h3>

<table class="fields-table">

<thead>
<tr>
<th>Type</th>
<th>Field</th>
<th>Related Table</th>
<th>Related Field</th>
</tr>
</thead>

<tbody>

${relations.map(relation => {

    if (relation.targetTableId === table.id) {

      const sourceTable = databaseModel.tables.find(x =>
        x.id === relation.sourceTableId
      );

      return `
<tr>
<td>References</td>
<td>${relation.targetField}</td>
<td>${sourceTable?.name || ""}</td>
<td>${relation.sourceField}</td>
</tr>
`;
    }

    const targetTable = databaseModel.tables.find(x =>
      x.id === relation.targetTableId
    );

    return `
<tr>
<td>Referenced By</td>
<td>${relation.sourceField}</td>
<td>${targetTable?.name || ""}</td>
<td>${relation.targetField}</td>
</tr>
`;

  }).join("")}

</tbody>

</table>
`;
}