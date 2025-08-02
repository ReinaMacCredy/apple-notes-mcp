# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-08-02

### Added
- 🎉 Initial release of Enhanced Apple Notes MCP Server
- 📝 Complete CRUD operations for Apple Notes (create, read, update, delete)
- 🔍 Advanced search functionality by title and content
- 📁 Folder management capabilities (list, create folders)
- 📦 Bulk export functionality in JSON and Markdown formats
- 🎯 Advanced filtering with folder-based queries and pagination
- 🛡️ Enhanced security with local-only operations
- 📈 Performance optimizations with 50MB buffer limit and pagination
- 🧪 Comprehensive testing suite for all 8 tools
- 📚 Professional documentation with badges and examples

### Enhanced Features (vs Original)
- ✨ **Search Notes**: Find notes by title or content across all folders
- ✨ **Folder Management**: Create new folders and list existing ones  
- ✨ **Bulk Export**: Export multiple notes with metadata in various formats
- ✨ **Advanced Filtering**: Filter by folder with configurable limits
- ✨ **Large Dataset Support**: 50MB buffer with automatic pagination
- ✨ **Enhanced Error Handling**: Comprehensive error management and recovery

### Technical Improvements
- 🔧 **Buffer Management**: Increased maxBuffer to 50MB for bulk operations
- 🔧 **Pagination Support**: Automatic pagination to prevent memory overflow
- 🔧 **AppleScript Optimization**: Improved text escaping and folder operations
- 🔧 **MCP Integration**: Full compatibility with Model Context Protocol v1.11.3
- 🔧 **Security Audit**: Complete security review with local-only execution

### Documentation
- 📖 **Professional README**: Complete rewrite in English with GitHub standards
- 📖 **API Documentation**: Comprehensive tool documentation with examples
- 📖 **Installation Guide**: Step-by-step setup instructions
- 📖 **Troubleshooting**: Common issues and debug commands
- 📖 **Contributing Guide**: Developer setup and contribution guidelines

### Security
- 🔒 **Local Operations**: Zero external network calls or data transmission
- 🔒 **Permission-Based**: Requires explicit macOS accessibility permissions
- 🔒 **Sandboxed Execution**: Operates within macOS security constraints
- 🔒 **No External Dependencies**: Only uses Node.js built-ins and MCP SDK

### Performance
- ⚡ **Response Time**: 100-500ms per operation
- ⚡ **Memory Efficient**: Minimal, stateless server design
- ⚡ **Scalable**: Optimized for personal use (100s-1000s notes)
- ⚡ **Batch Processing**: Up to 50 notes per bulk export operation

## [Unreleased] - Future Enhancements

### Planned Features
- 🚀 **Rich Text Preservation**: Enhanced formatting support
- 🚀 **Attachment Handling**: Images, files, and link management
- 🚀 **Template System**: Pre-defined note structures
- 🚀 **Real-time Sync**: Live updates and change notifications
- 🚀 **Advanced Search**: Regex patterns and tag-based filtering
- 🚀 **Backup Integration**: Automated versioning and recovery

### Workflow Integrations
- 🔗 **Shortcuts App**: Native macOS automation workflows
- 🔗 **Calendar Sync**: Date-based note organization
- 🔗 **Contact Integration**: People-based note tagging
- 🔗 **Location Services**: Geographic note capture

---

### Legend
- 🎉 Major release
- ✨ New feature
- 🔧 Technical improvement
- 📖 Documentation
- 🔒 Security
- ⚡ Performance
- 🐛 Bug fix
- 🚀 Future planned
- 🔗 Integration