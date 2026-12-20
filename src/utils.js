import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";

export function openFile(filePath) {
    const workspaceFolders = vscode.workspace.workspaceFolders;

    if (!workspaceFolders) {
        console.error("No workspace folder is open.");
    } else {
        const workspacePath = workspaceFolders[0].uri.fsPath;

        // Construct full path to vastai.config
        const configPath = path.join(workspacePath, filePath);

        // Check if file exists
        if (fs.existsSync(configPath)) {
            return fs.readFileSync(configPath, 'utf-8');
        } else {
            throw new Error(`File not found: ${filePath}`);
        }
    }
}

export function openJSONFile(filePath) {
    const text = openFile(filePath);
    try {
        const json = JSON.parse(text);
        return json;
    } catch (error) {
        throw new Error(`Error parsing ${filePath} JSON.\n\t${error.message}`);
    }
}

