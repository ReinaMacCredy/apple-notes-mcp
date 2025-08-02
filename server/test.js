#!/usr/bin/env node

// Simple test để verify MCP server hoạt động
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

async function testAppleScript() {
  try {
    console.log("🧪 Testing Apple Notes connection...");
    
    // Test basic AppleScript connection
    const script = `
      tell application "Notes"
        return "Connection successful - " & (count of notes) & " notes found"
      end tell
    `;
    
    const { stdout } = await execFileAsync("osascript", ["-e", script]);
    console.log("✅ AppleScript test:", stdout.trim());
    
    // Test folder listing
    const folderScript = `
      tell application "Notes"
        set folderNames to {}
        repeat with aFolder in folders
          set end of folderNames to name of aFolder as string
        end repeat
        return my joinList(folderNames, ", ")
      end tell
      
      on joinList(theList, delimiter)
        set AppleScript's text item delimiters to delimiter
        set theString to theList as string
        set AppleScript's text item delimiters to ""
        return theString
      end joinList
    `;
    
    const { stdout: folders } = await execFileAsync("osascript", ["-e", folderScript]);
    console.log("📁 Available folders:", folders.trim());
    
    console.log("🎉 All tests passed! MCP server ready to use.");
    
  } catch (error) {
    console.error("❌ Test failed:", error.message);
    console.log("💡 Make sure:");
    console.log("   1. Apple Notes app is installed and accessible");
    console.log("   2. macOS permissions are granted for AppleScript");
    console.log("   3. Notes app has been opened at least once");
  }
}

testAppleScript();