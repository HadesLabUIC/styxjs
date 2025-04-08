# StyxJS
Robust &amp; real-time third-party script attribution

## Run

Tested with Google Chrome 122.0.6261.94.

Load extension:
* Launch a Chrome instance
* Go to `chrome://extensions/`
* Click "Load Unpacked"
* Select the `./ext` dir
* Interact with the extension's popup to enable a plugin
* Browse

## Creating plugins
* Create new directory under `./ext/pageScripts/plugins/` named after the plugin (e.g., "sugarcoat")
* `cd` into the directory
* Create `config.json` file with the following structure:
```
{  
      "plugin" : "plugin_name",
      "rewrites" : {
        "global_entry" : "< entry JS code for dynamic scripts >",
        "global_exit" : "< exit JS code for dynamic scripts >",
        "func_entry" : "< entry JS code for dynamic scripts' funcs >",
        "func_exit" : "< exit JS code for dynamic scripts' funcs >"
      },
      "pageScripts" : ["plugin.js", "overrides.js", ...],  // Array of page scripts to be injected (in that order) in each document
      "filters" : {
        "capture" : {
          "scripts" : [  // Array of regex-based filter rules for capturing specific 3P scripts (and their inclusions). If omitted, capture all 3P scripts
            "https://example\\.com/tracker\\.js",
            "/targetScript\\.js\\?ver=.*"
          ],
          "1p" : true  // Apply filters to and capture 1P-hosted scripts too
        },
        "whitelist" : ["example.com"]  // Array of 1P domains to whitelist
      }
}
```
* Populate plugin directory with page scripts
* Add the new plugin's name in `./ext/popup.js` (`plugins` array)
* Select the plugin from StyxJS' popup to activate it
