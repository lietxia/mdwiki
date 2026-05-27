export function registerAlerts() {
    var alertsGimmick = {
        name: "alerts",
        load: function () {
            $.md.stage("bootstrap").subscribe(function (done) {
                createAlerts();
                done();
            });
        }
    };
    $.md.registerGimmick(alertsGimmick);

    function createAlerts() {
        var matches = select_paragraphs();
        matches.forEach(function (item) {
            var p = item.p;
            var type = item.alertType;
            p.classList.add("alert");

            if (type === "note") {
                p.classList.add("alert-info");
            } else if (type === "hint") {
                p.classList.add("alert-success");
            } else if (type === "warning") {
                p.classList.add("alert-warning");
            }
        });
    }

    function select_paragraphs() {
        var note = ["note", "beachte"];
        var warning = [
            "achtung",
            "attention",
            "warnung",
            "warning",
            "atención",
            "guarda",
            "advertimiento"
        ];
        var hint = ["hint", "tipp", "tip", "hinweis"];
        var exp = note.concat(warning);
        exp = exp.concat(hint);
        var matches = [];

        Array.from(document.querySelectorAll("p")).forEach(function (p) {
            exp.forEach(function (trigger) {
                var txt = p.textContent.toLowerCase();
                var re = new RegExp("^" + trigger + "[:!]", "i");
                var alertType = "none";
                if (txt.match(re) !== null) {
                    if (note.indexOf(trigger) >= 0) {
                        alertType = "note";
                    } else if (warning.indexOf(trigger) >= 0) {
                        alertType = "warning";
                    } else if (hint.indexOf(trigger) >= 0) {
                        alertType = "hint";
                    }
                    matches.push({
                        p: p,
                        alertType: alertType
                    });
                }
            });
        });
        return matches;
    }
}
