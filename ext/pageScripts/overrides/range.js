{
	let UXID = document.currentScript.id; // Extract (secret) unique run id from self's `id`
	let XX = window["xx"+UXID];

	let _createContextualFragment = Range.prototype.createContextualFragment;
	XX.ORIGINAL("Range.createContextualFragment", _createContextualFragment);
	Range.prototype.createContextualFragment = function(){
		if(XX.I3PC()){
			if(xxDEBUG) XX.log("Overriden Range.createContextualFragment");
			let activeFrame = XX.getActiveFrame();
			XX.setInclusionMethod("Range.createContextualFragment");

			try{
				let originalArgument = arguments[0];
				let result = XX.rewriteMarkup(originalArgument, true);
				let rewritten = result.markup;
				let CSPListeners = result.CSPListeners;
				let docfrag = _createContextualFragment.apply(this, [rewritten]);
				XX.addCSPListeners(CSPListeners, docfrag);
				return docfrag;
			}catch(err){XX.error(err)}
			finally{
				XX.resetInclusionMethod("Range.createContextualFragment");
				XX.setActiveFrame(activeFrame);
			}
		}
		return _createContextualFragment.apply(this, arguments);
	}
	XX.PATCHSTR(Object.getOwnPropertyDescriptor(Range.prototype, "createContextualFragment").value, _createContextualFragment);
	XX.OVERRIDE("Range.createContextualFragment", Range.prototype.createContextualFragment);

	XX.O["Element.remove"].apply(document.currentScript); // Remove self
}