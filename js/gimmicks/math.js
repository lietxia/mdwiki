export function registerMath() {
    var mathGimmick = {
        name: "math",
        once: function () {
            $.md.linkGimmick(this, "math", load_mathjax);
        }
    };
    $.md.registerGimmick(mathGimmick);

    function load_mathjax($links, opt, ref, done) {
        $links.remove();
        var script = document.createElement("script");
        script.type = "text/javascript";
        script.src = $.md.prepareLink(
            "cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js",
            { forceSSL: true }
        );
        document.getElementsByTagName("head")[0].appendChild(script);
        done();
    }
}
