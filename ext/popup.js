let getDomainName = function(url, subdomain) {
    subdomain = subdomain || false;
    url = url.replace(/(https?:\/\/)?(www.)?/i, '');
    if(!subdomain) {
        url = url.split(".");
        url = url.slice(url.length - 2).join(".");
    }

    if(url.indexOf("/") !== -1) return url.split("/")[0];
    return url;
}

function clearCache(){
	chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
	  let activeTab = tabs[0];
	  let activeTabUrl = new URL(activeTab.url);
	  let activeTabDomain = getDomainName(activeTabUrl.host);
	  chrome.storage.local.remove([activeTabDomain], () => {
	  	console.log("Cleared cache for " + activeTabDomain);
	  });
	});
}

let plugins = ["sugarcoat", "scriptprotect", "leakInspector", "cookies"]
let select = document.getElementById("plugins");
for(let plugin of plugins){
	let option = document.createElement("option");
	option.setAttribute("id", plugin);
	option.setAttribute("value", plugin);
	option.innerText = plugin;
	select.appendChild(option);
}

select.addEventListener("change", () => {
	let plugin = select.options[select.selectedIndex].value;
	chrome.storage.local.set({["activePlugin"] : plugin}, function(result){
		console.log("Set active plugin to: " + plugin);
	});
})

chrome.storage.local.get("activePlugin", function(items){
    if(items && items["activePlugin"]){
    	opts = select.options;
    	for(let i = 0; i < opts.length; i++){
    		if(opts[i].value != items["activePlugin"]) continue;
        	select.selectedIndex = i;
    	}
    }
})

document.getElementById("clearCache").onclick = clearCache;