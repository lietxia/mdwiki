export function setupBasicSkeleton() {
    var dom = null;

    function initDom() {
        dom = $.md.util.dom;
    }

    var publicMethods = {
        createBasicSkeleton: function () {
            initDom();
            setPageTitle();
            wrapParagraphText();
            linkImagesToSelf();
            groupImages();
            removeBreaks();
            addInpageAnchors();

            $.md.stage("all_ready").subscribe(function (done) {
                if ($.md.inPageAnchor !== "") {
                    $.md.util.wait(500).then(function () {
                        $.md.scrollToInPageAnchor($.md.inPageAnchor);
                    });
                }
                done();
            });
            return;
        }
    };
    $.md.publicMethods = $.extend({}, $.md.publicMethods, publicMethods);

    function setPageTitle() {
        var pageTitle;
        if ($.md.config.title) {
            document.querySelector("title").textContent = $.md.config.title;
        }

        var mdContent = document.getElementById("md-content");
        if (mdContent) {
            pageTitle = mdContent.querySelector("h1");
        }

        if (pageTitle && dom.toptext(pageTitle).trim().length > 0) {
            var mdTitle = document.getElementById("md-title");
            if (mdTitle) {
                mdTitle.insertBefore(pageTitle, mdTitle.firstChild);
            }
        } else if (pageTitle) {
            var el = document.getElementById("md-title");
            if (el) {
                el.parentNode.removeChild(el);
            }
        }
    }

    function wrapParagraphText() {
        var mdContent = document.getElementById("md-content");
        if (!mdContent) return;

        var paragraphs = mdContent.querySelectorAll("p");
        for (var i = 0; i < paragraphs.length; i++) {
            var p = paragraphs[i];

            if (p.textContent.trim().length === 0) {
                continue;
            }

            var children = [];
            var childNodes = p.childNodes;
            for (var j = 0; j < childNodes.length; j++) {
                var child = childNodes[j];
                if (child.nodeType === Node.ELEMENT_NODE) {
                    if (child.tagName === "A" && child.querySelector("img")) {
                        children.push(child);
                    } else if (child.tagName === "IMG") {
                        children.push(child);
                    }
                }
            }

            var floatClass = getFloatClass(p);
            dom.wrapInner(p, '<div class="md-text" />');

            if (children.length === 0) {
                continue;
            }

            for (var j = 0; j < children.length; j++) {
                p.insertBefore(children[j], p.firstChild);
            }

            p.classList.add("md-floatenv", floatClass);
        }
    }

    function removeBreaks() {
        var floatEnvs = document.querySelectorAll(".md-floatenv");
        for (var i = 0; i < floatEnvs.length; i++) {
            var mdTexts = floatEnvs[i].querySelectorAll(".md-text");
            for (var j = 0; j < mdTexts.length; j++) {
                var first = mdTexts[j].querySelector("*");
                if (first && first.tagName === "BR") {
                    first.parentNode.removeChild(first);
                }
            }
        }

        var imageGroups = document.querySelectorAll(".md-image-group");
        for (var i = 0; i < imageGroups.length; i++) {
            var brs = imageGroups[i].querySelectorAll("br");
            for (var j = 0; j < brs.length; j++) {
                brs[j].parentNode.removeChild(brs[j]);
            }
        }
    }

    function getFloatClass(par) {
        var floatClass = "";

        var nonTextContents = [];
        var childNodes = par.childNodes;
        for (var i = 0; i < childNodes.length; i++) {
            var child = childNodes[i];
            if (child.nodeType === Node.ELEMENT_NODE) {
                if (child.tagName === "IMG" || child.tagName === "IFRAME") {
                    nonTextContents.push(child);
                } else if (child.tagName === "A" && child.querySelector("img")) {
                    nonTextContents.push(child);
                }
            } else if (child.nodeType === Node.TEXT_NODE) {
                if (child.textContent.trim().length > 0) {
                    nonTextContents.push(child);
                }
            }
        }

        var elem = nonTextContents[0];
        if (elem !== undefined && elem !== null) {
            if (elem.nodeType === Node.ELEMENT_NODE) {
                if (elem.tagName === "IMG" || elem.tagName === "IFRAME") {
                    floatClass = "md-float-left";
                } else if (elem.tagName === "A" && elem.querySelector("img")) {
                    floatClass = "md-float-left";
                } else {
                    floatClass = "md-float-right";
                }
            } else {
                floatClass = "md-float-right";
            }
        }
        return floatClass;
    }

    function groupImages() {
        var imgs = document.querySelectorAll("p img");
        for (var i = 0; i < imgs.length; i++) {
            var parent = imgs[i].parentNode;
            while (parent && parent.tagName !== "P") {
                parent = parent.parentNode;
            }
            if (parent) {
                parent.classList.add("md-image-group");
            }
        }
    }

    function linkImagesToSelf() {
        var allImgs = document.querySelectorAll("img");
        var nonLinkedImages = [];

        for (var i = 0; i < allImgs.length; i++) {
            var img = allImgs[i];
            var parentLink = img.parentNode;
            if (parentLink && parentLink.tagName === "A") {
                var attr = parentLink.getAttribute("href");
                if (attr && attr.length > 0) {
                    continue;
                }
            }
            nonLinkedImages.push(img);
        }

        for (var i = 0; i < nonLinkedImages.length; i++) {
            var img = nonLinkedImages[i];
            var imgSrc = img.getAttribute("src");
            var imgTitle = img.getAttribute("title") || "";

            var anchor = document.createElement("a");
            anchor.className = "md-image-selfref";
            anchor.setAttribute("href", imgSrc);
            anchor.setAttribute("title", imgTitle);

            img.parentNode.insertBefore(anchor, img);
            anchor.appendChild(img);
        }
    }

    function addInpageAnchors() {
        function addPilcrow(heading, href) {
            var c = $.md.config.anchorCharacter;
            var pilcrow = document.createElement("span");
            pilcrow.className = "anchor-highlight";
            var anchor = document.createElement("a");
            anchor.setAttribute("href", href);
            anchor.innerHTML = DOMPurify.sanitize(c);
            pilcrow.appendChild(anchor);
            pilcrow.style.display = "none";

            var mouse_entered = false;
            heading.addEventListener("mouseenter", function () {
                mouse_entered = true;
                $.md.util.wait(300).then(function () {
                    if (!mouse_entered) return;
                    dom.fadeIn(pilcrow, 200);
                });
            });
            heading.addEventListener("mouseleave", function () {
                mouse_entered = false;
                dom.fadeOut(pilcrow, 200);
            });
            heading.appendChild(pilcrow);
        }

        function addJumpLinkToTOC(heading) {
            if ($.md.config.useSideMenu === false) return;
            if (heading.tagName !== "H2") return;

            var c = $.md.config.tocAnchor;
            if (c === "") return;

            var jumpLink = document.createElement("a");
            jumpLink.className = "visible-xs visible-sm jumplink";
            jumpLink.setAttribute("href", "#md-page-menu");
            jumpLink.innerHTML = DOMPurify.sanitize(c);

            jumpLink.addEventListener("click", function (ev) {
                ev.preventDefault();
                var pageMenu = document.getElementById("md-page-menu");
                if (pageMenu) {
                    var rect = pageMenu.getBoundingClientRect();
                    window.scrollTo(0, rect.top + window.pageYOffset);
                }
            });

            var isInMenu = false;
            var parent = heading.parentNode;
            while (parent) {
                if (parent.id === "md-menu") {
                    isInMenu = true;
                    break;
                }
                parent = parent.parentNode;
            }

            if (!isInMenu && heading.nextSibling) {
                heading.parentNode.insertBefore(jumpLink, heading.nextSibling);
            } else if (!isInMenu) {
                heading.parentNode.appendChild(jumpLink);
            }
        }

        var headings = document.querySelectorAll("h1,h2,h3,h4,h5,h6");
        for (var i = 0; i < headings.length; i++) {
            var heading = headings[i];

            var titleH1 = document.querySelector("#md-title h1");
            if (titleH1 && heading === titleH1) continue;

            heading.classList.add("md-inpage-anchor");

            var clone = heading.cloneNode(true);
            var highlights = clone.querySelectorAll(".anchor-highlight");
            for (var j = 0; j < highlights.length; j++) {
                highlights[j].parentNode.removeChild(highlights[j]);
            }
            var text = clone.textContent.trim();
            var href = $.md.util.getInpageAnchorHref(text);

            addPilcrow(heading, href);
            addJumpLinkToTOC(heading);
        }
    }

    $.md.scrollToInPageAnchor = function (anchortext) {
        if (anchortext.startsWith("#"))
            anchortext = anchortext.substring(1, anchortext.length);

        var anchors = document.querySelectorAll(".md-inpage-anchor");
        for (var i = 0; i < anchors.length; i++) {
            var el = anchors[i];
            var text = dom.toptext(el);
            var match = $.md.util.getInpageAnchorText(text);
            if (anchortext === match) {
                el.scrollIntoView(true);
                var navbarCollapse = document.querySelector(".navbar-collapse");
                var navbar_offset = navbarCollapse ? navbarCollapse.offsetHeight + 5 : 5;
                window.scrollBy(0, -navbar_offset + 5);
                break;
            }
        }
    };
}
