#!/usr/bin/env node

// Demo script để test all enhanced features
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

async function runAppleScript(script) {
  try {
    const { stdout } = await execFileAsync("osascript", ["-e", script]);
    return stdout.trim();
  } catch (error) {
    throw new Error(`AppleScript error: ${error.message}`);
  }
}

async function demoEnhancedFeatures() {
  console.log("🎯 Apple Notes MCP Server - Enhanced Features Demo\n");
  
  try {
    // 1. List folders
    console.log("📁 Available Folders:");
    const folderScript = `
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
    
    const folders = await runAppleScript(folderScript);
    console.log(folders);
    console.log("");
    
    // 2. Search functionality demo
    console.log("🔍 Search Demo (searching for 'note'):");
    const searchScript = `
      tell application "Notes"
        set searchResults to {}
        set allNotes to notes
        set resultCount to 0
        repeat with aNote in allNotes
          if resultCount < 3 then
            set noteName to name of aNote as string
            if (noteName contains "note") or (noteName contains "Note") then
              set noteInfo to "{\\"name\\":\\"" & noteName & "\\",\\"creation_date\\":\\"" & (creation date of aNote as string) & "\\"}"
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
    
    const searchResults = await runAppleScript(searchScript);
    console.log(searchResults);
    console.log("");
    
    // 3. Note count by folder
    console.log("📊 Note Statistics:");
    const statsScript = `
      tell application "Notes"
        set stats to {}
        repeat with aFolder in folders
          set folderName to name of aFolder as string
          set noteCount to count of notes of aFolder
          set stat to "{\\"folder\\":\\"" & folderName & "\\",\\"count\\":" & noteCount & "}"
          set end of stats to stat
        end repeat
        return "[" & my joinList(stats, ",") & "]"
      end tell
      
      on joinList(theList, delimiter)
        set AppleScript's text item delimiters to delimiter
        set theString to theList as string
        set AppleScript's text item delimiters to ""
        return theString
      end joinList
    `;
    
    const stats = await runAppleScript(statsScript);
    console.log(stats);
    console.log("");
    
    console.log("✅ All enhanced features working correctly!");
    console.log("🚀 Ready to use với Claude MCP integration!");
    
  } catch (error) {
    console.error("❌ Demo failed:", error.message);
  }
}

demoEnhancedFeatures();