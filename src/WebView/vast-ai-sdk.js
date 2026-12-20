
const vscode = acquireVsCodeApi();

const resolvers = {}

window.addEventListener("message", (event) => {
    try {
        const {data, type} = event.data;
        if (type in resolvers) {
            const resolve = resolvers[type];
            delete resolvers[type];
            resolve(data);
        }
    } catch (error) {
        console.error("Error processing message:", error);
    }
});

async function makeCall(method, parameters) {
    if (typeof method !== 'string' || method.length === 0) {
        throw new Error("Invalid method name.");
    }
    let result = await new Promise((resolve) => {
        const resolveID = "resolve_" + method + "_" + (new Date()).getTime() + "_" + Math.round(Math.random() * 100000).toString(36);
        resolvers[resolveID] = resolve;
        vscode.postMessage({
            command: "vastAPICall",
            method,
            parameters,
            resolveID
        });
    });
    return result;
}

export async function getInstances() {
    return await makeCall("getInstances");
}

export async function searchOffers() {
    return await makeCall("searchOffers");
}

export async function createInstance(offerID) {
    return await makeCall("createInstance", [offerID]);
}

export async function deleteInstance(instanceID) {
    return await makeCall("deleteInstance", [instanceID]);
}

export async function rebootInstance(instanceID) {
    return await makeCall("rebootInstance", [instanceID]);
}

export function executeInstance(instance) {
    if (typeof instance === 'object' && instance !== null) {
        vscode.postMessage({
            command: "executeInstance",
            instance
        });
    }
    return null;
}

export async function getUserInfo() {
    return await makeCall("getUserInfo");
}