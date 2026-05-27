/**
 * Initialize the $.md namespace and core configuration.
 */
export function init() {
    document.documentElement.classList.add("md-hidden-load");

    $.md = function (method) {
        if ($.md.publicMethods[method]) {
            return $.md.publicMethods[method].apply(
                this,
                Array.prototype.slice.call(arguments, 1)
            );
        } else {
            throw new Error("Method " + method + " does not exist on jquery.md");
        }
    };

    $.md.config = {
        title: null,
        useSideMenu: true,
        lineBreaks: "gfm",
        additionalFooterText: "",
        anchorCharacter: "&para;",
        tocAnchor: "[ &uarr; ]"
    };

    $.md.gimmicks = [];
    $.md.stages = [];
    $.md.mainHref = "";
    $.md.inPageAnchor = "";

    $.md.loglevel = {
        TRACE: 10,
        DEBUG: 20,
        INFO: 30,
        WARN: 40,
        ERROR: 50,
        FATAL: 60
    };
    $.md.logThreshold = $.md.loglevel.WARN;
}
