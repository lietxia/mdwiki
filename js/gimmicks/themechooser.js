export function registerThemechooser() {
    var themes = [
        { name: "bootstrap", url: "cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" },
        { name: "cerulean", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/cerulean/bootstrap.min.css" },
        { name: "cosmo", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/cosmo/bootstrap.min.css" },
        { name: "cyborg", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/cyborg/bootstrap.min.css" },
        { name: "darkly", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/darkly/bootstrap.min.css" },
        { name: "flatly", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/flatly/bootstrap.min.css" },
        { name: "journal", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/journal/bootstrap.min.css" },
        { name: "litera", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/litera/bootstrap.min.css" },
        { name: "lumen", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/lumen/bootstrap.min.css" },
        { name: "lux", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/lux/bootstrap.min.css" },
        { name: "materia", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/materia/bootstrap.min.css" },
        { name: "minty", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/minty/bootstrap.min.css" },
        { name: "morph", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/morph/bootstrap.min.css" },
        { name: "pulse", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/pulse/bootstrap.min.css" },
        { name: "quartz", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/quartz/bootstrap.min.css" },
        { name: "sandstone", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/sandstone/bootstrap.min.css" },
        { name: "simplex", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/simplex/bootstrap.min.css" },
        { name: "sketchy", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/sketchy/bootstrap.min.css" },
        { name: "slate", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/slate/bootstrap.min.css" },
        { name: "solar", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/solar/bootstrap.min.css" },
        { name: "spacelab", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/spacelab/bootstrap.min.css" },
        { name: "superhero", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/superhero/bootstrap.min.css" },
        { name: "united", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/united/bootstrap.min.css" },
        { name: "vapor", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/vapor/bootstrap.min.css" },
        { name: "yeti", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/yeti/bootstrap.min.css" },
        { name: "zephyr", url: "cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/zephyr/bootstrap.min.css" }
    ];
    var useChooser = false;
    var themeChooserGimmick = {
        name: "Themes",
        once: function () {
            $.md.linkGimmick(this, "themechooser", themechooser, "skel_ready");
            $.md.linkGimmick(this, "theme", apply_theme);
        }
    };
    $.md.registerGimmick(themeChooserGimmick);

    var log = $.md.getLogger();

    var set_theme = function (theme) {
        theme.inverse = theme.inverse || false;

        if (theme.url === undefined) {
            if (!theme.name) {
                log.error("Theme name must be given!");
                return;
            }
            var saved_theme = themes.filter(function (t) {
                return t.name === theme.name;
            })[0];
            if (!saved_theme) {
                log.error("Theme " + theme.name + " not found, removing link");
                return;
            }
            theme = Object.assign(theme, saved_theme);
        }

        document.querySelectorAll('link[rel=stylesheet][href*="bootswatch"]').forEach(function(el) {
            el.remove();
        });

        var has_default_bootstrap_css = document.querySelectorAll("style[id*=bootstrap]").length > 0;

        if (theme.name !== "bootstrap" || !has_default_bootstrap_css) {
            document.querySelectorAll("style[id*=bootstrap]").forEach(function (el) {
                el.remove();
            });

            var link = document.createElement("link");
            link.rel = "stylesheet";
            link.type = "text/css";
            link.href = $.md.prepareLink(theme.url);
            document.head.appendChild(link);
        }

        var navbar = document.getElementById("md-main-navbar");
        if (navbar) {
            if (theme.inverse === true) {
                navbar.classList.remove("navbar-light", "bg-light");
                navbar.classList.add("navbar-dark", "bg-dark");
            } else {
                navbar.classList.add("navbar-light", "bg-light");
                navbar.classList.remove("navbar-dark", "bg-dark");
            }
        }
    };

    var apply_theme = function (links, opt, text, done) {
    opt.name = opt.name || text;
    links.forEach(function (link) {
        $.md.stage("postgimmick").subscribe(function (stageDone) {
            if (window.localStorage.theme === undefined || !useChooser) {
                set_theme(opt);
            }
            stageDone();
        });
    });
    links.forEach(function(link) { link.remove(); });
    done();
};

    var themechooser = function (links, opt, text, done) {
    useChooser = true;
    $.md.stage("bootstrap").subscribe(function (stageDone) {
        restore_theme(opt);
        stageDone();
    });

    links.forEach(function (e) {
            var container = document.createElement("div");
            container.className = "dropdown";

            var toggle = document.createElement("a");
            toggle.href = "#";
            toggle.className = "nav-link dropdown-toggle";
            toggle.setAttribute("data-bs-toggle", "dropdown");
            toggle.textContent = text;
            container.appendChild(toggle);

            var menu = document.createElement("ul");
            menu.className = "dropdown-menu";

            themes.forEach(function (theme) {
                var li = document.createElement("li");
                var a = document.createElement("a");
                a.className = "dropdown-item";
                a.href = "#";
                a.textContent = theme.name;
                a.addEventListener("click", function (ev) {
                    ev.preventDefault();
                    window.localStorage.theme = theme.name;
                    window.location.reload();
                });
                li.appendChild(a);
                menu.appendChild(li);
            });

            var divider = document.createElement("li");
            divider.innerHTML = DOMPurify.sanitize('<hr class="dropdown-divider">');
            menu.appendChild(divider);

            var defaultLi = document.createElement("li");
            var defaultA = document.createElement("a");
            defaultA.className = "dropdown-item";
            defaultA.href = "#";
            defaultA.textContent = "Use default";
            defaultA.addEventListener("click", function (ev) {
                ev.preventDefault();
                window.localStorage.removeItem("theme");
                window.location.reload();
            });
            defaultLi.appendChild(defaultA);
            menu.appendChild(defaultLi);

            container.appendChild(menu);
        e.parentNode.replaceChild(container, e);
    });
    done();
};

    var restore_theme = function (opt) {
        if (window.localStorage.theme) {
            opt = Object.assign({ name: window.localStorage.theme }, opt);
            set_theme(opt);
        }
    };
}
