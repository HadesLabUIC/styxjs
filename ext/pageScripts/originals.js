{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	
	XX.ORIGINAL("console.log", console.log);
	XX.ORIGINAL("console.warn", console.warn);
	XX.ORIGINAL("console.error", console.error);

	XX.ORIGINAL("error", Error.prototype.constructor);

	XX.O["Object.getOwnPropertyDescriptor"] = Object.getOwnPropertyDescriptor(Object, "getOwnPropertyDescriptor").value;
	XX.O["Object.defineProperty"] = Object.getOwnPropertyDescriptor(Object, "defineProperty").value;

	XX.ORIGINAL("URL", URL.prototype.constructor);
	XX.ORIGINAL("URL.search_get", Object.getOwnPropertyDescriptor(URL.prototype, 'search').get);
	XX.ORIGINAL("URL.search_set", Object.getOwnPropertyDescriptor(URL.prototype, 'search').set);
	XX.ORIGINAL("URL.href_get", Object.getOwnPropertyDescriptor(URL.prototype, 'href').get);
	XX.ORIGINAL("URL.href_set", Object.getOwnPropertyDescriptor(URL.prototype, 'href').set);
	XX.ORIGINAL("URL.pathname_get", Object.getOwnPropertyDescriptor(URL.prototype, 'pathname').get);
	XX.ORIGINAL("URL.pathname_set", Object.getOwnPropertyDescriptor(URL.prototype, 'pathname').set);

	XX.ORIGINAL("Request.url", Object.getOwnPropertyDescriptor(Request.prototype, "url").get);

	XX.ORIGINAL("JSON.stringify", JSON.stringify);
	XX.ORIGINAL("JSON.parse", JSON.parse);

	XX.ORIGINAL("parseInt", parseInt);
	XX.ORIGINAL("isNaN", isNaN);
	
	XX.ORIGINAL("Set", Set);
	XX.ORIGINAL("Set.add", Object.getOwnPropertyDescriptor(Set.prototype, 'add').value);
	XX.ORIGINAL("Map", Map);
	XX.ORIGINAL("Map.get", Object.getOwnPropertyDescriptor(Map.prototype, 'get').value);
	XX.ORIGINAL("Map.set", Object.getOwnPropertyDescriptor(Map.prototype, 'set').value);

	XX.ORIGINAL("Array", Array);

	XX.ORIGINAL("Array.push", Array.prototype.push);
	XX.ORIGINAL("Array.pop", Array.prototype.pop);
	XX.ORIGINAL("Array.splice", Array.prototype.splice);
	XX.ORIGINAL("Array.slice", Array.prototype.slice);
	XX.ORIGINAL("Array.indexOf", Array.prototype.indexOf);
	XX.ORIGINAL("Array.join", Array.prototype.join);
	XX.ORIGINAL("Array.shift", Array.prototype.shift);
	XX.ORIGINAL("Array.unshift", Array.prototype.unshift);
	XX.ORIGINAL("Array.includes", Array.prototype.includes);
	XX.ORIGINAL("Array.forEach", Array.prototype.forEach);
	XX.ORIGINAL("Array.some", Array.prototype.some);
	XX.ORIGINAL("Array.from", Array.from);

	XX.ORIGINAL("Set.size", Object.getOwnPropertyDescriptor(Set.prototype, 'size').get);

	XX.ORIGINAL("RegExp", RegExp.prototype.constructor);
	XX.ORIGINAL("RegExp.test", RegExp.prototype.test);

	XX.ORIGINAL("btoa", btoa);
	XX.ORIGINAL("atob", atob);
	XX.ORIGINAL("Element.removeAttribute", Element.prototype.removeAttribute);
	XX.ORIGINAL("addEventListener", addEventListener);
	XX.ORIGINAL("Event", Event.prototype.constructor);
	XX.ORIGINAL("CustomEvent", CustomEvent.prototype.constructor);
	XX.ORIGINAL("dispatchEvent", EventTarget.prototype.dispatchEvent);

	XX.ORIGINAL("String.includes", String.prototype.includes);
	XX.ORIGINAL("String.replace", String.prototype.replace);
	XX.ORIGINAL("String.startsWith", String.prototype.startsWith);
	XX.ORIGINAL("String.replaceAll", String.prototype.replaceAll);
	XX.ORIGINAL("String.match", String.prototype.match);
	XX.ORIGINAL("String.matchAll", String.prototype.matchAll);
	XX.ORIGINAL("String.toLowerCase", String.prototype.toLowerCase);
	XX.ORIGINAL("String.trim", String.prototype.trim);
	XX.ORIGINAL("String.split", String.prototype.split);
	XX.ORIGINAL("String.slice", String.prototype.slice);
	XX.ORIGINAL("String.indexOf", String.prototype.indexOf);
	XX.ORIGINAL("String.substring", String.prototype.substring);
	XX.ORIGINAL("String.endsWith", String.prototype.endsWith);
	XX.ORIGINAL("String.startsWith", String.prototype.startsWith);
	XX.ORIGINAL("String.toString", String.prototype.toString);

	XX.ORIGINAL("Performance.now", Performance.prototype.now);

	XX.ORIGINAL("Object.keys", Object.keys);

	XX.ORIGINAL("Crypto.getRandomValues", Crypto.prototype.getRandomValues);

	XX.ORIGINAL("Uint8Array", Uint8Array.prototype.constructor);

	XX.ORIGINAL("Date.now", Date.now);

	XX.ORIGINAL("Node.hasChildNodes", Node.prototype.hasChildNodes);
	XX.ORIGINAL("Node.childNodes", Object.getOwnPropertyDescriptor(Node.prototype, "childNodes").get);
	XX.ORIGINAL("Node.lastChild", Object.getOwnPropertyDescriptor(Node.prototype, 'lastChild').get);
	XX.ORIGINAL("Node.parentNode", Object.getOwnPropertyDescriptor(Node.prototype, 'parentNode').get);
	XX.ORIGINAL("Node.nextSibling", Object.getOwnPropertyDescriptor(Node.prototype, 'nextSibling').get);
	XX.ORIGINAL("Node.nodeType", Object.getOwnPropertyDescriptor(Node.prototype, 'nodeType').get);
	XX.ORIGINAL("Node.isConnected", Object.getOwnPropertyDescriptor(Node.prototype, 'isConnected').get)
	XX.ORIGINAL("Node.contains", Object.getOwnPropertyDescriptor(Node.prototype, "contains").value);

	XX.ORIGINAL("NodeList.length", Object.getOwnPropertyDescriptor(NodeList.prototype, "length").get);

	XX.ORIGINAL("Element.hasAttributes", Element.prototype.hasAttributes);
	XX.ORIGINAL("Element.attributes", Object.getOwnPropertyDescriptor(Element.prototype, "attributes").get);
	XX.ORIGINAL("Element.getAttribute", Element.prototype.getAttribute);
	XX.ORIGINAL("Element.getAttributeNode", Element.prototype.getAttributeNode);
	XX.ORIGINAL("Element.tagName", Object.getOwnPropertyDescriptor(Element.prototype, 'tagName').get)
	XX.ORIGINAL("Element.querySelector", Element.prototype.querySelector)
	XX.ORIGINAL("Element.querySelectorAll", Element.prototype.querySelectorAll)

	XX.ORIGINAL("HTMLScriptElement.integrity", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'integrity').get);
	XX.ORIGINAL("HTMLScriptElement.async", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'async').get);
	XX.ORIGINAL("HTMLScriptElement.defer", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'defer').get);
	XX.ORIGINAL("HTMLScriptElement.src_get", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src').get);
	XX.ORIGINAL("HTMLScriptElement.src_set", Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src').set);


	XX.ORIGINAL("HTMLElement.nonce_get", Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'nonce').get);
	XX.ORIGINAL("HTMLElement.nonce_set", Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'nonce').set);

	XX.ORIGINAL("Attr.name_get", Object.getOwnPropertyDescriptor(Attr.prototype, "name").get);
	XX.ORIGINAL("Attr.ownerElement", Object.getOwnPropertyDescriptor(Attr.prototype, 'ownerElement').get);

	XX.ORIGINAL("DOMParser.parseFromString", DOMParser.prototype.parseFromString);

	XX.ORIGINAL("Document.head", Object.getOwnPropertyDescriptor(Document.prototype, "head").get);
	XX.ORIGINAL("Document.body", Object.getOwnPropertyDescriptor(Document.prototype, "body").get);
	XX.ORIGINAL("Document.currentScript", Object.getOwnPropertyDescriptor(Document.prototype, 'currentScript').get);
	XX.ORIGINAL("Document.scripts", Object.getOwnPropertyDescriptor(Document.prototype, 'scripts').get);
	XX.ORIGINAL("Document.querySelectorAll", Document.prototype.querySelectorAll);
	XX.ORIGINAL("Document.querySelector", Document.prototype.querySelector);

	XX.ORIGINAL("Promise.any", Promise.any);
	XX.ORIGINAL("Promise.then", Promise.prototype.then);
	XX.ORIGINAL("Promise.catch", Promise.prototype.catch);
	XX.ORIGINAL("Promise.finally", Promise.prototype.finally);

	XX.ORIGINAL("MutationRecord.addedNodes", Object.getOwnPropertyDescriptor(MutationRecord.prototype, 'addedNodes').get);
	XX.ORIGINAL("MutationRecord.type", Object.getOwnPropertyDescriptor(MutationRecord.prototype, 'type').get);
	XX.ORIGINAL("MutationRecord.removedNodes", Object.getOwnPropertyDescriptor(MutationRecord.prototype, 'removedNodes').get);
	XX.ORIGINAL("MutationRecord.attributeName", Object.getOwnPropertyDescriptor(MutationRecord.prototype, 'attributeName').get);
	XX.ORIGINAL("MutationRecord.target", Object.getOwnPropertyDescriptor(MutationRecord.prototype, 'target').get);
	XX.ORIGINAL("MutationRecord.oldValue", Object.getOwnPropertyDescriptor(MutationRecord.prototype, 'oldValue').get);

	XX.ORIGINAL("TrustedHTML.toString", TrustedHTML.prototype.toString);
	XX.ORIGINAL("TrustedScript.toString", TrustedScript.prototype.toString);
	XX.ORIGINAL("TrustedScriptURL.toString", TrustedScriptURL.prototype.toString);

	XX.ORIGINAL("XMLHttpRequest.open", XMLHttpRequest.prototype.open);
	XX.ORIGINAL("XMLHttpRequest.send", XMLHttpRequest.prototype.send)
	XX.ORIGINAL("XMLHttpRequest.setRequestHeader", XMLHttpRequest.prototype.setRequestHeader);
	XX.ORIGINAL("XMLHttpRequest.constructor", XMLHttpRequest.prototype.constructor);
	XX.ORIGINAL("XMLHttpRequest.status", Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "status").get);
	XX.ORIGINAL("XMLHttpRequest.responseText", Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseText").get);

	XX.ORIGINAL("fetch", fetch);


	document.currentScript.remove(); // Remove self
}