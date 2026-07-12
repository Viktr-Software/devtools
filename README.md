# Viktr DevTools

**Viktr DevTools** is a browser-based collection of development tools created by **VIKTR SOFTWARE**.

The project brings together several utilities for designing databases, building application flows, organising code and managing development resources directly in the browser.

## Applications

### DB Designer

Visual database modelling tool with support for:

- Tables and fields
- Primary keys and indexes
- Table zones
- SQL DDL generation
- Reverse engineering
- Database synchronisation
- Project import and export
- HTML reports
- Graph export

### Flow Editor

Visual flow-building environment for designing and compiling application logic.

Planned and existing node types include:

- Conditions
- Switches
- Loops
- Exceptions
- Flow junctions
- Break and continue operations
- Stopwatch operations

### Mind Charts

Visual tool for creating and organising mind maps and structured diagrams.

### File Explorer

Browser-based file and project explorer for navigating and managing development resources.

### CSS Tools

CSS processing utilities with support for:

- CSS minification
- CSS inflation and formatting
- Duplicate selector consolidation
- Duplicate property resolution
- CSS rule organisation

When duplicate properties are found, the last declaration takes precedence.

Example:

```css
.btn-success{
  background:blue!important;
}

.btn-success{
  background:green;
}