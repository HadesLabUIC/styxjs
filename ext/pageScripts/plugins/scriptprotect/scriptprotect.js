{
	console.log("--- CUSTOM ScriptProtect OVERRIDE ---");

	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let DOMPurify = window["DOMPurify_"+UXID];

	Object.defineProperty(window, "scriptprotectRecords"+UXID, {
		value: {"sanitized" : [], "blocked" : []},
		writeable: false, enumerable: false
	});

	let stack = () => {return new XX.O["error"]().stack};

	let sanitize = (code, interface, prop) => {
		interface = (interface) ? interface.toString().split(" ")[1].replace("()", "")+"." : "";
		console.log(`SP-sanitized: ${interface}${prop}`);
		window["scriptprotectRecords"+UXID]["sanitized"].push({"api" : `${interface}${prop}`, "script" : XX.CSURL()});
		return DOMPurify.sanitize(code, {SANITIZE_DOM: false});
	}

	let block = function(interface, prop){
		interface = (interface != null) ? interface.toString().split(" ")[1].replace("()", "")+"." : "";
		console.log(`SP-Blocked: ${interface}${prop}`);
		window["scriptprotectRecords"+UXID]["blocked"].push({"api" : `${interface}${prop}`, "script" : XX.CSURL()});
	}

	/** Direct script execution **/
	let wrapJS = function(info){
		let _propertyDescriptor = Object.getOwnPropertyDescriptor(info.interface.prototype, info.prop);
		let _originalProp = (info.func) ? _propertyDescriptor.value : _propertyDescriptor.set;
		let _interceptFunc;
		if(info.script && !info.child) _interceptFunc = function(){if(!XX.I3PC() || !(this instanceof HTMLScriptElement)) return _originalProp.apply(this, arguments); block(info.interface, info.prop);}
		else if(!info.script && info.child) _interceptFunc = function(){if(!XX.I3PC() || !(this.parentNode instanceof HTMLScriptElement)) return _originalProp.apply(this, arguments); block(info.interface, info.prop);}
		else _interceptFunc = function(){if(!XX.I3PC() || (!(this instanceof HTMLScriptElement) && !(this.parentNode instanceof HTMLScriptElement))) return _originalProp.apply(this, arguments); block(info.interface, info.prop);}

		if(info.func) Object.defineProperty(info.interface.prototype, info.prop, {value: _interceptFunc});
		else Object.defineProperty(info.interface.prototype, info.prop, {set: _interceptFunc});
	}

	let jsAPIs = [
		{"interface" : CharacterData, "prop" : "data", "func" : false, "script" : false, "child" : true}, {"interface" : Element, "prop" : "append", "func" : true, "script" : true, "child" : false},
		{"interface" : Element, "prop" : "prepend", "func" : true, "script" : true, "child" : false}, {"interface" : Element, "prop" : "replaceChildren", "func" : true, "script" : true, "child" : false},
		{"interface" : Element, "prop" : "replaceWith", "func" : true, "script" : false, "child" : true}, {"interface" : HTMLElement, "prop" : "innerText", "func" : false, "script" : true, "child" : false},
		{"interface" : HTMLElement, "prop" : "outerText", "func" : false, "script" : false, "child" : true}, {"interface" : HTMLScriptElement, "prop" : "text", "func" : false, "script" : true, "child" : false},
		{"interface" : Node, "prop" : "textContent", "func" : false, "script" : true, "child" : true}, {"interface" : Node, "prop" : "nodeValue", "func" : false, "script" : false, "child" : true},
		{"interface" : Node, "prop" : "appendChild", "func" : true, "script" : true, "child" : false}, {"interface" : Node, "prop" : "insertBefore", "func" : true, "script" : true, "child" : false},
		{"interface" : Node, "prop" : "replaceChild", "func" : true, "script" : true, "child" : false}]
	jsAPIs.map(wrapJS);

	/** javascript: pseudo-URLs **/
	let wrapJSUrls = function(info){
		let _originalProp = Object.getOwnPropertyDescriptor(info.interface.prototype, info.prop).set;
		Object.defineProperty(info.interface.prototype, info.prop, {
			set: function(){
				if(!XX.I3PC() || (!(this instanceof HTMLScriptElement) && !(/^\s*javascript:/i.test(arguments[0])))) return _originalProp.apply(this, arguments);
				block(info.interface, info.prop);
			}
		});

	}
	let jsUrlAPIs = [{"interface" : HTMLAnchorElement, "prop" : "href"}, {"interface" : HTMLIFrameElement, "prop" : "src"}, {"interface" : HTMLScriptElement, "prop" : "src"}]
	jsUrlAPIs.map(wrapJSUrls);


	/** String-to-code **/
	let wrapStringToCode = function(info){
		let _originalFunc = window[info.func];
		window[info.func] = function(){
			if(!XX.I3PC() || (info.string && typeof arguments[0] != "string")) return _originalFunc(...arguments);
			block(null, info.func);
		}
	}

	let stringToCodeAPIs = [{"func" : "eval"}, {"func" : "setTimeout", "string" : true}, {"func" : "setInterval", "string" : true}]
	stringToCodeAPIs.map(wrapStringToCode);

	let oldFunctionProto = Function.prototype; // Bit special handling for Function
	let _Function_constructor = Function.prototype.constructor;
	let _Function_constructor_toString = _Function_constructor.toString();
	Function = function(){
		if(!XX.I3PC()) return _Function_constructor(...arguments);
		block(null, "Function");
	}
	oldFunctionProto.constructor = Function;
	Function.prototype = oldFunctionProto;

	
	/** Event handlers **/
	let _attrValue_set = Object.getOwnPropertyDescriptor(Attr.prototype, "value").set;Object.defineProperty(Attr.prototype, "value", {
		set: function(){
			let attrName = this.name.toLowerCase();
			if(XX.I3PC() && this.ownerElement instanceof HTMLIFrameElement && attrName == "srcdoc") arguments[0] = sanitize(arguments[0], Attr, "set");
			if(XX.I3PC() && ((this.ownerElement instanceof HTMLAnchorElement && attrName == "href" && /^\s*javascript:/i.test(arguments[0])) || (this.ownerElement instanceof HTMLIFrameElement && attrName == "src" && /^\s*javascript:/i.test(arguments[0])) || (this.ownerElement instanceof HTMLScriptElement && attrName == "src") || attrName.startsWith("on"))) block(Attr, "value", this.name);
			else return _attrValue_set.apply(this, arguments);
		}
	});

	let _setAttribute = Element.prototype.setAttribute;
	Element.prototype.setAttribute = function(){
		arguments[0] = arguments[0].toLowerCase();
		if(XX.I3PC() && this instanceof HTMLIFrameElement && arguments[0] == "srcdoc") arguments[1] = sanitize(arguments[1], elemEnd, "setAttribute");
		if(XX.I3PC() && ((this instanceof HTMLAnchorElement && arguments[0] == "href" && /^\s*javascript:/i.test(arguments[1])) || (this instanceof HTMLIFrameElement && arguments[0] == "src" && /^\s*javascript:/i.test(arguments[1])) || (this instanceof HTMLScriptElement && arguments[0] == "src") || arguments[0].startsWith("on"))) block(Element, "setAttribute", arguments[0]);
		else return _setAttribute.apply(this, arguments);
	}

	let _setAttributeNode = Element.prototype.setAttributeNode;
	Element.prototype.setAttributeNode = function(){
		let attrName = arguments[0].name.toLowerCase().trim();
		let attrValue = arguments[0].value;
		if(XX.I3PC() && this instanceof HTMLIFrameElement && attrName == "srcdoc") arguments[0].value = sanitize(arguments[0].value. Element, "setAttributeNode");
		if(XX.I3PC() && ((this instanceof HTMLAnchorElement && attrName == "href" && /^\s*javascript:/i.test(attrValue)) || (this instanceof HTMLIFrameElement && attrName == "src" && /^\s*javascript:/i.test(attrValue)) || (this instanceof HTMLScriptElement && attrName == "src") || attrName.startsWith("on"))) block(Element, "setAttributeNode", attrName);
		else return _setAttributeNode.apply(this, arguments);
	}


	/** Markup injcetions **/
	let wrapMarkup = function(info){
		let _propertyDescriptor = Object.getOwnPropertyDescriptor(info.interface.prototype, info.prop);
		let _originalProp = (info.func) ? _propertyDescriptor.value : _propertyDescriptor.set;
		let _interceptFunc = function(){
			if(XX.I3PC()) arguments[+!!info.codePosition] = sanitize(arguments[+!!info.codePosition], info.interface, info.prop);
			return _originalProp.apply(this, arguments);
		}

		if(info.func) Object.defineProperty(info.interface.prototype, info.prop, {value: _interceptFunc});
		else Object.defineProperty(info.interface.prototype, info.prop, {set: _interceptFunc});
	}

	markupsAPIs = [{"interface" : Document, "prop" : "write", "func" : true}, {"interface" : Document, "prop" : "writeln", "func" : true},
		{"interface" : Element, "prop" : "innerHTML", "func" : false}, {"interface" : Element, "prop" : "outerHTML", "func" : false},
		{"interface" : Element, "prop" : "insertAdjacentHTML", "func" : true, "codePosition" : 1}, {"interface" : HTMLIFrameElement, "prop" : "srcdoc", "func" : false},
		{"interface" : Range, "prop" : "createContextualFragment", "func" : true}
	]
	markupsAPIs.map(wrapMarkup);

	document.currentScript.remove(); // Remove self
}