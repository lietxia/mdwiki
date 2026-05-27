export function registerYoutube() {
    var youtubeGimmick = {
        name: "youtube",
        load: function () {
            $.md.stage("gimmick").subscribe(function (done) {
                youtubeLinkToIframe();
                done();
            });
        }
    };
    $.md.registerGimmick(youtubeGimmick);

    function youtubeLinkToIframe() {
        var youtubeLinks = document.querySelectorAll('a[href*="youtube.com"]:empty, a[href*="youtu.be"]:empty');

        youtubeLinks.forEach(function (link) {
            var href = link.getAttribute("href");
            if (href !== undefined) {
                var exp = /.*(?:youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#\&\?]*).*/;
                var m = href.match(exp);

                if (m && m[1].length === 11) {
                    var short_handle = m[1];
                    var iframe = document.createElement("iframe");
                    iframe.className = "md-external";
                    iframe.style.border = "0";
                    iframe.setAttribute("allowfullscreen", "");
                    iframe.src = "https://www.youtube.com/embed/" + short_handle;
                    link.parentNode.replaceChild(iframe, link);
                }
            }
        });
    }
}
