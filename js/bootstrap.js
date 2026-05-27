export function setupBootstrap() {
    var dom = null;

    function initDom() {
        dom = $.md.util.dom;
    }

    $.mdbootstrap = function (method) {
        if ($.mdbootstrap.publicMethods[method]) {
            return $.mdbootstrap.publicMethods[method].apply(
                this,
                Array.prototype.slice.call(arguments, 1)
            );
        } else {
            $.error(
                "Method " + method + " does not exist on jquery.mdbootstrap"
            );
        }
    };

    $.mdbootstrap.events = [];
    $.mdbootstrap.bind = function (ev, func) {
        document.addEventListener(ev, func);
        $.mdbootstrap.events.push(ev);
    };
    $.mdbootstrap.trigger = function (ev) {
        var event = new Event(ev);
        document.dispatchEvent(event);
    };

    var navStyle = "";

    var publicMethods = {
        bootstrapify: function () {
            initDom();
            createPageSkeleton();
            buildMenu();
            changeHeading();
            replaceImageParagraphs();

            var tables = document.querySelectorAll("table");
            for (var i = 0; i < tables.length; i++) {
                tables[i].classList.add("table", "table-bordered");
            }

            $.md.stage("pregimmick").subscribe(function (done) {
                if ($.md.config.useSideMenu !== false) {
                    createPageContentMenu();
                }
                addAdditionalFooterText();
                done();
            });
            $.md.stage("postgimmick").subscribe(function (done) {
                adjustExternalContent();
                highlightActiveLink();
                done();
            });
        }
    };
    $.mdbootstrap.publicMethods = $.extend(
        {},
        $.mdbootstrap.publicMethods,
        publicMethods
    );

    function buildTopNav() {
        var mdMenu = document.getElementById("md-menu");
        if (!mdMenu) {
            return;
        }
        navStyle = "top";
        var menuContent = mdMenu.children;
        var menuContentArray = Array.prototype.slice.call(menuContent);

        var navbarHtml = "";
        navbarHtml +=
            '<div id="md-main-navbar" class="navbar navbar-default navbar-fixed-top" role="navigation">';
        navbarHtml += '<div class="navbar-header">';
        navbarHtml +=
            '<button type="button" class="navbar-toggle" data-toggle="collapse" data-target=".navbar-ex1-collapse">';
        navbarHtml += '<span class="sr-only">Toggle navigation</span>';
        navbarHtml += '<span class="icon-bar"></span>';
        navbarHtml += '<span class="icon-bar"></span>';
        navbarHtml += '<span class="icon-bar"></span>';
        navbarHtml += "</button>";
        navbarHtml += '<a class="navbar-brand" href="#"></a>';
        navbarHtml += "</div>";
        navbarHtml +=
            '<div class="collapse navbar-collapse navbar-ex1-collapse">';
        navbarHtml += '<ul class="nav navbar-nav" />';
        navbarHtml += '<ul class="nav navbar-nav navbar-right" />';
        navbarHtml += "</div>";
        navbarHtml += "</div>";

        var temp = document.createElement("div");
        temp.innerHTML = navbarHtml;
        var navbar = temp.firstElementChild;

        mdMenu.appendChild(navbar);

        var navUl = mdMenu.querySelectorAll("ul.nav")[0];
        menuContentArray.forEach(function (child) {
            navUl.appendChild(child);
        });

        var mdAll = document.getElementById("md-all");
        mdAll.insertBefore(mdMenu, mdAll.firstChild);

        var h1 = mdMenu.querySelector("h1");
        var brandText = "";
        if (h1) {
            brandText = dom.toptext(h1);
            h1.parentNode.removeChild(h1);
        }
        var brand = mdMenu.querySelector("a.navbar-brand");
        if (brand) {
            brand.textContent = brandText;
        }

        var mdBody = document.getElementById("md-body");
        mdBody.style.marginTop = "70px";

        $.md.stage("pregimmick").subscribe(function (done) {
            check_offset_to_navbar();
            done();
        });
    }

    function set_offset_to_navbar() {
        var navbar = document.getElementById("md-main-navbar");
        var mdBody = document.getElementById("md-body");
        if (navbar && mdBody) {
            var height = navbar.offsetHeight + 10;
            mdBody.style.marginTop = height + "px";
        }
    }

    function check_offset_to_navbar() {
        var navbar_height = 0;

        var dfd1 = $.md.util.repeatUntil(
            40,
            function () {
                var navbar = document.getElementById("md-main-navbar");
                if (navbar) {
                    navbar_height = navbar.offsetHeight;
                }
                return navbar_height > 35 && navbar_height < 481;
            },
            25
        );

        dfd1.then(function () {
            var navbar = document.getElementById("md-main-navbar");
            if (navbar) {
                navbar_height = navbar.offsetHeight;
            }
            set_offset_to_navbar();

            var dfd2 = $.md.util.repeatUntil(
                20,
                function () {
                    var currentNavbar = document.getElementById(
                        "md-main-navbar"
                    );
                    if (currentNavbar) {
                        return navbar_height !== currentNavbar.offsetHeight;
                    }
                    return false;
                },
                25
            );
            dfd2.then(function () {
                set_offset_to_navbar();
            });
            $.md.util.wait(2000).then(function () {
                set_offset_to_navbar();
            });
        });
    }

    function buildMenu() {
        var mdMenu = document.getElementById("md-menu");
        if (!mdMenu) return;

        var links = mdMenu.querySelectorAll("a");
        if (links.length === 0) {
            return;
        }

        var topLevelLinks = mdMenu.querySelectorAll(':scope > a[href=""]');
        for (var i = 0; i < topLevelLinks.length; i++) {
            var link = topLevelLinks[i];
            link.setAttribute("data-toggle", "dropdown");
            link.classList.add("dropdown-toggle");
            link.setAttribute("href", "");
            var caret = document.createElement("b");
            caret.className = "caret";
            link.appendChild(caret);
        }

        var uls = mdMenu.querySelectorAll("ul");
        for (var i = 0; i < uls.length; i++) {
            uls[i].classList.add("dropdown-menu");
            var lis = uls[i].querySelectorAll("li");
            for (var j = 0; j < lis.length; j++) {
                lis[j].classList.add("dropdown");
            }
        }

        var hrs = mdMenu.querySelectorAll("hr");
        for (var i = 0; i < hrs.length; i++) {
            var hr = hrs[i];
            var prev = hr.previousElementSibling;
            var next = hr.nextElementSibling;

            if (prev && prev.tagName === "UL") {
                var divider = document.createElement("li");
                divider.className = "divider";
                prev.appendChild(divider);
                hr.parentNode.removeChild(hr);

                if (next && next.tagName === "UL") {
                    var nextLis = next.querySelectorAll("li");
                    for (var j = 0; j < nextLis.length; j++) {
                        prev.appendChild(nextLis[j]);
                    }
                    next.parentNode.removeChild(next);
                }
            }
        }

        hrs = mdMenu.querySelectorAll("hr");
        for (var i = 0; i < hrs.length; i++) {
            var divider = document.createElement("li");
            divider.className = "divider-vertical";
            hrs[i].parentNode.replaceChild(divider, hrs[i]);
        }

        uls = mdMenu.querySelectorAll("ul");
        for (var i = 0; i < uls.length; i++) {
            var ul = uls[i];
            if (ul.querySelectorAll("li").length === 0) {
                ul.parentNode.removeChild(ul);
            }
        }

        var topLevelAs = mdMenu.querySelectorAll(":scope > a");
        for (var i = 0; i < topLevelAs.length; i++) {
            var li = document.createElement("li");
            dom.wrap(topLevelAs[i], li);
        }

        uls = mdMenu.querySelectorAll("ul");
        for (var i = 0; i < uls.length; i++) {
            var ul = uls[i];
            var prev = ul.previousElementSibling;
            if (prev && prev.tagName === "LI") {
                prev.appendChild(ul);
                prev.classList.add("dropdown");
            }
        }

        var dropdowns = mdMenu.querySelectorAll("li.dropdown");
        for (var i = 0; i < dropdowns.length; i++) {
            var headings = dropdowns[i].querySelectorAll("h1, h2, h3");
            for (var j = 0; j < headings.length; j++) {
                var heading = headings[j];
                var text = dom.toptext(heading);
                var header = document.createElement("li");
                header.className = "dropdown-header";
                header.textContent = text;
                heading.parentNode.replaceChild(header, heading);
            }
        }

        buildTopNav();
    }

    function isVisibleInViewport(el) {
        var top = window.pageYOffset;
        var bottom = top + window.innerHeight;

        var rect = el.getBoundingClientRect();
        var eltop = rect.top + window.pageYOffset;
        var elbottom = eltop + el.offsetHeight;

        return elbottom <= bottom && eltop >= top;
    }

    function createPageContentMenu() {
        var mdContent = document.getElementById("md-content");
        if (!mdContent) return;

        var headings = mdContent.querySelectorAll("h2");
        var headingTexts = [];
        for (var i = 0; i < headings.length; i++) {
            var clone = headings[i].cloneNode(true);
            var children = clone.children;
            while (children.length > 0) {
                clone.removeChild(children[0]);
            }
            headingTexts.push(clone.textContent.trim());
        }

        if (headingTexts.length <= 1) {
            return;
        }

        mdContent.classList.remove("col-md-12");
        mdContent.classList.add("col-md-9");

        var mdContentRow = document.getElementById("md-content-row");
        var leftColumn = document.createElement("div");
        leftColumn.className = "col-md-3";
        leftColumn.id = "md-left-column";
        mdContentRow.insertBefore(leftColumn, mdContentRow.firstChild);

        function recalc_width() {
            var leftCol = document.getElementById("md-left-column");
            var pageMenu = document.getElementById("md-page-menu");
            if (leftCol && pageMenu) {
                var width = window.getComputedStyle(leftCol).width;
                pageMenu.style.width = width;
            }
        }

        window.addEventListener("scroll", function () {
            recalc_width();
            var first = null;
            var anchors = document.querySelectorAll(".md-inpage-anchor");
            for (var i = 0; i < anchors.length; i++) {
                if (!first && isVisibleInViewport(anchors[i])) {
                    first = anchors[i];
                }
            }

            var pageMenu = document.getElementById("md-page-menu");
            if (pageMenu) {
                var menuLinks = pageMenu.querySelectorAll("a");
                for (var i = 0; i < menuLinks.length; i++) {
                    var a = menuLinks[i];
                    if (first && dom.toptext(a) === dom.toptext(first)) {
                        var activeLinks =
                            pageMenu.querySelectorAll("a.active");
                        for (var j = 0; j < activeLinks.length; j++) {
                            activeLinks[j].classList.remove("active");
                        }
                        a.classList.add("active");
                    }
                }
            }
        });

        var affixDiv = document.createElement("div");
        affixDiv.id = "md-page-menu";

        var top_spacing = 70;
        affixDiv.style.top = top_spacing + "px";

        var panel = document.createElement("div");
        panel.className = "panel panel-default";
        var ul = document.createElement("ul");
        ul.className = "list-group";
        panel.appendChild(ul);
        affixDiv.appendChild(panel);

        for (var i = 0; i < headingTexts.length; i++) {
            var text = headingTexts[i];
            var li = document.createElement("li");
            li.className = "list-group-item";
            var a = document.createElement("a");
            a.setAttribute("href", $.md.util.getInpageAnchorHref(text));
            a.textContent = text;
            (function (anchorText) {
                a.addEventListener("click", function (ev) {
                    ev.preventDefault();
                    $.md.scrollToInPageAnchor(anchorText);
                });
            })($.md.util.getInpageAnchorText(text));
            li.appendChild(a);
            ul.appendChild(li);
        }

        window.addEventListener("resize", function () {
            recalc_width();
            check_offset_to_navbar();
        });

        $.md.stage("postgimmick").subscribe(function (done) {
            done();
        });

        leftColumn.appendChild(affixDiv);
    }

    function createPageSkeleton() {
        var mdTitle = document.getElementById("md-title");
        var mdMenu = document.getElementById("md-menu");
        var mdContent = document.getElementById("md-content");
        var mdBody = document.getElementById("md-body");

        if (mdTitle) {
            var titleContainer = document.createElement("div");
            titleContainer.className = "container";
            titleContainer.id = "md-title-container";
            var titleRow = document.createElement("div");
            titleRow.className = "row";
            titleRow.id = "md-title-row";
            dom.wrap(mdTitle, titleRow);
            dom.wrap(titleRow, titleContainer);
        }

        if (mdMenu) {
            var menuContainer = document.createElement("div");
            menuContainer.className = "container";
            menuContainer.id = "md-menu-container";
            var menuRow = document.createElement("div");
            menuRow.className = "row";
            menuRow.id = "md-menu-row";
            dom.wrap(mdMenu, menuRow);
            dom.wrap(menuRow, menuContainer);
        }

        if (mdContent) {
            var contentContainer = document.createElement("div");
            contentContainer.className = "container";
            contentContainer.id = "md-content-container";
            var contentRow = document.createElement("div");
            contentRow.className = "row";
            contentRow.id = "md-content-row";
            dom.wrap(mdContent, contentRow);
            dom.wrap(contentRow, contentContainer);
        }

        if (mdBody) {
            var bodyContainer = document.createElement("div");
            bodyContainer.className = "container";
            bodyContainer.id = "md-body-container";
            var bodyRow = document.createElement("div");
            bodyRow.className = "row";
            bodyRow.id = "md-body-row";
            dom.wrap(mdBody, bodyRow);
            dom.wrap(bodyRow, bodyContainer);
        }

        if (mdTitle) {
            mdTitle.classList.add("col-md-12");
        }
        if (mdContent) {
            mdContent.classList.add("col-md-12");
        }
    }

    function changeHeading() {
        var mdTitle = document.getElementById("md-title");
        if (mdTitle) {
            var jumbo = document.createElement("div");
            jumbo.className = "page-header";
            dom.wrapInner(mdTitle, jumbo);
        }
    }

    function highlightActiveLink() {
        var mdMenu = document.getElementById("md-menu");
        if (!mdMenu) return;

        var lis = mdMenu.querySelectorAll("li");
        if (lis.length === 0) {
            return;
        }

        var filename = window.location.hash;
        if (filename.length === 0) {
            filename = "#!index.md";
        }

        var selector = 'li:has(a[href="' + filename + '"])';
        var matchingLis = mdMenu.querySelectorAll(selector);
        for (var i = 0; i < matchingLis.length; i++) {
            matchingLis[i].classList.add("active");
        }
    }

    function replaceImageParagraphs() {
        var imgParents = [];
        var imgs = document.querySelectorAll("p img");
        for (var i = 0; i < imgs.length; i++) {
            var parent = imgs[i].parentNode;
            while (parent && parent.tagName !== "P") {
                parent = parent.parentNode;
            }
            if (parent && imgParents.indexOf(parent) === -1) {
                imgParents.push(parent);
            }
        }

        for (var i = 0; i < imgParents.length; i++) {
            var p = imgParents[i];
            var pImgs = p.querySelectorAll("img");
            var images = [];
            for (var j = 0; j < pImgs.length; j++) {
                var img = pImgs[j];
                var parentAnchor = img.parentNode;
                if (parentAnchor.tagName === "A") {
                    images.push(parentAnchor);
                } else {
                    images.push(img);
                }
                img.classList.add("img-responsive", "img-thumbnail");
            }

            function wrapImage(images, wrapElement) {
                for (var k = 0; k < images.length; k++) {
                    var img = images[k];
                    var parentAnchor = img.parentNode;
                    if (parentAnchor.tagName === "A") {
                        dom.wrap(parentAnchor, wrapElement.cloneNode(true));
                    } else {
                        dom.wrap(img, wrapElement.cloneNode(true));
                    }
                }
            }

            var wrapClass;
            if (p.classList.contains("md-floatenv")) {
                if (images.length === 1) {
                    wrapClass = "col-sm-8";
                } else if (images.length === 2) {
                    wrapClass = "col-sm-4";
                } else {
                    wrapClass = "col-sm-2";
                }
            } else {
                if (images.length === 1) {
                    wrapClass = "col-sm-12";
                } else if (images.length === 2) {
                    wrapClass = "col-sm-6";
                } else if (images.length === 3) {
                    wrapClass = "col-sm-4";
                } else if (images.length === 4) {
                    wrapClass = "col-sm-3";
                } else {
                    wrapClass = "col-sm-2";
                }
            }

            var wrapDiv = document.createElement("div");
            wrapDiv.className = wrapClass;
            wrapImage(images, wrapDiv);

            p.classList.add("row");
        }
    }

    function adjustExternalContent() {
        var iframes = document.querySelectorAll("iframe.md-external");
        for (var i = 0; i < iframes.length; i++) {
            var iframe = iframes[i];
            if (!iframe.classList.contains("md-external-nowidth")) {
                iframe.setAttribute("width", "450");
                iframe.style.width = "450px";
            }
            if (!iframe.classList.contains("md-external-noheight")) {
                iframe.setAttribute("height", "280");
                iframe.style.height = "280px";
            }
        }

        var divs = document.querySelectorAll("div.md-external");
        for (var i = 0; i < divs.length; i++) {
            var div = divs[i];
            if (!div.classList.contains("md-external-noheight")) {
                div.style.height = "280px";
            }
            if (!div.classList.contains("md-external-nowidth")) {
                div.style.width = "450px";
            }
        }
    }

    function addFooter() {
        var navbarHtml = "";
        navbarHtml += '<hr><div class="scontainer">';
        navbarHtml += '<div class="pull-right md-copyright-footer"> ';
        navbarHtml += '<span id="md-footer-additional"></span>';
        navbarHtml +=
            'Website generated with <a href="http://www.mdwiki.info">MDwiki</a> ';
        navbarHtml += "&copy; Timo D&ouml;rr and contributors. ";
        navbarHtml += "</div>";
        navbarHtml += "</div>";

        var temp = document.createElement("div");
        temp.innerHTML = navbarHtml;
        var navbar = temp.firstElementChild;

        navbar.style.position = "relative";
        navbar.style.marginTop = "1em";

        var mdAll = document.getElementById("md-all");
        if (mdAll) {
            mdAll.appendChild(navbar);
        }
    }

    function addAdditionalFooterText() {
        var text = $.md.config.additionalFooterText;
        if (text) {
            var footer = document.querySelector(
                ".md-copyright-footer #md-footer-additional"
            );
            if (footer) {
                footer.innerHTML = DOMPurify.sanitize(text);
            }
        }
    }
}
