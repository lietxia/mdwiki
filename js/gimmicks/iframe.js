export function registerIframe() {
    var iframeGimmick = {
        name: "iframe",
        once: function () {
            $.md.linkGimmick(this, "iframe", create_iframe);
        }
    };
    $.md.registerGimmick(iframeGimmick);

  function create_iframe(links, opt, text, done) {
    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || (!href.startsWith("https://") && !href.startsWith("http://"))) {
        var log = $.md.getLogger();
        log.error("iframe gimmick: only https:// and http:// URLs are allowed, got: " + href);
        link.remove();
        return;
      }
      var iframe = document.createElement("iframe");
      iframe.className = "col-md-12 w-100";
      iframe.style.border = "0";
      iframe.style.height = "650px";
      iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
      iframe.src = href;

            if (opt.width) iframe.style.width = opt.width;
            if (opt.height) {
                iframe.style.height = opt.height;
            } else {
                var updateSizeFn = function () {
                    var rect = iframe.getBoundingClientRect();
                    var winHeight = window.innerHeight;
                    var newHeight = winHeight - rect.top - 5;
                    iframe.style.height = newHeight + "px";
                };

                iframe.addEventListener("load", function () {
                    updateSizeFn();
                });

                window.addEventListener("resize", function () {
                    updateSizeFn();
                });
            }

            link.parentNode.replaceChild(iframe, link);
        });
        done();
    }
}
