import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";
import { VastAPI } from "./vast-ai-api.js";


export class VastAiSidebarProvider {
    constructor(context) {
        this.context = context;
        const apiKey = vscode.workspace.getConfiguration("VastAI").get("API Key") || "";
        if (!apiKey) {
            vscode.window.showErrorMessage("Please set your Vast.ai API key in settings.");
            return;
        }
        this.api = new VastAPI(apiKey);
        this.vastTerminals = {};
        vscode.window.onDidCloseTerminal(t => {
            if (t === this.vastTerminal) {
                this.vastTerminal = null;
            }
        });
    }


    async vastAPICall(args) {
        // Check for non-null object
        if (typeof args === 'object' && args !== null) {
            const {api} = this;
            const result = {}
            // Validate method existence and enforce privacy
            if (
                'method' in args && typeof args.method === 'string' &&
                args.method in api && api[args.method] instanceof Function &&
                args.method[0] !== '_'
            ) {
                // Parameters must be provided as an array
                const params = Array.isArray(args.parameters) ? args.parameters : [];
                try {
                    console.log(`%cVast API Call: ${args.method}`, "color: white; font-weight: 600; background-color: #007acc; padding: 2px 4px; border-radius: 4px;");
                    let response = await api[args.method](...params);
                    result.data = response;
                } catch (error) {
                    result.error = error;
                }
            } else {
                // Handle invalid method calls
                if (!('method' in args && typeof args.method === 'string')) {
                    result.error = new Error(`Vast API method must be a string, got ${typeof args.method}`);
                } else if (!(args.method in api && api[args.method] instanceof Function)) {
                    result.error = new Error(`Vast API method '${args.method}' is not a valid function.`);
                } else if (args.method[0] === '_') {
                    result.error = new Error(`Vast API method '${args.method}' is private`);
                } else {
                    result.error = new Error("Invalid Vast API call parameters.");
                }
            }
            // Handle api call errors
            if (result.error) {
                console.error(`%cVast API Error: ${result.error.message}`, "color: red; font-weight: 600;");
                vscode.window.showErrorMessage(`Vast API Error: ${result.error.message}`);
            }
            
            // Send back the results if resolveID is provided
            if (typeof args.resolveID === 'string' && this.panel) {
                const resolveID = args.resolveID;
                this.panel.webview.postMessage({ type: resolveID, data: result });
            }
        }
    }
   

    executeInstance(msg) {
        const {context} = this;

        const {instance} = msg;
        const ip = instance.public_ipaddr
        let port = null;
        if (instance.ports && instance.ports["22/tcp"]) {
            port = instance.ports["22/tcp"][0].HostPort;
        }
        let locationCode = instance.geolocation.split(',')[1].trim();
        let displayName = `${locationCode} - ${instance.gpu_name} [${instance.id}]`;
        let branchName = `${instance.id}-${instance.gpu_name}-${locationCode}`;
        branchName = branchName.replace(/[^a-zA-Z0-9-_]/g, '')
        let terminal = vscode.window.terminals.find(t => t.name === displayName)
        if (!terminal) {
            terminal = vscode.window.createTerminal(displayName);
        }

        // Use the webview's URI to load the script
        const scriptUri = path.join(context.extensionPath, 'src', 'main.sh');

        // Show the terminal so the user can see it
        terminal.show();
        
        terminal.sendText(`export ORPHAN_BRANCH="${branchName}"`);
        terminal.sendText(`merge-server() { echo "Merging server branch into main..."; git checkout "main" && git merge --allow-unrelated-histories $ORPHAN_BRANCH -X theirs -m "Merge server results into main" && git branch -D $ORPHAN_BRANCH }`);
        terminal.sendText(`export REMOTE_USER="root"`);
        terminal.sendText(`export REMOTE_PORT=${port}`);
        terminal.sendText(`export REMOTE_HOST="${ip}"`);
        // Execute the script in the terminal
        terminal.sendText(`sh ${scriptUri}`);


    }

    resolveWebviewView(webviewView) {
        this.panel = webviewView;
        webviewView.webview.options = {
            enableScripts: true
        };

        webviewView.webview.html = this.getHtml();

        webviewView.webview.onDidReceiveMessage(async (msg) => {
            // console.log('recevied msg', msg);
            if (msg.command in this && this[msg.command] instanceof Function) {
                this[msg.command](msg);
            }
        });
    }

    getHtml() {
        const {context, panel} = this;

        // Use the webview's URI to load the script
        const htmlPath = path.join(context.extensionPath, 'src', 'WebView', 'index.html');

        let html = fs.readFileSync(htmlPath, 'utf8')
        for (let match of html.matchAll(/{{([-\w.]+)}}/g)) {
            const key = match[1];
            const scriptUri = panel.webview.asWebviewUri(
                vscode.Uri.joinPath(context.extensionUri, "src", "WebView", key)
            );
            html = html.replace(`{{${key}}}`, scriptUri.toString());
        }

        return html
    }
}