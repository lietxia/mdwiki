export function registerChart() {
    var scripturl = "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js";

    var chartGimmick = {
        name: "chart",
        once: function () {
            $.md.linkGimmick(this, "chart", chart);

            $.md.registerScript(this, scripturl, {
                license: "MIT",
                loadstage: "skel_ready",
                finishstage: "gimmick"
            });
        }
    };
    $.md.registerGimmick(chartGimmick);

    var log = $.md.getLogger();

    function chart(links, opt, text, done) {
        links.forEach(function (link) {
            var default_options = {
                chartType: "line",
                canvasId: "chartGimmick" + Math.floor(Math.random() * 1000 + 1),
                chartOptions: {
                    responsive: true
                }
            };
            var options = Object.assign({}, default_options, opt);

            var table = link.closest("table");
            if (!table) {
                log.error("Chart Gimmick: No table found for chart.");
                link.remove();
                return;
            }

            var canvas = document.createElement("canvas");
            canvas.id = options.canvasId;
            canvas.style.maxWidth = options.width || "450px";
            canvas.style.maxHeight = options.height || "250px";
            link.parentNode.replaceChild(canvas, link);

            var chartConfig = {
                datasets: [],
                labels: []
            };

            var chartAvailableToRender = true;

            var labelColumnIndex = -1;
            var dataColumnIndices = [];

            var headers = table.querySelectorAll("th");
            headers.forEach(function (th, index) {
                if (th.textContent === options.labelColumn) {
                    labelColumnIndex = index;
                } else {
                    for (var i = 0; i < options.dataColumns.length; i++) {
                        if (th.textContent === options.dataColumns[i]) {
                            dataColumnIndices.push(index);
                        }
                    }
                }
            });

            var rows = table.querySelectorAll("tr");
            rows.forEach(function (row) {
                var cells = row.querySelectorAll("td");
                cells.forEach(function (cell, colIndex) {
                    if (colIndex === labelColumnIndex) {
                        chartConfig.labels.push(cell.textContent);
                    } else {
                        for (var i = 0; i < dataColumnIndices.length; i++) {
                            if (colIndex === dataColumnIndices[i]) {
                                if (chartConfig.datasets[i] === undefined) {
                                    chartConfig.datasets[i] = {};
                                    chartConfig.datasets[i].data = [];
                                }
                                chartConfig.datasets[i].data.push(cell.textContent);
                            }
                        }
                    }
                });
            });

            if (chartConfig.datasets.length === 0) {
                chartAvailableToRender = false;
                log.error(
                    "Chart Gimmick: No data was found for the chart. Make sure that there " +
                    "is a table on the page. Check that your " +
                    "column headers match the chart configuration."
                );
            }

    if (chartAvailableToRender) {
        $.md.stage("postgimmick").subscribe(function (stageDone) {
            setTimeout(function () {
                var ctx = canvas.getContext("2d");
                new Chart(ctx, {
                    type: options.chartType,
                    data: chartConfig,
                    options: options.chartOptions
                });
            });
            stageDone();
        });
    }
    });
    done();
    }
}
