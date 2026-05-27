export function setupUtil() {
    var publicMethods = {
        isRelativeUrl: function (url) {
            if (url === undefined) {
                return false;
            }
            if (url.indexOf("://") === -1) {
                return true;
            } else {
                return false;
            }
        },
        isRelativePath: function (path) {
            if (path === undefined) return false;
            if (path.startsWith("/")) return false;
            return true;
        },
        isGimmickLink: function (domAnchor) {
            var text = domAnchor.textContent || "";
            if (text.indexOf("gimmick:") !== -1) {
                return true;
            } else {
                return false;
            }
        },
hasMarkdownFileExtension: function (str) {
      if (!str) return false;
      var markdownExtensions = [".md", ".markdown", ".mdown"];
      var result = false;
      var value = str.toLowerCase().split("#")[0];
            markdownExtensions.forEach(function (ext) {
                if (value.toLowerCase().endsWith(ext)) {
                    result = true;
                }
            });
            return result;
        },
        wait: function (time) {
            return new Promise(function (resolve) {
                setTimeout(resolve, time);
            });
        },
        getInpageAnchorText: function (text) {
            return text.replace(/ /g, "_");
        },
        getInpageAnchorHref: function (text, href) {
            href = href || $.md.mainHref;
            var subhash = $.md.util.getInpageAnchorText(text);
            return "#!" + href + "#" + subhash;
        },
        repeatUntil: function (interval, predicate, maxRepeats) {
            maxRepeats = maxRepeats || 10;
            return new Promise(function (resolve, reject) {
                function recursive_repeat(interval, predicate, maxRepeats) {
                    if (maxRepeats === 0) {
                        reject();
                        return;
                    }
                    if (predicate()) {
                        resolve();
                        return;
                    } else {
                        $.md.util.wait(interval).then(function () {
                            recursive_repeat(interval, predicate, maxRepeats - 1);
                        });
                    }
                }
                recursive_repeat(interval, predicate, maxRepeats);
            });
        },
        countDownLatch: function (capacity, min) {
            min = min || 0;
            var resolveFunc;
            var promise = new Promise(function (resolve) {
                resolveFunc = resolve;
                if (capacity <= min) resolve();
            });
            promise.capacity = capacity;
            promise.countDown = function () {
                promise.capacity--;
                if (promise.capacity <= min) resolveFunc();
            };
            return promise;
        }
    };
    $.md.util = Object.assign({}, $.md.util, publicMethods);
}
