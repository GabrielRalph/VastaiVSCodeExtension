import fetch from "node-fetch";
import { openFile, openJSONFile } from "./utils.js";

const API_BASE = "https://console.vast.ai/api/v0";
const CloseCountries = [
  "AU", "NZ", "PG", "FJ", "SB", "VU", "NC", "PF", "ID", "TL", "MY", "PH", "SG",
  "JP", "KR", "CN", "HK", "TW", "TH", "VN", "KH", "LA", "MM", "BD",
]
const runTypes = {
  "ssh": "SSH",
  "jupyter": "Jupyter",
  "args": "ARGS",
}
const Parsers = {
  "template_id": (value) => {
    value = parseInt(value)
    if (isNaN(value)) {
      throw new Error("Invalid template_id: " + value);
    }
    return value;
  },
  "template_hash_id": (value) => {
    if (typeof value !== "string" || value.length !== 64) {
      throw new Error("Invalid template_hash_id: " + value);
    }
    return value;
  },
  "image": (value) => {
    if (typeof value !== "string") {
      throw new Error("Invalid image: " + value);
    }   
    return value;
  },
  "disk": (value) => {
    value = parseInt(value);
    if (isNaN(value) || value < 0) {
      throw new Error("Invalid disk size: " + value);
    }
    return value;
  },
  "env": (value) => {
    if (typeof value !== "object" || !value) {
      throw new Error("Invalid extra_env: " + value);
    }
    return value;
  },
  "runtype": (value => {
    if (typeof value !== "string") {
      throw new Error("Invalid runtype: " + value);
    }
    return runTypes[value];
  }),
  "onstart": (value) => {
    if (typeof value !== "string") {
      throw new Error("Invalid onstart script: " + value);
    }
    return value;
  },
  "label": (value) => {
    if (typeof value !== "string" || value.length === 0) {
      throw new Error("Invalid label: " + value);
    }
    return value;
  },
  "image_login": (value) => {
    if (typeof value !== "string" || !value.startsWith("-u ")) {
      throw new Error("Invalid image_login: " + value);
    }
    return value;
  },
  "price": (value) => {
    value = parseFloat(value);
    if (isNaN(value) || value < 0) {
      throw new Error("Invalid price: " + value);
    }
    return value;
  },
  "target_state": (value) => {
    if (!( value === "running" ||  value === "stopped")) {
      throw new Error("Invalid target_state: " + value);
    }
    return value;
  },
  "cancel_unavail": (value) => {
    if (typeof value !== "boolean") {
      throw new Error("Invalid cancel_unavail: " + value);
    }
    return value;
  },
  "vm": (value) => {
    if (typeof value !== "boolean") {
      throw new Error("Invalid vm: " + value);
    }
    return value;
  },
  "client_id": (value) => {
    if (typeof value !== "string" || value.length === 0) {
      throw new Error("Invalid client_id: " + value);
    }
    return value;   
  },
  "api_key": (value) => {
    if (typeof value !== "string" || value.length === 0) {
      throw new Error("Invalid api_key: " + value);
    }
    return value;   
  }
}


class ResponseError extends Error {
  constructor(responseData, response) {
    super(responseData.error + ", " + responseData.msg);
    this.responseData = responseData;
    this.response = response;
  }
}


export class VastAPI {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  get headers() {
    const myHeaders = new Headers();
    myHeaders.append("Accept", "application/json");
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("Authorization", "Bearer " + this.apiKey);
    return myHeaders;
  }

  _opt(data, mode) {
    const opt = {
      method: mode.toUpperCase(),
      headers: this.headers,
      redirect: 'follow',
    };
    if (data !== null && typeof data === 'object') {
      const raw = JSON.stringify(data);
      opt.body = raw;
    }
    return opt;
  }

  async _request(mode, endPoint, data = null) {
    let responseData = {};
    try {
      const response = await fetch(`${API_BASE}/${endPoint}`, this._opt(data, mode));
      responseData = await response.json();
      if (responseData.error) {
        throw new ResponseError(responseData, response);
      }      
    } catch (error) {
      console.log(`%cError fetching data from '${endPoint}': ${error.message}`, "color: red; font-weight: 600;");
      throw error;
    }
    return responseData;
  }

  async _put(endPoint, data = null) {
    return await this._request("put", endPoint, data);
  }

  async _get(endPoint) {
    return await this._request("get", endPoint);
  }

  get creationConfig() {  
    const configPath = "vastai.config.json";
    const allConfig = openJSONFile(configPath);
    if (typeof allConfig.creation === 'object' && allConfig.creation !== null) {
        const config = allConfig.creation;
        if (config.onstart && typeof config.onstart.path === 'string') {
            config.onstart = openFile(config.onstart.path);
        } else if (Array.isArray(config.onstart)) {
            config.onstart = config.onstart.join("\n");		
        }
    } else {
        throw new Error(`Invalid creation config in ${configPath}`);
    }
    return VastAPI.parseInstanceConfig(allConfig.creation);
  }

  get searchConfig() {
    try {
      const configPath = "vastai.config.json";
      const allConfig = openJSONFile(configPath);
      if (typeof allConfig.search === 'object' && allConfig.search !== null) {
          return allConfig.search;
      }
    } catch (e) {}
    return {};
  }

  async searchOffers(searchData) {
    if (!searchData) {
      searchData = this.searchConfig;
    }
      
    const data = await this._put("search/asks", {
      "q": searchData || {},
    });
    return data.offers || [];
  }

  async getUserInfo() {
    const data = await this._get('users/current');
    return data || {};
  }

  async getInstances() {
    const data = await this._get('instances');
    return data.instances || [];
  }

  async createInstance(id, creationData) {
    if (!creationData) {
      creationData = this.creationConfig;
    }
    const data = {} = await this._put("asks/"+id, creationData);
    return data || {};
  }

  async deleteInstance(id) {
    const data = await this._request("delete", "instances/" + id);
    return data || {};
  }

  async rebootInstance(id) {
    const data = await this._put("instances/reboot/" + id);
    return data || {};
  }



  static parseInstanceConfig(config) {
    const parsedConfig = {};
    for (const key in Parsers) {
      if (key in config) {
        parsedConfig[key] = Parsers[key](config[key]);
      }
    }
    return parsedConfig;
  }
}