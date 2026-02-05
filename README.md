# Configurable Form Builder

An interactive React component that allows users to construct forms, configure fields, manage nested groups, preview the form live, and export/import configurations as JSON.

## Features

### 1. Supported Field Types

Users can add the following field types:

- **text** — text input
- **number** — numeric input with optional min/max constraints
- **group** — logical container that may contain other fields (supports recursive nesting)

### 2. Field Configuration

Each field supports:

**Common properties:**

- Label
- Required (boolean) — _Note: Groups don't have a required property as they're just containers_

**Type-specific properties:**

- **number**: Optional `min` and `max` values
- **group**: Array of child fields

**Field management:**

- Delete fields
- Reorder fields within the same group using "move up/move down" buttons

### 3. Live Form Preview

A live preview panel renders the actual form based on the current configuration:

- Updates immediately when the structure changes
- Validates required fields
- Handles invalid data gracefully (e.g., text in number fields)
- No third-party form libraries used

### 4. Export / Import Configuration

- **Export**: Outputs the entire form configuration as JSON
- **Import**: Paste a JSON configuration to reconstruct the form structure
