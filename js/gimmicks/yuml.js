export function registerYuml() {
    function yuml(link, opt, text, done) {
        var default_options = {
            type: "class",
            style: "plain",
            direction: "LR",
            scale: "100"
        };
  var options = Object.assign({}, default_options, opt);

  var url = "https://yuml.me/diagram/";
  var data = link.getAttribute("href");
  var title = link.getAttribute("title") || "";

  data = data
    .replace(new RegExp("`", "g"), "(")
    .replace(new RegExp("´", "g"), ")");

  url +=
    options.style +
    ";dir:" +
    options.direction +
    ";scale:" +
    options.scale +
    "/" +
    options.type +
    "/" +
    data;

  var img = document.createElement("img");
  img.src = url;
  img.title = title;
  img.alt = title;

  link.parentNode.replaceChild(img, link);
  done();
    }
    var yumlGimmick = {
        name: "yuml",
        once: function () {
            $.md.linkGimmick(this, "yuml", yuml);
            $.md.registerScript(this, "", {
                license: "LGPL",
                loadstage: "postgimmick",
                finishstage: "all_ready"
            });
        }
    };
    $.md.registerGimmick(yumlGimmick);
}
