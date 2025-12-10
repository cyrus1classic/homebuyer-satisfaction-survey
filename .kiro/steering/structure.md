# Project Structure

## Current Organization
```
.
├── .git/                 # Git version control
├── .kiro/               # Kiro AI assistant configuration
│   └── steering/        # AI guidance rules and conventions
├── .vscode/             # VS Code workspace settings
│   └── settings.json    # Editor configuration
```

## Steering Rules Location
- **Path**: `.kiro/steering/`
- **Purpose**: Contains markdown files that guide AI assistant behavior
- **Files**:
  - `product.md` - Product overview and purpose
  - `tech.md` - Technology stack and common commands
  - `structure.md` - Project organization guidelines

## Development Guidelines

### File Organization
- Keep configuration files in appropriate directories (`.vscode/`, `.kiro/`)
- Use clear, descriptive folder names
- Maintain consistent naming conventions

### AI Assistant Integration
- Steering rules are automatically loaded by Kiro
- Update steering files as project evolves
- Keep rules concise but comprehensive

### Future Structure Recommendations
As the project grows, consider organizing code into:
- `src/` - Source code
- `tests/` - Test files
- `docs/` - Documentation
- `config/` - Configuration files
- `scripts/` - Build and utility scripts