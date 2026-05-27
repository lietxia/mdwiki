export function setupModules() {
    var log = $.md.getLogger();
    var activeLinkTriggers = [];
    var registeredScripts = [];
    var linkTriggers = [];

    function ScriptInfo(initial) {
        this.module = undefined;
        this.options = {};
        this.src = "";
        $.extend(this, initial);
    }

    function LinkTrigger(initial) {
        this.trigger = undefined;
        this.module = undefined;
        this.callback = undefined;
        $.extend(this, initial);
    }

    function insertInlineScript(src) {
        var script = document.createElement("script");
        script.type = "text/javascript";
        script.text = src;
        document.body.appendChild(script);
    }

    var licenses = [
        "MIT", "BSD", "GPL", "GPL2", "GPL3", "LGPL", "LGPL2",
        "APACHE2", "PUBLICDOMAIN", "EXCEPTION", "OTHER"
    ];

    function checkLicense(license, module) {
        if ($.inArray(license, licenses) === -1) {
            var availLicenses = JSON.stringify(licenses);
            log.warn("license " + license + " is not known.");
            log.warn("Known licenses:" + availLicenses);
        } else if (license === "OTHER") {
            log.warn(
                "WARNING: Module " + module.name +
                " uses a script with unknown license. This may be a GPL license violation if" +
                " this website is publically available!"
            );
        }
    }

    function loadScript(scriptinfo) {
        var module = scriptinfo.module,
            src = scriptinfo.src,
            options = scriptinfo.options;

        var license = options.license || "OTHER",
            loadstage = options.loadstage || "skel_ready",
            finishstage = options.finishstage || "pregimmick",
            callback = options.callback;

        var loadDone = $.Deferred();

        checkLicense(license, module);
        log.debug(
            "subscribing " + module.name + " to start: " + loadstage + " end in: " + finishstage
        );
        $.md.stage(loadstage).subscribe(function (done) {
            if (src.startsWith("//") || src.startsWith("http")) {
                var script = document.createElement("script");
                script.src = src;
                script.onload = function () {
                    if (callback !== undefined) {
                        callback(done);
                    } else {
                        log.debug("module" + module.name + " script load done: " + src);
                        done();
                    }
                    loadDone.resolve();
                };
                script.onerror = function () {
                    log.error("Failed to load script: " + src);
                    done();
                    loadDone.resolve();
                };
                document.head.appendChild(script);
            } else {
                insertInlineScript(src);
                log.debug("module" + module.name + " script inject done");
                loadDone.resolve();
                done();
            }
        });
        $.md.stage(finishstage).subscribe(function (done) {
            loadDone.done(function () {
                done();
            });
        });
    }

    function findActiveLinkTrigger() {
        var allLinks = Array.from(document.querySelectorAll("a"));
        var gimmickLinks = allLinks.filter(function (a) {
            var text = (a.textContent || "").toLowerCase();
            return text.indexOf("gimmick:") !== -1;
        });
		gimmickLinks.forEach(function (e) {
			var parts = getGimmickLinkParts(e);
			if (parts === null) return;
			if (activeLinkTriggers.indexOf(parts.trigger) === -1) {
                activeLinkTriggers.push(parts.trigger);
            }
        });
        log.debug("Scanning for required gimmick links: " + JSON.stringify(activeLinkTriggers));
    }

    function loadRequiredScripts() {
        activeLinkTriggers.forEach(function (trigger) {
            var module = findModuleByTrigger(trigger);
            if (module === undefined) {
                log.error('Gimmick link: "' + trigger + '" found but no suitable gimmick loaded');
                return;
            }
            var scriptinfo = registeredScripts.filter(function (info) {
                return info.module.name === module.name;
            })[0];
            if (scriptinfo !== undefined) {
                loadScript(scriptinfo);
            }
        });
    }

    function findModuleByTrigger(trigger) {
        var ret;
        linkTriggers.forEach(function (e) {
            if (e.trigger === trigger) {
                ret = e.module;
            }
        });
        return ret;
    }

    function getGimmickLinkParts($link) {
        var link_text = $link.textContent || "";
        if (link_text.match(/gimmick:/i) === null) {
            return null;
        }
        var href = $link.getAttribute("href") || "";
        var r = new RegExp(/gimmick:\s*([^(\s]*)\s*(\(\s*{?(.*)\s*}?\s*\))*/i);
        var matches = r.exec(link_text);
        if (matches === null || matches[1] === undefined) {
			log.error("Error matching a gimmick: " + link_text);
			return null;
        }
        var trigger = matches[1].toLowerCase();
        var args = null;
        if (matches[2] !== undefined) {
            var params = matches[3].toString().trim();
            if (params.charAt(params.length - 1) === "}") {
                params = params.substring(0, params.length - 1);
            }
            try {
                args = JSON.parse("{" + params + "}");
            } catch (err) {
                log.error("error parsing argument of gimmick: " + link_text + " giving error: " + err);
            }
        }
        return { trigger: trigger, options: args, href: href };
    }

    function runGimmicksOnce() {
        $.md.gimmicks.forEach(function (module) {
            if (module.once === undefined) {
                return;
            }
            module.once();
        });
    }

    function subscribeLinkTrigger($link, args, linktrigger) {
        log.debug("Subscribing gimmick " + linktrigger.module.name + " to stage: " + linktrigger.stage);

        $.md.stage(linktrigger.stage).subscribe(function (done) {
            args.options = args.options || {};

            if (!document.contains($link)) {
                log.error("LINK IS NOT IN THE DOM ANYMORE: ");
                console.log($link);
            }

		log.debug("Running gimmick " + linktrigger.module.name);
		linktrigger.callback($link, args.options, args.href, done);
        });
    }

    $.md.registerGimmick = function (module) {
        $.md.gimmicks.push(module);
    };

    $.md.registerScript = function (module, src, options) {
        var scriptinfo = new ScriptInfo({
            module: module,
            src: src,
            options: options
        });
        registeredScripts.push(scriptinfo);
    };

$.md.registerCss = function (module, url, options) {
    var license = options.license,
    stage = options.stage || "skel_ready",
    callback = options.callback;

    checkLicense(license, module);
    $.md.stage(stage).subscribe(function (done) {
        var link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = url;
        link.type = "text/css";
        document.head.appendChild(link);
            if (callback !== undefined) {
                callback(done);
            } else {
                done();
            }
        });
    };

    $.md.prepareLink = function (link, options) {
        options = options || {};
        var ownProtocol = window.location.protocol;

        if (options.forceSSL) return "https://" + link;
        if (options.forceHTTP) return "http://" + link;

        if (ownProtocol === "file:") {
            return "http://" + link;
        }
        return "//" + link;
    };

    $.md.linkGimmick = function (module, trigger, callback, stage) {
        if (stage === undefined) {
            stage = "gimmick";
        }
        var linktrigger = new LinkTrigger({
            trigger: trigger,
            module: module,
            stage: stage,
            callback: callback
        });
        linkTriggers.push(linktrigger);
    };

    $.md.triggerIsActive = function (trigger) {
        return activeLinkTriggers.indexOf(trigger) !== -1;
    };

    $.md.initializeGimmicks = function () {
        findActiveLinkTrigger();
        runGimmicksOnce();
        loadRequiredScripts();
    };

    $.md.registerLinkGimmicks = function () {
        var allLinks = Array.from(document.querySelectorAll("a"));
        var gimmickLinks = allLinks.filter(function (a) {
            var text = (a.textContent || "").toLowerCase();
            return text.indexOf("gimmick:") !== -1;
        });
		gimmickLinks.forEach(function (e) {
			var gimmick_arguments = getGimmickLinkParts(e);
			if (gimmick_arguments === null) return;

			linkTriggers.forEach(function (linktrigger) {
                if (gimmick_arguments.trigger === linktrigger.trigger) {
                    subscribeLinkTrigger(e, gimmick_arguments, linktrigger);
                }
            });
        });
    };
}
