import * as vscode from "vscode";
import { VastAiSidebarProvider } from "./vast-ai-webview.js";

export function activate(context) {
    console.log("Vast.ai extension activated");
    const provider = new VastAiSidebarProvider(context);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider("vastAiSidebar", provider)
    );

}

export function deactivate() {
    // Clean up if necessary
}