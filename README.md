# Schema Runtime

A metadata-driven UI runtime built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**. The application renders complete dashboards, forms, tables, charts, and layouts from a JSON schema without hardcoding UI components.

---

## Features

### Dynamic UI Rendering

* Render applications from JSON configuration.
* Supports layouts, forms, dashboards, charts, tables, and text blocks.
* Extensible component registry.

### Dashboard Components

* Statistic cards
* Bar charts
* Data tables
* Responsive grid layouts

### Form Engine

* Text fields
* Textareas
* Number inputs
* Date pickers
* Checkboxes
* Select dropdowns
* Validation support

### Runtime Safety

* Error boundaries per component
* Unsupported component fallback rendering
* Diagnostic panel for schema issues
* Graceful handling of missing data sources

### Data Layer

* Mock API implementation
* Loading states
* Empty states
* Error states
* Easy migration to real REST APIs

---

## Tech Stack

* Next.js
* React
* TypeScript
* Tailwind CSS
* Zustand (State Management)
* JSON Schema Configuration

---

## Project Structure

```text
src/
├── app/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── blocks/
│   │   ├── BarChart.tsx
│   │   ├── DashboardBlock.tsx
│   │   ├── FormBlock.tsx
│   │   ├── StatCard.tsx
│   │   └── TableBlock.tsx
│   │
│   ├── fields/
│   │   ├── FieldShell.tsx
│   │   └── InputFields.tsx
│   │
│   └── renderer/
│       ├── SchemaRenderer.tsx
│       ├── NodeErrorBoundary.tsx
│       ├── DiagnosticsPanel.tsx
│       ├── Skeleton.tsx
│       └── Fallback.tsx
│
├── lib/
│   ├── data/
│   │   ├── fetchDataSource.ts
│   │   └── mockData.ts
│   │
│   └── schema/
│       ├── registry.ts
│       └── validate.ts
```

---

## Getting Started

### Clone Repository

```bash
git clone https://github.com/Ammuk97/schema-runtime.git
cd schema-runtime
```

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## Example Schema

```json
{
  "type": "dashboard",
  "props": {
    "title": "Sales Dashboard"
  },
  "children": [
    {
      "type": "card.stat",
      "props": {
        "label": "Monthly Revenue",
        "dataSource": "metrics.mrr"
      }
    }
  ]
}
```

---

## Supported Components

| Component Type | Description         |
| -------------- | ------------------- |
| layout.stack   | Vertical layout     |
| layout.grid    | Grid layout         |
| layout.tabs    | Tab layout          |
| text.heading   | Heading             |
| text.body      | Text block          |
| form           | Form container      |
| field.text     | Text input          |
| field.textarea | Textarea            |
| field.number   | Number input        |
| field.date     | Date picker         |
| field.checkbox | Checkbox            |
| field.select   | Select dropdown     |
| table          | Data table          |
| dashboard      | Dashboard container |
| card.stat      | Statistic card      |
| chart.bar      | Bar chart           |
| button         | Action button       |

---

## Future Enhancements

* Real backend integration
* Authentication
* Dynamic API generation
* Drag-and-drop schema builder
* Advanced chart library integration
* Schema editor UI
* Theme customization

---

## License

MIT License

---

## Author

GitHub: https://github.com/Ammuk97
