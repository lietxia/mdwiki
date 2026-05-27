export function registerCarousel() {
    var carouselGimmick = {
        name: "carousel",
        once: function () {
            $.md.linkGimmick(this, "carousel", carousel);
        }
    };
    $.md.registerGimmick(carouselGimmick);

    function carousel(link, opt, href, done) {
        var carouselId = "carousel-" + Math.random().toString(36).substr(2, 9);
        var container = document.createElement("div");
        container.id = carouselId;
        container.className = "carousel slide";
        container.setAttribute("data-bs-ride", "carousel");

        var indicators = document.createElement("div");
        indicators.className = "carousel-indicators";

        var inner = document.createElement("div");
        inner.className = "carousel-inner";

        var images = href.split(",").map(function(e) { return e.trim(); });
        
        images.forEach(function(src, i) {
            var indicator = document.createElement("button");
            indicator.type = "button";
            indicator.setAttribute("data-bs-target", "#" + carouselId);
            indicator.setAttribute("data-bs-slide-to", i.toString());
            if (i === 0) indicator.className = "active";
            indicators.appendChild(indicator);

            var item = document.createElement("div");
            item.className = "carousel-item" + (i === 0 ? " active" : "");
            
            var img = document.createElement("img");
            img.src = src;
            img.className = "d-block w-100";
            img.alt = "Slide " + (i + 1);
            item.appendChild(img);
            inner.appendChild(item);
        });

        container.appendChild(indicators);
        container.appendChild(inner);

        var prevBtn = document.createElement("button");
        prevBtn.className = "carousel-control-prev";
        prevBtn.setAttribute("data-bs-target", "#" + carouselId);
        prevBtn.setAttribute("data-bs-slide", "prev");
        prevBtn.innerHTML = '<span class="carousel-control-prev-icon"></span>';

        var nextBtn = document.createElement("button");
        nextBtn.className = "carousel-control-next";
        nextBtn.setAttribute("data-bs-target", "#" + carouselId);
        nextBtn.setAttribute("data-bs-slide", "next");
        nextBtn.innerHTML = '<span class="carousel-control-next-icon"></span>';

        container.appendChild(prevBtn);
        container.appendChild(nextBtn);

        link.parentNode.replaceChild(container, link);
        done();
    }
}
