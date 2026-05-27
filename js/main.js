export function setupMain() {
    var log = $.md.getLogger();

    function init() {
        $.md.stages = [
            $.Stage("init"),
            $.Stage("load"),
            $.Stage("transform"),
            $.Stage("ready"),
            $.Stage("skel_ready"),
            $.Stage("bootstrap"),
            $.Stage("pregimmick"),
            $.Stage("gimmick"),
            $.Stage("postgimmick"),
            $.Stage("all_ready"),
            $.Stage("final_tests")
        ];

        $.md.stage = function (name) {
            var m = $.grep($.md.stages, function (e, i) {
                return e.name === name;
            });
            if (m.length === 0) {
                $.error("A stage by name " + name + " does not exist");
            } else {
                return m[0];
            }
        };
    }
    init();

    function resetStages() {
        var old_stages = $.md.stages;
        $.md.stages = [];
        old_stages.forEach(function (e) {
            $.md.stages.push($.Stage(e.name));
        });
    }

    var publicMethods = {};
    $.md.publicMethods = $.extend({}, $.md.publicMethods, publicMethods);

    function transformMarkdown(markdown) {
        var options = {
            gfm: true,
            tables: true,
            breaks: true
        };
        if ($.md.config.lineBreaks === "original") options.breaks = false;
        else if ($.md.config.lineBreaks === "gfm") options.breaks = true;

        marked.setOptions(options);

        var uglyHtml = marked(markdown);
        return uglyHtml;
    }

    function registerFetchMarkdown() {
        var md = "";

        $.md.stage("init").subscribe(function (done) {
            fetch($.md.mainHref)
                .then(function (response) {
                    if (!response.ok) throw new Error("Not found");
                    return response.text();
                })
                .then(function (data) {
                    md = data;
                    done();
                })
                .catch(function () {
                    var log = $.md.getLogger();
                    log.warn("Could not get " + $.md.mainHref);

                    fetch("404.md")
                        .then(function (response) {
                            if (!response.ok) throw new Error("Not found");
                            return response.text();
                        })
                        .then(function (data) {
                            md = data;
                            done();
                        })
                        .catch(function () {
                            log.fatal("Could not get a user defined 404.md");
                            md = "# Page Not Found";
                            done();
                        });
                });
        });

        $.md.stage("transform").subscribe(function (done) {
            var len = $.md.mainHref.lastIndexOf("/");
            var baseUrl = $.md.mainHref.substring(0, len + 1);
            $.md.baseUrl = baseUrl;
            done();
        });

        $.md.stage("transform").subscribe(function (done) {
            var uglyHtml = transformMarkdown(md);
            var mdContent = document.getElementById("md-content");
            if (mdContent) mdContent.innerHTML = DOMPurify.sanitize(uglyHtml);
            md = "";
            loadExternalIncludes().then(function () {
                done();
            });
        });
    }

    function loadExternalIncludes() {
        return new Promise(function (resolve) {
            function findExternalIncludes() {
                var allLinks = Array.from(document.querySelectorAll("a"));
                return allLinks.filter(function (a) {
                    var href = a.getAttribute("href");
                    var text = a.textContent || "";
                    var isMarkdown = $.md.util.hasMarkdownFileExtension(href);
                    var isInclude = text === "include";
                    var isPreview = text.startsWith("preview:");
                    return (isInclude || isPreview) && isMarkdown;
                });
            }

            function selectPreviewElements(nodes, num_elements) {
                var count = 0;
                var elements = [];
                nodes.forEach(function (node) {
                    if (count < num_elements) {
                        elements.push(node);
                        if (node.nodeType !== 3) count++;
                    }
                });
                return elements;
            }

            var external_links = findExternalIncludes();
            var remaining = external_links.length;

            function checkDone() {
                remaining--;
                if (remaining <= 0) resolve();
            }

            if (external_links.length === 0) {
                resolve();
                return;
            }

            external_links.forEach(function (e) {
            var href = e.getAttribute("href");
            var text = e.textContent || "";

            fetch(href)
                .then(function (response) {
                    if (!response.ok) throw new Error("Not found");
                    return response.text();
                })
                .then(function (data) {
                    var htmlContent = transformMarkdown(data);
      var div = document.createElement("div");
      div.innerHTML = DOMPurify.sanitize(htmlContent);
                    var children = Array.from(div.childNodes);

                    if (text.startsWith("preview:")) {
                        var num_preview_elements =
                            parseInt(text.substring(8), 10) || 3;
                        var preview = selectPreviewElements(
                            children,
                            num_preview_elements
                        );
                        var readMore = document.createElement("a");
                        readMore.href = href;
                        readMore.innerHTML = " ...read more &#10140;";
                        preview.push(readMore);

                        var parentP = e.closest("p");
                        if (parentP) {
                            preview.forEach(function (el) {
                                parentP.parentNode.insertBefore(el, parentP);
                            });
                        }
                        e.remove();
                    } else {
                        var parentP = e.closest("p");
                        if (parentP) {
                            children.forEach(function (el) {
                                parentP.parentNode.insertBefore(el, parentP.nextSibling);
                            });
                        }
                        e.remove();
                    }
                })
                .catch(function () {
                    // Silently fail for external includes
                })
                .finally(function () {
                    checkDone();
                });
        });
    });
    }

    function isSpecialLink(href) {
        if (!href) return false;

        if (href.lastIndexOf("data:") >= 0) return true;
        if (href.startsWith("mailto:")) return true;
        if (href.startsWith("file:")) return true;
  if (href.startsWith("ftp:")) return true;
    return false;
  }

    function processPageLinks(domElement, baseUrl) {
        if (baseUrl === undefined) {
            baseUrl = "";
        }
        var elements = domElement.querySelectorAll("a:not(#md-menu a)");
        elements.forEach(function (a) {
            var attr = a.getAttribute("href");
            if (!attr || attr.length === 0) a.removeAttribute("href");
        });

        var links = domElement.querySelectorAll("a, img");
        links.forEach(function (e) {
            var isImage = false;
            var hrefAttribute = "href";

            if (!e.getAttribute(hrefAttribute)) {
                isImage = true;
                hrefAttribute = "src";
            }
            var href = e.getAttribute(hrefAttribute);

            if (href && href.lastIndexOf("#!") >= 0) return;

            if (isSpecialLink(href)) return;

            if (!isImage && href.startsWith("#") && !href.startsWith("#!")) {
                e.addEventListener("click", function (ev) {
                    ev.preventDefault();
                    $.md.scrollToInPageAnchor(href);
                });
            }

            if (!$.md.util.isRelativeUrl(href)) return;

            if (isImage && !$.md.util.isRelativePath(href)) return;

            if (!isImage && $.md.util.isGimmickLink(e)) return;

            function build_link(url) {
                if ($.md.util.hasMarkdownFileExtension(url)) return "#!" + url;
                else return url;
            }

            var newHref = baseUrl + href;
            if (isImage) e.setAttribute(hrefAttribute, newHref);
            else if ($.md.util.isRelativePath(href))
                e.setAttribute(hrefAttribute, build_link(newHref));
            else e.setAttribute(hrefAttribute, build_link(href));
        });
    }

    var navMD = "";
    var navResolve;
    var navReject;
    $.md.NavigationDfd = new Promise(function (resolve, reject) {
        navResolve = resolve;
        navReject = reject;
    });
    fetch("navigation.md")
        .then(function (response) {
            if (!response.ok) throw new Error("Not found");
            return response.text();
        })
        .then(function (data) {
            navMD = data;
            navResolve();
        })
        .catch(function () {
            navReject();
        });

    function registerBuildNavigation() {
        $.md.stage("init").subscribe(function (done) {
            $.md.NavigationDfd.then(function () {
                done();
            }).catch(function () {
                done();
            });
        });

        $.md.stage("transform").subscribe(function (done) {
            if (navMD === "") {
                var log = $.md.getLogger();
                log.info("no navgiation.md found, not using a navbar");
                done();
                return;
            }

    var navHtml = marked(navMD);
    var div = document.createElement("div");
    div.innerHTML = DOMPurify.sanitize(navHtml);

    var navContent = div;
            var paragraphs = navContent.querySelectorAll("p");
            paragraphs.forEach(function (p) {
                var parent = p.parentNode;
                while (p.firstChild) {
                    parent.insertBefore(p.firstChild, p);
                }
                parent.removeChild(p);
            });

            var mdMenu = document.getElementById("md-menu");
            if (mdMenu) {
                mdMenu.insertAdjacentHTML("beforeend", DOMPurify.sanitize(navContent.innerHTML));
            }
            done();
        });

        $.md.stage("bootstrap").subscribe(function (done) {
            var mdMenu = document.getElementById("md-menu");
            if (mdMenu) processPageLinks(mdMenu);
            done();
        });

        $.md.stage("postgimmick").subscribe(function (done) {
            var mdMenu = document.getElementById("md-menu");
            if (mdMenu) {
                var num_links = mdMenu.querySelectorAll("a").length;
                var brand = mdMenu.querySelector(".navbar-brand");
                var has_header = brand && brand.textContent.trim().length > 0;
                if (!has_header && num_links <= 1) mdMenu.style.display = "none";
            }

            done();
        });
    }

    var configResolve;
    var configReject;
    $.md.ConfigDfd = new Promise(function (resolve, reject) {
        configResolve = resolve;
        configReject = reject;
    });
    fetch("config.json")
        .then(function (response) {
            if (!response.ok) throw new Error("Not found");
            return response.text();
        })
        .then(function (data) {
            try {
                var data_json = JSON.parse(data);
                $.md.config = Object.assign($.md.config, data_json);
                log.info("Found a valid config.json file, using configuration");
            } catch (err) {
                log.error("config.json was not JSON parsable: " + err);
            }
            configResolve();
        })
        .catch(function (err) {
            log.error("unable to retrieve config.json: " + err.message);
            configReject();
        });

    function registerFetchConfig() {
        $.md.stage("init").subscribe(function (done) {
            $.md.ConfigDfd.then(function () {
                done();
            }).catch(function () {
                var log = $.md.getLogger();
                log.info("No config.json found, using default settings");
                done();
            });
        });
    }

    function registerClearContent() {
        $.md.stage("init").subscribe(function (done) {
            var mdAll = document.getElementById("md-all");
            if (mdAll) {
                mdAll.innerHTML = "";
                var skel = document.createElement("div");
                skel.id = "md-body";
                skel.innerHTML = '<div id="md-title"></div><div id="md-menu"></div><div id="md-content"></div>';
                mdAll.insertBefore(skel, mdAll.firstChild);
            }
            done();
        });
    }

    function loadContent(href) {
        if (href.startsWith("/")) {
            href = "/./" + href;
        } else {
            href = "./" + href;
        }
        $.md.mainHref = href;

        registerFetchMarkdown();
        registerClearContent();

        $.md.stage("ready").subscribe(function (done) {
            $.md.initializeGimmicks();
            $.md.registerLinkGimmicks();
            done();
        });

        $.md.gimmicks.forEach(function (module) {
            if (module.load === undefined) {
                return;
            }
            $.md.stage("load").subscribe(function (done) {
                module.load();
                done();
            });
        });

        $.md.stage("ready").subscribe(function (done) {
            $.md("createBasicSkeleton");
            done();
        });

        $.md.stage("bootstrap").subscribe(function (done) {
            $.mdbootstrap("bootstrapify");
            var mdContent = document.getElementById("md-content");
            if (mdContent) processPageLinks(mdContent, $.md.baseUrl);
            done();
        });
        runStages();
    }

    function runStages() {
        $.md.stage("init").done(function () {
            $.md.stage("load").run();
        });
        $.md.stage("load").done(function () {
            $.md.stage("transform").run();
        });
        $.md.stage("transform").done(function () {
            $.md.stage("ready").run();
        });
        $.md.stage("ready").done(function () {
            $.md.stage("skel_ready").run();
        });
        $.md.stage("skel_ready").done(function () {
            $.md.stage("bootstrap").run();
        });
        $.md.stage("bootstrap").done(function () {
            $.md.stage("pregimmick").run();
        });
        $.md.stage("pregimmick").done(function () {
            $.md.stage("gimmick").run();
        });
        $.md.stage("gimmick").done(function () {
            $.md.stage("postgimmick").run();
        });
        $.md.stage("postgimmick").done(function () {
            $.md.stage("all_ready").run();
        });
        $.md.stage("all_ready").done(function () {
            document.documentElement.classList.remove("md-hidden-load");

            if (typeof window.callPhantom === "function") {
                window.callPhantom({});
            }

            $.md.stage("final_tests").run();
        });
        $.md.stage("final_tests").done(function () {
            resetStages();
            var span = document.createElement("span");
            span.id = "start-tests";
            document.body.appendChild(span);
            span.style.display = "none";
        });

        $.md.stage("init").run();
        return;
    }

    function extractHashData() {
        var href;
        if (window.location.hash.startsWith("#!")) {
            href = window.location.hash.substring(2);
        } else {
            href = window.location.hash.substring(1);
        }
  try {
    href = decodeURIComponent(href);
  } catch (e) {
    // Malformed URI sequence, use raw href
  }

  var ex_pos = href.indexOf("#");
        if (ex_pos !== -1) {
            $.md.inPageAnchor = href.substring(ex_pos + 1);
            $.md.mainHref = href.substring(0, ex_pos);
        } else {
            $.md.mainHref = href;
        }
    }

    function appendDefaultFilenameToHash() {
        var newHashString = "";
        var currentHashString = window.location.hash || "";
        if (
            currentHashString === "" ||
            currentHashString === "#" ||
            currentHashString === "#!"
        ) {
            newHashString = "#!index.md";
        } else if (
            currentHashString.startsWith("#!") &&
            currentHashString.endsWith("/")
        ) {
            newHashString = currentHashString + "index.md";
        }
        if (newHashString) window.location.hash = newHashString;
    }

    document.addEventListener("DOMContentLoaded", function () {
        registerFetchConfig();
        registerBuildNavigation();
        extractHashData();

        appendDefaultFilenameToHash();

        window.addEventListener("hashchange", function () {
            window.location.reload(false);
        });

        loadContent($.md.mainHref);
    });
}
