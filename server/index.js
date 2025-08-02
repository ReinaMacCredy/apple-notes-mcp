#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

function getErrorMessage(error) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return String(error);
}

async function runAppleScript(script) {
  try {
    const { stdout } = await execFileAsync("osascript", ["-e", script], {
      maxBuffer: 50 * 1024 * 1024 // 50MB buffer limit for bulk operations
    });
    return stdout.trim();
  } catch (error) {
    throw new Error(`AppleScript error: ${getErrorMessage(error)}`);
  }
}

const server = new Server(
  {
    name: "Reina-Apple-Notes-MCP",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async (request) => {
  return {
    tools: [
      {
        name: "list_notes",
        description: "List all notes from Apple Notes app with optional filtering",
        inputSchema: {
          type: "object",
          properties: {
            folder: {
              type: "string",
              description: "Optional folder name to filter notes",
            },
            limit: {
              type: "number",
              description: "Maximum number of notes to return (default: 20)",
              default: 20
            },
          },
        },
      },
      {
        name: "search_notes",
        description: "Search notes by title or content",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query to find in note titles or content",
            },
            folder: {
              type: "string",
              description: "Optional folder to search within",
            },
            limit: {
              type: "number",
              description: "Maximum number of results (default: 10)",
              default: 10
            },
          },
          required: ["query"],
        },
      },
      {
        name: "get_note_content",
        description: "Get the content of a specific note by its name",
        inputSchema: {
          type: "object",
          properties: {
            note_name: {
              type: "string",
              description: "Name of the note to retrieve",
            },
            folder: {
              type: "string",
              description: "Optional folder name where the note is located",
            },
          },
          required: ["note_name"],
        },
      },
      {
        name: "add_note",
        description: "Create a new note in Apple Notes",
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Name/title of the new note",
            },
            content: {
              type: "string",
              description: "Content of the new note",
            },
            folder: {
              type: "string",
              description: "Folder to create the note in (default: 'Notes')",
              default: "Notes"
            },
          },
          required: ["name", "content"],
        },
      },
      {
        name: "update_note_content",
        description: "Update the content of an existing note",
        inputSchema: {
          type: "object",
          properties: {
            note_name: {
              type: "string",
              description: "Name of the note to update",
            },
            new_content: {
              type: "string",
              description: "New content for the note",
            },
            folder: {
              type: "string",
              description: "Optional folder name where the note is located",
            },
          },
          required: ["note_name", "new_content"],
        },
      },
      {
        name: "list_folders",
        description: "List all folders in Apple Notes",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "create_folder",
        description: "Create a new folder in Apple Notes",
        inputSchema: {
          type: "object",
          properties: {
            folder_name: {
              type: "string",
              description: "Name of the new folder to create",
            },
          },
          required: ["folder_name"],
        },
      },
      {
        name: "bulk_export",
        description: "Export multiple notes as plain text with metadata",
        inputSchema: {
          type: "object",
          properties: {
            folder: {
              type: "string",
              description: "Optional folder to export from",
            },
            format: {
              type: "string",
              description: "Export format: 'json' or 'markdown'",
              enum: ["json", "markdown"],
              default: "markdown"
            },
            limit: {
              type: "number",
              description: "Maximum number of notes to export (default: 50)",
              default: 50
            },
          },
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  switch (request.params.name) {
    case "list_notes": {
      const folder = request.params.arguments?.folder;
      const limit = Number(request.params.arguments?.limit) || 20;

      let script;
      if (folder) {
        script = `
          tell application "Notes"
            set notesList to {}
            set folderNotes to notes of folder "${folder}"
            set noteCount to 0
            repeat with aNote in folderNotes
              if noteCount < ${limit} then
                set noteInfo to "{\\"name\\":\\"" & (name of aNote as string) & "\\",\\"id\\":\\"" & (id of aNote as string) & "\\",\\"creation_date\\":\\"" & (creation date of aNote as string) & "\\",\\"modification_date\\":\\"" & (modification date of aNote as string) & "\\"}"
                set end of notesList to noteInfo
                set noteCount to noteCount + 1
              else
                exit repeat
              end if
            end repeat
            return "[" & my joinList(notesList, ",") & "]"
          end tell
          
          on joinList(theList, delimiter)
            set AppleScript's text item delimiters to delimiter
            set theString to theList as string
            set AppleScript's text item delimiters to ""
            return theString
          end joinList
        `;
      } else {
        script = `
          tell application "Notes"
            set notesList to {}
            set allNotes to notes
            set noteCount to 0
            repeat with aNote in allNotes
              if noteCount < ${limit} then
                set noteInfo to "{\\"name\\":\\"" & (name of aNote as string) & "\\",\\"id\\":\\"" & (id of aNote as string) & "\\",\\"creation_date\\":\\"" & (creation date of aNote as string) & "\\",\\"modification_date\\":\\"" & (modification date of aNote as string) & "\\"}"
                set end of notesList to noteInfo
                set noteCount to noteCount + 1
              else
                exit repeat
              end if
            end repeat
            return "[" & my joinList(notesList, ",") & "]"
          end tell
          
          on joinList(theList, delimiter)
            set AppleScript's text item delimiters to delimiter
            set theString to theList as string
            set AppleScript's text item delimiters to ""
            return theString
          end joinList
        `;
      }

      try {
        const results = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: results,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to list notes: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "search_notes": {
      const query = String(request.params.arguments?.query);
      const folder = request.params.arguments?.folder;
      const limit = Number(request.params.arguments?.limit) || 10;

      if (!query) {
        throw new Error("Search query is required");
      }

      let script;
      if (folder) {
        script = `
          tell application "Notes"
            set searchResults to {}
            set folderNotes to notes of folder "${folder}"
            set resultCount to 0
            repeat with aNote in folderNotes
              if resultCount < ${limit} then
                set noteName to name of aNote as string
                set noteBody to body of aNote as string
                if (noteName contains "${query}") or (noteBody contains "${query}") then
                  set noteInfo to "{\\"name\\":\\"" & noteName & "\\",\\"id\\":\\"" & (id of aNote as string) & "\\",\\"creation_date\\":\\"" & (creation date of aNote as string) & "\\",\\"modification_date\\":\\"" & (modification date of aNote as string) & "\\"}"
                  set end of searchResults to noteInfo
                  set resultCount to resultCount + 1
                end if
              else
                exit repeat
              end if
            end repeat
            return "[" & my joinList(searchResults, ",") & "]"
          end tell
          
          on joinList(theList, delimiter)
            set AppleScript's text item delimiters to delimiter
            set theString to theList as string
            set AppleScript's text item delimiters to ""
            return theString
          end joinList
        `;
      } else {
        script = `
          tell application "Notes"
            set searchResults to {}
            set allNotes to notes
            set resultCount to 0
            repeat with aNote in allNotes
              if resultCount < ${limit} then
                set noteName to name of aNote as string
                set noteBody to body of aNote as string
                if (noteName contains "${query}") or (noteBody contains "${query}") then
                  set noteInfo to "{\\"name\\":\\"" & noteName & "\\",\\"id\\":\\"" & (id of aNote as string) & "\\",\\"creation_date\\":\\"" & (creation date of aNote as string) & "\\",\\"modification_date\\":\\"" & (modification date of aNote as string) & "\\"}"
                  set end of searchResults to noteInfo
                  set resultCount to resultCount + 1
                end if
              else
                exit repeat
              end if
            end repeat
            return "[" & my joinList(searchResults, ",") & "]"
          end tell
          
          on joinList(theList, delimiter)
            set AppleScript's text item delimiters to delimiter
            set theString to theList as string
            set AppleScript's text item delimiters to ""
            return theString
          end joinList
        `;
      }

      try {
        const results = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: results,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to search notes: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "get_note_content": {
      const noteName = String(request.params.arguments?.note_name);
      const folder = request.params.arguments?.folder;

      if (!noteName) {
        throw new Error("Note name is required");
      }

      let script;
      if (folder) {
        script = `
          tell application "Notes"
            set targetNote to first note of folder "${folder}" whose name is "${noteName}"
            return body of targetNote as string
          end tell
        `;
      } else {
        script = `
          tell application "Notes"
            set targetNote to first note whose name is "${noteName}"
            return body of targetNote as string
          end tell
        `;
      }

      try {
        const content = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: content,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to get note content: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "add_note": {
      const name = String(request.params.arguments?.name);
      const content = String(request.params.arguments?.content);
      const folder = String(request.params.arguments?.folder || "Notes");

      if (!name || !content) {
        throw new Error("Note name and content are required");
      }

      const escapedName = name.replace(/"/g, '\\"').replace(/\\/g, '\\\\');
      const escapedContent = content.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

      const script = `
        tell application "Notes"
          set targetFolder to folder "${folder}"
          set newNote to make new note at targetFolder with properties {name:"${escapedName}", body:"${escapedContent}"}
          return "Note created successfully: " & (name of newNote as string)
        end tell
      `;

      try {
        const result = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: result,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to create note: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "update_note_content": {
      const noteName = String(request.params.arguments?.note_name);
      const newContent = String(request.params.arguments?.new_content);
      const folder = request.params.arguments?.folder;

      if (!noteName || !newContent) {
        throw new Error("Note name and new content are required");
      }

      const escapedContent = newContent.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

      let script;
      if (folder) {
        script = `
          tell application "Notes"
            set targetNote to first note of folder "${folder}" whose name is "${noteName}"
            set body of targetNote to "${escapedContent}"
            return "Note updated successfully: " & (name of targetNote as string)
          end tell
        `;
      } else {
        script = `
          tell application "Notes"
            set targetNote to first note whose name is "${noteName}"
            set body of targetNote to "${escapedContent}"
            return "Note updated successfully: " & (name of targetNote as string)
          end tell
        `;
      }

      try {
        const result = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: result,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to update note: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "list_folders": {
      const script = `
        tell application "Notes"
          set folderList to {}
          repeat with aFolder in folders
            set folderInfo to "{\\"name\\":\\"" & (name of aFolder as string) & "\\",\\"id\\":\\"" & (id of aFolder as string) & "\\"}"
            set end of folderList to folderInfo
          end repeat
          return "[" & my joinList(folderList, ",") & "]"
        end tell
        
        on joinList(theList, delimiter)
          set AppleScript's text item delimiters to delimiter
          set theString to theList as string
          set AppleScript's text item delimiters to ""
          return theString
        end joinList
      `;

      try {
        const results = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: results,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to list folders: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "create_folder": {
      const folderName = String(request.params.arguments?.folder_name);

      if (!folderName) {
        throw new Error("Folder name is required");
      }

      const escapedFolderName = folderName.replace(/"/g, '\\"').replace(/\\/g, '\\\\');

      const script = `
        tell application "Notes"
          set newFolder to make new folder with properties {name:"${escapedFolderName}"}
          return "Folder created successfully: " & (name of newFolder as string)
        end tell
      `;

      try {
        const result = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: result,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to create folder: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    case "bulk_export": {
      const folder = request.params.arguments?.folder;
      const format = String(request.params.arguments?.format || "markdown");
      const limit = Number(request.params.arguments?.limit) || 50;

      let script;
      if (folder) {
        script = `
          tell application "Notes"
            set exportData to {}
            set folderNotes to notes of folder "${folder}"
            set noteCount to 0
            repeat with aNote in folderNotes
              set noteCount to noteCount + 1
              if noteCount > ${limit} then exit repeat
              set noteName to name of aNote as string
              set noteBody to body of aNote as string
              set noteCreated to creation date of aNote as string
              set noteModified to modification date of aNote as string
              
              if "${format}" is "json" then
                set noteData to "{\\"title\\":\\"" & noteName & "\\",\\"content\\":\\"" & noteBody & "\\",\\"created\\":\\"" & noteCreated & "\\",\\"modified\\":\\"" & noteModified & "\\"}"
              else
                set noteData to "# " & noteName & "\\n\\n" & noteBody & "\\n\\n---\\nCreated: " & noteCreated & "\\nModified: " & noteModified & "\\n\\n"
              end if
              
              set end of exportData to noteData
            end repeat
            
            if "${format}" is "json" then
              return "[" & my joinList(exportData, ",") & "]"
            else
              return my joinList(exportData, "")
            end if
          end tell
          
          on joinList(theList, delimiter)
            set AppleScript's text item delimiters to delimiter
            set theString to theList as string
            set AppleScript's text item delimiters to ""
            return theString
          end joinList
        `;
      } else {
        script = `
          tell application "Notes"
            set exportData to {}
            set allNotes to notes
            set noteCount to 0
            repeat with aNote in allNotes
              set noteCount to noteCount + 1
              if noteCount > ${limit} then exit repeat
              set noteName to name of aNote as string
              set noteBody to body of aNote as string
              set noteCreated to creation date of aNote as string
              set noteModified to modification date of aNote as string
              
              if "${format}" is "json" then
                set noteData to "{\\"title\\":\\"" & noteName & "\\",\\"content\\":\\"" & noteBody & "\\",\\"created\\":\\"" & noteCreated & "\\",\\"modified\\":\\"" & noteModified & "\\"}"
              else
                set noteData to "# " & noteName & "\\n\\n" & noteBody & "\\n\\n---\\nCreated: " & noteCreated & "\\nModified: " & noteModified & "\\n\\n"
              end if
              
              set end of exportData to noteData
            end repeat
            
            if "${format}" is "json" then
              return "[" & my joinList(exportData, ",") & "]"
            else
              return my joinList(exportData, "")
            end if
          end tell
          
          on joinList(theList, delimiter)
            set AppleScript's text item delimiters to delimiter
            set theString to theList as string
            set AppleScript's text item delimiters to ""
            return theString
          end joinList
        `;
      }

      try {
        const results = await runAppleScript(script);
        return {
          content: [
            {
              type: "text",
              text: results,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to export notes: ${getErrorMessage(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    default:
      throw new Error("Unknown tool");
  }
});

async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
  } catch (error) {
    console.error("Server error:", error);
    process.exit(1);
  }
}

main();