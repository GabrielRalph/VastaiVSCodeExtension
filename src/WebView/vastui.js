import { SvgPlus } from "./SvgPlus/4.js";
import * as vastai from "./vast-ai-sdk.js";


class StartInstanceEvent extends CustomEvent {
  constructor(offer) {
    super("start-instance", {
      detail: {
        offer
      },
      bubbles: true,
      composed: true
    });
  }
}
class InstanceEvent extends CustomEvent {
    constructor(type, instance) {
        super(type + "-instance", {
            detail: {
                instance
            },
            bubbles: true,
            composed: true
        });
    }
}

const gitplay = `<svg id="Layer_1" xmlns="http://www.w3.org/2000/svg" style="min-height: 1.5em; max-height: 1.5em; max-width: 1.5em; min-width: 1.5em;" viewBox="0 0 817.35 817.35"><path fill = "white" d="M305.89,751.42l-.37-68.98c-128.64,23.68-161.92-31.36-172.16-60.16-5.76-14.72-30.72-60.16-52.48-72.32-17.92-9.6-43.52-33.28-.64-33.92,40.32-.64,69.12,37.12,78.72,52.48,46.08,77.44,119.68,55.68,149.12,42.24,4.48-33.28,17.92-55.68,32.64-68.48-113.92-12.8-232.96-56.96-232.96-252.8,0-55.68,19.84-101.76,52.48-137.6-5.12-12.8-23.04-65.28,5.12-135.68,0,0,42.88-13.44,140.8,52.48,40.96-11.52,84.48-17.28,128-17.28s87.04,5.76,128,17.28c97.92-66.56,140.8-52.48,140.8-52.48,28.16,70.4,10.24,122.88,5.12,135.68,32.64,35.84,52.48,81.28,52.48,137.6,0,196.48-119.68,240-233.6,252.8,18.56,16,34.56,46.72,34.56,94.72l-.44,114.35c-.11,28.23-23.02,51.05-51.25,51.05h-152.7c-28.2,0-51.1-22.78-51.25-50.97Z" /></svg>`
const trash = `<svg width="1.3em" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg" style="min-height: 1.5em; max-height: 1.5em; max-width: 1.5em; min-width: 1.5em;"><path d="M5.83301 18.4134C5.37467 18.4134 4.98231 18.2502 4.65592 17.9238C4.32954 17.5974 4.16634 17.2051 4.16634  16.7467V5.91341C3.93023 5.91341 3.73231 5.83355 3.57259 5.67383C3.41287 5.51411 3.33301 5.31619 3.33301 5.08008C3.33301  4.84397 3.41287 4.64605 3.57259 4.48633C3.73231 4.32661 3.93023 4.24674 4.16634 4.24674H7.49967C7.49967 4.01063 7.57954  2.97938 7.73926 2.81966C7.89898 2.65994 8.0969 2.58008 8.33301 2.58008H11.6663C11.9025 2.58008 12.1004 2.65994 12.2601  2.81966C12.4198 2.97938 12.4997 4.01063 12.4997 4.24674H15.833C16.0691 4.24674 16.267 4.32661 16.4268 4.48633C16.5865  4.64605 16.6663 4.84397 16.6663 5.08008C16.6663 5.31619 16.5865 5.51411 16.4268 5.67383C16.267 5.83355 16.0691 5.91341  15.833 5.91341V16.7467C15.833 17.2051 15.6698 17.5974 15.3434 17.9238C15.017 18.2502 14.6247 18.4134 14.1663 18.4134H5.83301Z M8.33301 15.0801C8.56912 15.0801 8.76704 15.0002 8.92676 14.8405C9.08648 14.6808 9.16634 14.4829 9.16634 14.2467V8.41341C9.16634  8.1773 9.08648 7.97938 8.92676 7.81966C8.76704 7.65994 8.56912 7.58008 8.33301 7.58008C8.0969 7.58008 7.89898 7.65994 7.73926  7.81966C7.57954 7.97938 7.49967 8.1773 7.49967 8.41341V14.2467C7.49967 14.4829 7.57954 14.6808 7.73926 14.8405C7.89898 15.0002  8.0969 15.0801 8.33301 15.0801Z M11.6663 15.0801C11.9025 15.0801 12.1004 15.0002 12.2601 14.8405C12.4198 14.6808 12.4997 14.4829  12.4997 14.2467V8.41341C12.4997 8.1773 12.4198 7.97938 12.2601 7.81966C12.1004 7.65994 11.9025 7.58008 11.6663 7.58008C11.4302  7.58008 11.2323 7.65994 11.0726 7.81966C10.9129 7.97938 10.833 8.1773 10.833 8.41341V14.2467C10.833 14.4829 10.9129 14.6808  11.0726 14.8405C11.2323 15.0002 11.4302 15.0801 11.6663 15.0801Z" fill="currentColor"></path></svg>`
const reboot = `<svg width="1em" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="min-height: 1.5em; max-height: 1.5em; max-width: 1.5em; min-width: 1.5em;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.66662 1.33268C8.66662 0.964492 8.36814 0.666016 7.99995 0.666016C7.63176 0.666016 7.33329 0.964492 7.33329 1.33268V7.99935C7.33329 8.36754 7.63176 8.66602 7.99995 8.66602C8.36814 8.66602 8.66662 8.36754 8.66662 7.99935V1.33268ZM2.32716 5.16058L0.938965 4.14794L4.8277 3.01707L4.9384 7.06539L3.40828 5.94922C3.10223 6.46574 2.88394 7.033 2.76564 7.62812C2.55999 8.66264 2.66571 9.73491 3.06943 10.7093C3.47315 11.6838 4.15673 12.5166 5.03376 13.1026C5.91078 13.6885 6.94186 14.0013 7.99662 14.0013C9.05138 14.0013 10.0825 13.6885 10.9595 13.1026C11.8365 12.5166 12.5201 11.6838 12.9238 10.7093C13.3275 9.73491 13.4332 8.66264 13.2276 7.62812C13.022 6.5936 12.5142 5.64329 11.7685 4.89734C11.5082 4.63695 11.5082 4.21484 11.7686 3.95453C12.029 3.69423 12.4511 3.6943 12.7114 3.95469C13.6436 4.88712 14.2783 6.07501 14.5353 7.36816C14.7924 8.66131 14.6603 10.0016 14.1556 11.2197C13.651 12.4377 12.7965 13.4788 11.7002 14.2112C10.6039 14.9437 9.31507 15.3346 7.99662 15.3346C6.67817 15.3346 5.38932 14.9437 4.29304 14.2112C3.19676 13.4788 2.34228 12.4377 1.83763 11.2197C1.33298 10.0016 1.20083 8.66131 1.45789 7.36816C1.61413 6.58217 1.9099 5.83507 2.32716 5.16058Z" fill="currentColor"></path></svg>`
const play = `<svg width="1em" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg" style="min-height: 1.5em; max-height: 1.5em; max-width: 1.5em; min-width: 1.5em;"><path d="M3.15234 17.0632V3.09562C3.15234 2.71326 3.2873 2.39274 3.5572 2.13408C3.82711 1.87542 4.142 1.74609  4.50187 1.74609C4.61433 1.74609 4.73242 1.76296 4.85612 1.7967C4.97983 1.83044 5.09791 1.88105 5.21037  1.94852L16.209 8.93233C16.4115 9.06728 16.5633 9.23597 16.6645 9.4384C16.7657 9.64083 16.8163 9.85451 16.8163  10.0794C16.8163 10.3043 16.7657 10.518 16.6645 10.7205C16.5633 10.9229 16.4115 11.0916 16.209 11.2265L5.21037  18.2103C5.09791 18.2778 4.97983 18.3284 4.85612 18.3622C4.73242 18.3959 4.61433 18.4128 4.50187 18.4128C4.142  18.4128 3.82711 18.2834 3.5572 18.0248C3.2873 17.7661 3.15234 17.4456 3.15234 17.0632Z" fill="currentColor"></path></svg>`

class VerificationBadge extends SvgPlus {
    constructor(m) {
        super("svg");
        this.props = {
            viewBox: "0 0 24 24",
            style: {
                width: "1em",
                height: "1em",
            },
            events: {
                click: () => {window.navigator.clipboard.writeText(JSON.stringify(m, null, 2));}
            }
        }
        this.isVerified = m.verification === "verified";
        this.createChild("path", {
            d: 'M8.4619 23L6.47143 19.6476L2.7 18.8095L3.06667 14.9333L0.5 12L3.06667 9.06667L2.7 5.19048L6.47143 4.35238L8.4619 1L12.0238 2.51905L15.5857 1L17.5762 4.35238L21.3476 5.19048L20.981 9.06667L23.5476 12L20.981 14.9333L21.3476 18.8095L17.5762 19.6476L15.5857 23L12.0238 21.481L8.4619 23ZM9.35238 20.3286L12.0238 19.1762L14.7476 20.3286L16.2143 17.8143L19.0952 17.1333L18.8333 14.2L20.7714 12L18.8333 9.74762L19.0952 6.81429L16.2143 6.18571L14.6952 3.67143L12.0238 4.82381L9.3 3.67143L7.83333 6.18571L4.95238 6.81429L5.21429 9.74762L3.27619 12L5.21429 14.2L4.95238 17.1857L7.83333 17.8143L9.35238 20.3286ZM10.9238 15.719L16.8429 9.8L15.3762 8.28095L10.9238 12.7333L8.67143 10.5333L7.20476 12L10.9238 15.719Z',
            fill: this.isVerified ? "rgba(33, 209, 57, 1)" : "rgba(73, 73, 73, 1)",
        });
        this.class = "verification-badge";
    }
}


class Details extends SvgPlus {
    constructor(m) {
        super("div");
        this.class = "col details";
        
        
        let titleRow = this.createChild("div", {class: "row-space"});
        let left1 = titleRow.createChild("div", {class: "row"});
        const {num_gpus, gpu_name, cpu_arch, reliability2} = m;
        const gpu_mult = num_gpus > 1 ? num_gpus + "x " : ""
        const title = `${gpu_mult}${gpu_name}`;
        let mainTitle = left1.createChild("h1", {class: "row", style: {"gap": "0.3em", "white-space": "nowrap"}});
        mainTitle.createChild(VerificationBadge, {}, m);
        mainTitle.createChild("span", {content: title});

        // Add CPU architecture 
        left1.createChild("h3", {
            class: "emb",
            content: cpu_arch,
        });

        // Add reliability percentage
        left1.createChild("h3", {
            class: "emb reliability",
            style: {
                "--reliability": m.reliability2 || 0,
            },
            content: (reliability2 * 100).toFixed(1)+ "%",
        });

        this.right1 = titleRow.createChild("div", {class: "row align-right"});

        let subDetails = this.createChild("div", {class: "row-space"});
        let left2 = subDetails.createChild("div", {class: "row"});
        let right2 = subDetails.createChild("div", {class: "row"});
        
        let gpuStats = left2.createChild("div", {class: "col"});
        gpuStats.createChild("div", {
            content: `GPU RAM: <b>${(m.gpu_ram / 1000).toFixed(0)}</b> GB<br/>BW: <b>${m.gpu_mem_bw.toFixed(0)}</b> GB/s`,
        });
        gpuStats.createChild("h3", {
            content: `Max CUDA: ${m.cuda_max_good}`,
        });

        let internet = left2.createChild("div", {class: "col"});
        internet.createChild("h3", {
            content: m.geolocation,
        });
        internet.createChild("div", {
            content: `⬆${m.inet_up}Mbps<br/>⬇${m.inet_down}Mbps`
        });

        let prices = right2.createChild("div", {class: "col align-right"});
        prices.createChild("h2", {
            content: `GPU: $${m.search.gpuCostPerHour.toFixed(4)}/hr`,
        });
        prices.createChild("h2", {
            content: `Disk: $${m.search.diskHour.toFixed(4)}/hr`,
        });
    }
}

const stops = {
    "stopping": "stopped",
    "stopped": "stopped",
}


function getState({cur_state, actual_status, status_msg, public_ipaddr, ports}) {
    let ip = public_ipaddr
    let port = null;
    if (ports && ports["22/tcp"]) {
        port = ports["22/tcp"][0].HostPort;
    }


    let state1 = cur_state || "starting";
    let state2 = actual_status || "starting";
    let msg = status_msg || "";
    
    let s1 = actual_status === state1 ? state2 : `${state1}/${state2}`;
    if (state1 in stops || state2 in stops) {
        s1 = "stopped";
    } else if (state1 === "loading" || state2 === "loading") {
        s1 = "loading";
    } else if (state1 === "starting" || state2 === "starting") {
        s1 = "starting";
    } else if (msg.startsWith("Error")) {
        s1 = "error";
    }

    if (ip && port) {
        s1 = "connected";
    }

    return [s1, msg, ip, port];
}
export class InstanceIcon extends SvgPlus {
    constructor(m) {
        super("instance-icon");
        this.value = m;
    }

    set value(m) {
        let start = m.start_date ? new Date(m.start_date * 1000) : new Date();
        let duration = (new Date().getTime() - start.getTime()) / 1000; // in seconds
      
        let [state, msg, ip, port] = getState(m);

        this.toggleAttribute("connected", ip && port);
        this.setAttribute("state", state);

        this.innerHTML = "";
        let details = this.createChild(Details, {}, m);
        details.right1.createChild("h3", {
            class: "emb time",
            content: `${(duration/60).toFixed(1)}mins`,
        });
    
        let rowsp = this.createChild("div", {class: "row-space"});
        rowsp.createChild("h1", {
            content: state, 
            style: {
                color: msg.startsWith("Error") ? "rgba(149, 0, 0, 1)" : null
            }
        });

        let r12 = rowsp.createChild("div", {class: "row icons"});
        [[trash, "delete"], [reboot, "reboot"], [gitplay, "execute"]].forEach(([icon, name]) => {
            r12.createChild("div", {
                class: "btn i-btn",
                name: name,
                content: icon,
                events: {
                    click: async () => {
                        this.toggleAttribute("loading", true);
                        await vastai[name + "Instance"](name == "execute" ? m : m.id)
                        this.toggleAttribute("loading", false);
                    }
                }
            })
        });

        if (msg) {
            this.createChild("div", {
                class: "ip",
                content: msg
            });
        }

       
    }

}

export class OfferIcon extends SvgPlus {
  constructor(m) {
    super("offer-icon");
    this.value = m;
  }

  set value(m) {
    this.innerHTML = "";
    this.createChild(Details, {}, m);
    let r2 = this.createChild("div", {class: "row-stretch"});
    r2.createChild("div", {
        class: "btn",
        events: {
            click: this.rent.bind(this),
        },
    }).createChild("h1", {content: "⬆"})
    this.offer = m;
    this.setAttribute("offer-id", m.id);
  }


  async rent() {
    this.toggleAttribute("loading", true);
    await vastai.createInstance(this.offer.id);
    this.toggleAttribute("loading", false);
  }
}

export class InstanceList extends SvgPlus {
    constructor(instances) {
        super("instance-list");
        this.value = instances;
    }           

    set value(instances) {
        this.innerHTML = "<h1>Instances (0)</h1>";
        if (Array.isArray(instances) && instances.length > 0) {
            instances.forEach(i => this.createChild(InstanceIcon, {}, i));
        } else {
            instances = [];
        }
        this.instances = instances;
    }
}
            
export class OfferList extends SvgPlus {
    constructor(offers) {
        super("offer-list");
        this.value = offers;
    }

    set value(offers) {
        this.innerHTML = "";
        if (Array.isArray(offers) && offers.length > 0) {
            offers.forEach(o => this.createChild(OfferIcon, {}, o));
        } else {
            offers = [];
        }
        this.offers = offers;
    }

    get value() {
        return this.offers;
    }
}