import { SvgPlus } from "./SvgPlus/4.js";
import { InstanceList, OfferList } from "./vastui.js";
import * as vastai from "./vast-ai-sdk.js";

class VastAi extends SvgPlus{
  constructor(el = "vast-ai") {
    super(el);

    let userInfo = this.createChild("div", {class: "user-info"});
    userInfo.createChild("div", {content:  "Balance:"});
    this.userCredits = userInfo.createChild("div", {class: " user-credits"});
    this.createChild("div", {class: "spacer"})
    this.instancesList = this.createChild(InstanceList, {class: "instances"}, []);
    this.createChild("div", {class: "spacer"})
    this.offerList = this.createChild(OfferList, {class: "offers"}, []);


    this.startRefreshCycle()
   
  }

  async updateOffers() {
    let res = await vastai.searchOffers();
    this.offers = Array.isArray(res.data) ? res.data : [];
  }
  async updateInstances() {
    let res = await vastai.getInstances();
    this.instances = Array.isArray(res.data) ? res.data : [];
  }
  async updateUserInfo() {
    let res = await vastai.getUserInfo();
    console.log(res);
    if (res && res.data) {
      this.userCredits.textContent = `$${res.data.credit.toFixed(2)}`;
    }
  }

  async startRefreshCycle() {
      let stopped = false;
      let count = 0;
      let cycle = async () => {
          while (!stopped) {
              await Promise.all([
                  (count % 3) === 0 ? await this.updateOffers() : null, // Update offers every 3 cycles
                  this.updateInstances(),                                // Update instances every cycle 
                  this.updateUserInfo()                                  // Update user info every cycle
              ]);
              count++
              await new Promise(resolve => setTimeout(resolve, 5000)); // Wait for 5 seconds before next cycle
          }
      }
      cycle();
      this.stopCycle = () => {
          stopped = true;	
      }
  }

  set offers(offers) {
    this.offerList.value = offers;
  }

  set instances(instances) {
    this.instancesList.value = instances;
  }


  // onDeleteInstance(event) {
  //   const {instance} = event.detail;
  //   vscode.postMessage({
  //     command: "deleteInstance",
  //     instance: instance
  //   });
  //   return new Promise((resolve) => {
  //     this["resolve_delete_" + instance.id] = resolve;
  //   });
  // }

  // onStartInstance(event) {
  //   const {offer} = event.detail;
  //   vscode.postMessage({
  //     command: "startInstance",
  //     offer: offer
  //   });
  // }

  // onRebootInstance(event) {
  //   const {instance} = event.detail;
  //   vscode.postMessage({
  //     command: "rebootInstance",
  //     instance: instance
  //   });
  // }

  // onExecuteInstace(event) {
  //   const {instance} = event.detail;
  //   vscode.postMessage({
  //     command: "executeInstance",
  //     instance: instance
  //   });
  // }

  onconnect() {
    
  }
}

SvgPlus.defineHTMLElement(VastAi);