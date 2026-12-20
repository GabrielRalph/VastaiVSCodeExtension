#!/bin/bash

# ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ #
# ~~~~~~~~~~~~~~~~~~~~~~~~ Git server bash ~~~~~~~~~~~~~~~~~~~~~~~~ #
# ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ #
#
# This script can be used to run any script on 
# a remote server. The script uses ssh and git remotes to share files
# and run commands remotly. Once this script runs the working repo will
# be pushed to the server, the run script executed and finaly all 
# changes will be commited and pushed back to the local repo.
#
# ~~~~~~~~~~~~~~~~~~~~~~~~~~ How to use ~~~~~~~~~~~~~~~~~~~~~~~~~~~ #
# 1 - Create a git repository with all files needed for your script
# 2 - Create a script called "run.sh" in the repository. This script
#     will be run on the server from the directory of the repository.
# 3 - Create another script in the repo called "config.sh". In this script
#      you must  define the following variables:
#           REMOTE_USER: your SSH username e.g. "root"
#           REMOTE_PORT: your SSH port e.g. 1234
#           REMOTE_HOST: your Server address e.g. "123.12.34.567" 
#
# 4 - Insure your server is live (this script will check if it isn't)
# 5 - Run this script from within the repository.


# Computed variables
ROMOTE_USER=${REMOTE_USER:-root}
REPO_NAME=${PWD##*/}
REPO_NAME=${REPO_NAME:-/}
REMOTE_REPO_PATH="/workspace/$REPO_NAME"
REMOTE_REPO_WORK_PATH="/workspace/$REPO_NAME-working"
FULL_BRANCH="main"                   # The full branch with full history
ORPHAN_BRANCH=${ORPHAN_BRANCH:-server-sync}          # >>> Branch we use for server work


# Colorful logger / error
Red='0;31'
Pink='38;2;255;185;230'
NC='0m'
log () { printf "\n\033[${Pink}m************ $1 ************\033[${NC}\n\n"; }
error () { printf "\n\033[${Red}m************ $1 ************\033[${NC}\n\n"; }

# Add ssh agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_rsa

# Check repo exists
if [ ! -d "./.git" ]; then
    error "Error: No Git repository found."
    exit 1
else
    log "Server run for repo ${REPO_NAME}"
fi

# SSH connection
log "Checking Connection"
ssh -q -p $REMOTE_PORT $REMOTE_USER@$REMOTE_HOST "[ -d \"$REMOTE_REPO_WORK_PATH/.git\" ]"
SSH_STATUS=$?
if [ $SSH_STATUS -eq 255 ]; then
    error "Failed to connect to server $REMOTE_USER@$REMOTE_HOST:$REMOTE_PORT"
    exit 1
elif [ $SSH_STATUS -gt 0 ]; then
    log "Remote git setup $REMOTE_REPO_PATH"
    ssh -p $REMOTE_PORT $REMOTE_USER@$REMOTE_HOST "git config --global user.name gltralph && git config --global user.email gltralph@gmial.com && git config --global init.defaultBranch $ORPHAN_BRANCH && mkdir -p $REMOTE_REPO_PATH && cd $REMOTE_REPO_PATH && git init --bare"
fi

# Ensure remote points to correct server repo
REMOTE_URL="ssh://$REMOTE_USER@$REMOTE_HOST:$REMOTE_PORT/$REMOTE_REPO_PATH"
if [ "$(git config --get remote.Server.url)" != $REMOTE_URL ]; then
    log "Adding remote 'Server'"
    git remote remove Server > /dev/null 2>&1
    git remote add Server "$REMOTE_URL"
fi

# >>> Create/update orphan branch for server
if git show-ref --verify --quiet "refs/heads/$ORPHAN_BRANCH"; then
    log "Switching to existing orphan branch $ORPHAN_BRANCH"
    git checkout "$ORPHAN_BRANCH"
else
    log "Creating orphan branch $ORPHAN_BRANCH"
    git checkout --orphan "$ORPHAN_BRANCH"
    git reset
fi
git add .
git commit -m "server snapshot"
git push -u Server "$ORPHAN_BRANCH" -f


# Setup server working copy
if [ $SSH_STATUS -gt 0 ]; then
    log "Creating working copy repo $REMOTE_REPO_WORK_PATH"
    ssh -p $REMOTE_PORT $REMOTE_USER@$REMOTE_HOST "cd $REMOTE_REPO_PATH && git symbolic-ref HEAD refs/heads/$ORPHAN_BRANCH && git clone $REMOTE_REPO_PATH $REMOTE_REPO_WORK_PATH"
else
    log "Pulling repo $REMOTE_REPO_WORK_PATH"
    ssh -p $REMOTE_PORT $REMOTE_USER@$REMOTE_HOST "cd $REMOTE_REPO_WORK_PATH && git config pull.rebase false && git pull --allow-unrelated-histories"
fi

# Run remote script
log "Running 'run.sh' script on the remote server"
ssh -p $REMOTE_PORT $REMOTE_USER@$REMOTE_HOST "cd $REMOTE_REPO_WORK_PATH && sh ./run.sh"

# Push results back from server orphan branch
log "Pushing remote changes"
ssh -p $REMOTE_PORT $REMOTE_USER@$REMOTE_HOST "cd $REMOTE_REPO_WORK_PATH && git add . && git commit -m 'run process' && git push origin $ORPHAN_BRANCH"

# >>> Pull results into local orphan branch
log "Pulling remote orphan branch changes"
git checkout "$ORPHAN_BRANCH"
git pull Server "$ORPHAN_BRANCH"

log "Remote run complete"
log "Merge $ORPHAN_BRANCH using merge-server"