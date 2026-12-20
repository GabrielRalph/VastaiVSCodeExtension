# VastAI for VS Code

Rent GPU servers on [Vast.ai](https://vast.ai) and run your Git repository on them from inside VS Code.

The extension adds a **Vast.ai** panel to the Activity Bar. From there you can:

- see your account balance
- browse GPU offers that match your search filters
- rent an offer with one click
- watch your running instances and reboot or delete them
- push the current repo to an instance, run a script on it, and pull the results back as a Git branch

---

## Contents

- [Requirements](#requirements)
- [Setup](#setup)
- [The Manager panel](#the-manager-panel)
- [Configuration file: `vastai.config.json`](#configuration-file-vastaiconfigjson)
- [Running your repo on an instance](#running-your-repo-on-an-instance)
- [Extension settings](#extension-settings)
- [Development](#development)
- [Project structure](#project-structure)
- [Known issues](#known-issues)

---

## Requirements

- VS Code 1.79.2 or later
- A Vast.ai account with credit, and an API key from the [Vast.ai console](https://cloud.vast.ai/account/)
- An SSH key at `~/.ssh/id_rsa`, with its public key added to your Vast.ai account so instances accept it
- `git`, `ssh`, `ssh-agent` and `sh` on your `PATH` (macOS or Linux; on Windows use WSL or Git Bash)
- A workspace folder that is a Git repository with a `main` branch

## Setup

1. Install the extension (see [Development](#development) to run it from source).
2. Open **Settings**, search for `VastAI`, and paste your key into **VastAI: API Key**.
   Or add it to `settings.json`:

   ```json
   {
     "VastAI.API Key": "your-vast-ai-api-key"
   }
   ```

3. Reload the window (**Developer: Reload Window**). The key is read once when the extension starts.
4. Add a `vastai.config.json` file to the root of your workspace (see [below](#configuration-file-vastaiconfigjson)).
5. Add a `run.sh` script to the root of your repo. This is what runs on the server.
6. Click the **Vast.ai** icon in the Activity Bar to open the Manager.

## The Manager panel

The panel refreshes itself every 5 seconds (offers every 15 seconds) and has three sections.

### Balance

Your current Vast.ai credit.

### Instances

One card for each instance you have rented, showing:

- GPU count and model, CPU architecture, and host reliability
- GPU RAM, memory bandwidth and maximum CUDA version
- Location and upload/download speed
- GPU and disk cost per hour
- How long the instance has been running
- Its state: `starting`, `loading`, `stopped`, `error` or `connected` (SSH port is available)

Each card has three buttons:

| Button | Action |
| --- | --- |
| 🗑 Delete | Destroys the instance. This cannot be undone and any data on it is lost. |
| ⟳ Reboot | Reboots the instance. |
| GitHub icon | Runs your repo on the instance (see [Running your repo on an instance](#running-your-repo-on-an-instance)). |

### Offers

Machines available to rent that match the `search` section of your config. Each card shows the same hardware and price details as an instance card. A green badge means the host is verified; click the badge to copy the offer's full JSON to the clipboard.

Click **⬆** on an offer to rent it with the `creation` settings from your config. Renting starts billing straight away.

## Configuration file: `vastai.config.json`

Put this file in the root of the first workspace folder. It has two sections.

```json
{
  "search": {
    "verified": { "eq": true },
    "rentable": { "eq": true },
    "num_gpus": { "eq": 1 },
    "gpu_name": { "in": ["RTX 4090", "RTX 3090"] },
    "dph_total": { "lte": 0.5 },
    "order": [["dph_total", "asc"]],
    "limit": 20
  },
  "creation": {
    "image": "pytorch/pytorch:latest",
    "disk": 32,
    "runtype": "ssh",
    "label": "my-training-run",
    "env": { "WANDB_MODE": "offline" },
    "onstart": ["apt-get update", "apt-get install -y git"]
  }
}
```

### `search`

The query sent to Vast.ai's offer search (`PUT /search/asks` as the `q` field). It is passed through unchanged, so any filter that Vast.ai's search API accepts works here. If the file or this section is missing, the search runs with no filters.

### `creation`

The settings used when you rent an offer. Only the keys below are sent; anything else is ignored. The section is required to rent an offer.

| Key | Type | Description |
| --- | --- | --- |
| `image` | string | Docker image to run, e.g. `pytorch/pytorch:latest` |
| `template_id` | integer | Vast.ai template ID |
| `template_hash_id` | string | 64-character Vast.ai template hash |
| `disk` | integer | Disk size in GB |
| `runtype` | string | `ssh`, `jupyter` or `args`. Use `ssh` to run your repo on the instance. |
| `env` | object | Environment variables for the container |
| `onstart` | string, array or object | Script run when the instance starts (see below) |
| `label` | string | Label shown for the instance in Vast.ai |
| `image_login` | string | Registry login for private images, in the form `-u USER -p PASSWORD REGISTRY` |
| `price` | number | Bid price per hour, for interruptible instances |
| `target_state` | string | `running` or `stopped` |
| `cancel_unavail` | boolean | Cancel if the machine is no longer available |
| `vm` | boolean | Rent as a VM instead of a container |
| `client_id` | string | Vast.ai client ID |
| `api_key` | string | API key passed to the instance |

`onstart` can be written in three ways:

```jsonc
"onstart": "apt-get update && apt-get install -y git"      // one string
"onstart": ["apt-get update", "apt-get install -y git"]    // lines, joined with newlines
"onstart": { "path": "scripts/onstart.sh" }                // a file, relative to the workspace root
```

The image must have `git` installed, because the run workflow uses Git on the server.

## Running your repo on an instance

When an instance shows as `connected`, click its GitHub button. The extension opens a terminal named after the instance (for example `CN - RTX 4090 [12345678]`) and runs [src/main.sh](src/main.sh), which:

1. Loads `~/.ssh/id_rsa` into `ssh-agent` and checks the SSH connection.
2. On first run, creates a bare repo at `/workspace/<repo-name>` on the server and adds it locally as a remote called `Server`.
3. Checks out a local orphan branch named `<instance-id>-<gpu>-<location>`, commits a snapshot of your working tree to it, and force-pushes it to the server.
4. Clones (first run) or pulls (later runs) a working copy at `/workspace/<repo-name>-working`.
5. Runs `sh ./run.sh` in that working copy. Output streams to the VS Code terminal.
6. Commits everything `run.sh` produced on the server and pushes it back.
7. Pulls the results into your local orphan branch.

When it finishes you are left on the orphan branch with the results. To bring them into `main`, run this in the same terminal:

```sh
merge-server
```

This checks out `main`, merges the orphan branch into it (preferring the server's version of any conflicting file), and deletes the orphan branch.

### Example `run.sh`

```sh
#!/bin/sh
pip install -r requirements.txt
python train.py --epochs 10 --out results/
```

### Before you run

- The snapshot uses `git add .`, so everything not covered by `.gitignore` is sent to the server. Add secrets, datasets and other large files to `.gitignore` first.
- Commit or stash your work on `main` before running, as the script switches branches.
- Anything `run.sh` writes to the repo folder comes back to you, so keep large outputs out of the repo or ignore them.

## Extension settings

| Setting | Description |
| --- | --- |
| `VastAI.API Key` | Your Vast.ai API key. Required. Reload the window after changing it. |

## Development

```sh
cd vastai
npm install
```

Open the `vastai` folder in VS Code and press **F5** to start an Extension Development Host with the extension loaded.

| Command | What it does |
| --- | --- |
| `npm run lint` | Runs ESLint |
| `npm test` | Lints, then runs the tests in `test/` with `@vscode/test-cli` |

To build an installable package:

```sh
npx @vscode/vsce package
code --install-extension vastai-0.0.1.vsix
```

## Project structure

```
vastai/
├── package.json              Extension manifest: views, settings, dependencies
├── media/                    Activity Bar icons
├── src/
│   ├── extension.js          Entry point; registers the sidebar view
│   ├── vast-ai-webview.js    Sidebar provider: serves the webview, relays API calls, opens run terminals
│   ├── vast-ai-api.js        Vast.ai REST client and config parsing
│   ├── utils.js              Reads files from the workspace
│   ├── main.sh               Push, run and pull script used by the run button
│   └── WebView/
│       ├── index.html        Webview page
│       ├── main.js           <vast-ai> element and refresh loop
│       ├── vastui.js         Instance and offer cards
│       ├── vast-ai-sdk.js    Message bridge from the webview to the extension
│       ├── style.css         Panel styles
│       └── SvgPlus/          Small DOM helper library
└── test/
    └── extension.test.js
```

The webview cannot reach the Vast.ai API directly. It sends `vastAPICall` messages to the extension host, which calls `VastAPI` and posts the result back. Only public methods of `VastAPI` can be called this way.

## Known issues

- **API key changes need a reload.** If the key is missing at startup, the panel shows an error and stays empty until you set the key and reload.
- **Fixed SSH key path.** The run script always uses `~/.ssh/id_rsa`.
- **Hard-coded Git identity on the server.** The first run sets a fixed global `user.name` and `user.email` on the server (in [src/main.sh](src/main.sh)), so commits made there carry that identity. Edit the script to use your own.
- **Only the first workspace folder** is used to find `vastai.config.json` and `onstart` files.
- **Branch name is `main`.** `merge-server` assumes your main branch is called `main`.
- **Always active.** The extension activates on VS Code startup (`"activationEvents": ["*"]`).
- **No confirmation on delete or rent.** Both buttons act immediately.

## Release notes

### 0.0.1

First version: Manager sidebar with balance, instances and offers; rent, reboot and delete; run the repo on an instance through Git over SSH.
