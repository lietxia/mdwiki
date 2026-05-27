export function registerGist() {
    var gistGimmick = {
        name: "gist",
        once: function () {
            $.md.linkGimmick(this, "gist", gist);
        }
    };
    $.md.registerGimmick(gistGimmick);

    var loadedGists = [];

  function gist(links, opt, href, done) {
    links.forEach(function (link) {
      var gistId = href;
      if (!gistId) return;

      // Validate gist ID: only allow alphanumeric and hyphens
      if (!/^[a-zA-Z0-9\-]+$/.test(gistId)) {
        var log = $.md.getLogger();
        log.error("gist gimmick: invalid gist ID: " + gistId);
        link.remove();
        return;
      }

      if (loadedGists.indexOf(gistId) !== -1) return;
      loadedGists.push(gistId);

      var container = document.createElement("div");
      container.className = "gist_here";
      container.setAttribute("data-id", gistId);
      link.parentNode.replaceChild(container, link);

      // Hardcode scheme and path to prevent user override (security)
      var scriptUrl = "https://gist.github.com/" + gistId + ".js";
            var script = document.createElement("script");
            script.src = scriptUrl;
            script.onload = function () {
                var gistContent = document.querySelector('.gist[data-gist-id="' + gistId + '"]');
                if (gistContent) {
                    container.innerHTML = DOMPurify.sanitize(gistContent.outerHTML);
                }
            };
            document.head.appendChild(script);
        });
        done();
    }
}
