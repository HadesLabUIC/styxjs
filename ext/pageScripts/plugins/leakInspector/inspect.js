{
	console.log("--- CUSTOM LeakInspector OVERRIDE ---");
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];
	let fathom = window["fathom"+UXID];
	const {element: clickedElement, ruleset, rule, dom, type, score, out, utils} = fathom;

	/** Kudos to leak-inspector and Firefox' Fathom! **/
	let isUsernameField = function(e){
		const expr = /user.name|username|display.name|displayname|user.id|userid|screen.name|screenname|benutzername|benutzer.name|nickname|profile.name|profilename/i;
		let autocomplete = _autocomplete.apply(e);
		if(autocomplete && autocomplete == "username") return true;

		if(XX.O["RegExp.test"].apply(expr, [XX.O["Element.getAttribute"].apply(e, ["id"])]) ||
		   XX.O["RegExp.test"].apply(expr, [XX.O["Element.getAttribute"].apply(e, ["name"])]) ||
		   XX.O["RegExp.test"].apply(expr, [XX.O["Element.getAttribute"].apply(e, ["className"])])) return true;

		let placeholder = XX.O["Element.getAttribute"].apply(e, ["placeholder"]);
		if(placeholder && XX.O["RegExp.test"].apply(expr, [placeholder])) return true;

		let labels = _labels.apply(e);
		if(labels && labels.length){
			if(XX.O["RegExp.test"].apply(expr, [XX.O["Node.textContent_get"].apply(labels[0])])) return true;
		}

		return false;
	}

	let isEmailField = function(e){
		let doc = document;
		if(window.top !== window.self){
			try{doc = window.top.document;}
			catch(err){}
		}
		let detectedInputs = email_detector_ruleset.against(doc).get("email");
		for(let input of detectedInputs){
			if(input.element == e) return e;
		}
	}

	/**
	 * Return the number of occurrences of a string or regex in another
	 * string.
	 */
	let numRegexMatches = function(regex, string) {
	    if (string === null) {
	        return 0;
	    }
	    return (string.match(regex) || []).length;  // Optimization: split() benchmarks faster.
	}

	/**
	 * Returns true if at least one attribute of `element` (from a given list of
	 * attributes `attrs`) match `regex`. Use a regex that matches the entire line
	 * to test only exact matches.
	 */
	let attrsMatch = function(element, attrs, regex) {
	    let result = false;
	    for (const attr of attrs) {
	        result = result || regex.test(element.getAttribute(attr));
	    }
	    return result;
	}

	/**
	 * Tries to find a <label> element in the form containing `element` and return
	 * the number of matches for the given regex in its inner text.
	 */
	let labelForInputMatches = function(element, regex) {
	    // First check for labels correctly associated with the <input> element
	    for (const label of Array.from(element.labels)) {
	        const numFound = numRegexMatches(regex, label.innerText);
	        if (numFound > 0) return true;
	    }

	    // Then check for a common mistake found in the training set: using the
	    // <input>'s `name` attribute instead of its `id` to associate with a label
	    const form = element.form;
	    if (element.name.length > 0 && form !== null) { // look at nearby elements in general, not just in parent form?
	        for (const label of Array.from(form.getElementsByTagName("label"))) {
	            if (label.htmlFor.length > 0 && (label.htmlFor === element.name)) {
	                const numFound = numRegexMatches(regex, label.innerText);
	                if (numFound > 0) return true;
	            }
	        }
	    }
	    return false;
	}

	const emailRegex = /email|e-mail/gi;
	const emailRegexMatchLine = /^(email|e-mail)$/i;
	const email_detector_ruleset = ruleset([
	        // Inputs that could be email fields:
	        rule(dom("input[type=text],input[type=\"\"],input:not([type])"), type("email")),

	        // Look for exact matches of "email"-like keywords in some attributes of the <input>
	        rule(
	            type("email"),
	            score(fnode => attrsMatch(fnode.element, ["id", "name", "autocomplete"], emailRegexMatchLine)),
	            {name: "inputAttrsMatchEmailExactly"}
	        ),

	        // Count matches of "email"-like keywords in some attributes of the <input>
	        rule(
	            type("email"),
	            score(fnode => attrsMatch(fnode.element, ["placeholder", "aria-label"], emailRegex)),
	            {name: "inputPlaceholderMatchesEmail"}
	        ),

	        // If there's a corresponding <label> for this input, count its inner text matches for "email"-like keywords
	        rule(
	            type("email"),
	            score(fnode => labelForInputMatches(fnode.element, emailRegex)),
	            {name: "labelForInputMatchesEmail"}
	        ),

	        rule(type("email"), out("email")),
	    ],
	    new Map([
	        ["inputAttrsMatchEmailExactly", 9.416913986206055],
	        ["inputPlaceholderMatchesEmail", 6.740292072296143],
	        ["labelForInputMatchesEmail", 10.197700500488281],
	    ]),
	    [["email", -3.907843589782715]]
	);

	/* Our plugin basically starts here */
	let _autocomplete = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "autocomplete").get;
	XX.ORIGINAL("HTMLInputElement.autocomplete_get", _autocomplete);
	let _labels = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "labels").get;
	XX.ORIGINAL("HTMLInputElement.labels_get", _labels);

	let piiFieldTypes = ["email", "password", "tel"];
	let piiAutocompleteTypes = ["name", "username", "email", "new-password", "current-password", "one-time-code", "street-address", "shipping", "billing", "address-line1", "address-line2",
								"address-line3", "address-level4", "address-level3", "address-level2", "address-level1", "postal-code", "cc-name", "cc-family-name", "cc-number", "cc-exp", 
								"cc-exp-month", "cc-exp-year", "cc-csc", "cc-type", "transaction-amount", "bday", "tel", "tel-national", "tel-local", "impp", "photo", "webauthn"];

	let isPII = function(e){
		let type = XX.O["Element.getAttribute"].apply(e, ["type"]);
		if(XX.O["Array.includes"].apply(piiFieldTypes, [type])) return piiFieldTypes[XX.O["Array.indexOf"].apply(piiFieldTypes, [type])];
		
		let autocomplete = _autocomplete.apply(e);
		if(XX.O["Array.includes"].apply(piiAutocompleteTypes, [autocomplete])) return piiAutocompleteTypes[XX.O["Array.indexOf"].apply(piiAutocompleteTypes, [autocomplete])];

		if(isUsernameField(e)) return "username";
		if(isEmailField(e)) return "email";
	}

	var piiInputElements = new XX.O["Map"]();

	let warnHighlight = function(e, offendingScript){
		XX.O["Element.setAttribute"].apply(e, ["style", "border-image: linear-gradient(#e36464, #be0000) 10; border-width: 8px; border-style: solid"]);
		let currentTitle = XX.O["Element.getAttribute"].apply(e, ["title"]);
		let title = `Attempted sniff by: ${offendingScript}`;
		if(currentTitle) title = currentTitle + '\n' + title;
		 
		XX.O["Element.setAttribute"].apply(e, ["title", title]);
	}

	let _value_get = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").get;
	XX.ORIGINAL("HTMLInputElement.value_get", _value_get);
	Object.defineProperty(HTMLInputElement.prototype, "value", {
		get: function(){
			if(XX.I3PC()){
				let pii = XX.O["Map.get"].apply(piiInputElements, [this]);
				if(!pii) pii = isPII(this);

				if(pii){
					XX.O["Map.set"].apply(piiInputElements, [this, pii])
					XX.warn(`Sniff attempt by: ${XX.CSURL()} (${pii})`);
					warnHighlight(this, XX.CSURL());
					return "denied";
				}
			}
			return _value_get.apply(this);
		}, configurable: true, enumerable: true
	});
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").get, _value_get);

	let _inputEvent_data_get = Object.getOwnPropertyDescriptor(InputEvent.prototype, "data").get;
	XX.ORIGINAL("InputEvent.data_get", _inputEvent_data_get);
	let _event_srcElement_get = Object.getOwnPropertyDescriptor(Event.prototype, "srcElement").get;
	XX.ORIGINAL("Event.srcElement_get", _event_srcElement_get);
	let _event_target_get = Object.getOwnPropertyDescriptor(Event.prototype, "target").get;
	XX.ORIGINAL("Event.target_get", _event_target_get);


	Object.defineProperty(InputEvent.prototype, "data", {
		get : function(){
			let target = _event_target_get.apply(this);
			if(XX.I3PC()){
				let pii = XX.O["Map.get"].apply(piiInputElements, [target]);
				if(!pii) pii = isPII(target);

				if(pii){
					XX.O["Map.set"].apply(piiInputElements, [target, pii])
					XX.warn(`Sniff attempt by: ${XX.CSURL()} through key logging (${pii})`);
					warnHighlight(target, XX.CSURL());
					return "0";
				}
			}
			return _inputEvent_data_get.apply(this);
		}, configurable: true, enumerable: true
	})
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(InputEvent.prototype, "data").get, _inputEvent_data_get);

	document.currentScript.remove(); // Remove self
}