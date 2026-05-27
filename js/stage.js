export function Stage(name) {
    var self = $.extend($.Deferred(), {});
    self.name = name;
    self.events = [];
    self.started = false;

	self.reset = function () {
		self.complete = $.Deferred();
		self.outstanding = [];
		self.events = [];
	};

    self.reset();

    self.subscribe = function (fn) {
        if (self.started) {
            $.error("Subscribing to stage which already started!");
        }
        self.events.push(fn);
    };
    self.unsubscribe = function (fn) {
        self.events.remove(fn);
    };

    self.executeSubscribedFn = function (fn) {
        var d = $.Deferred();
        self.outstanding.push(d);

        var log = $.md.getLogger();
        $.md.util.wait(2500).done(function () {
            if (d.state() !== "resolved") {
                log.fatal(
                    "Timeout reached for done callback in stage: " +
                    self.name +
                    ". Did you forget a done() call in a .subscribe() ?"
                );
                log.fatal(
                    "stage " +
                    name +
                    " failed running subscribed function: " +
                    fn
                );
            }
        });

        var done = function () {
            d.resolve();
        };
        fn(done);
    };

    self.run = function () {
        self.started = true;
        self.events.forEach(function (fn) {
            self.executeSubscribedFn(fn);
        });

        if (self.outstanding.length === 0) {
            self.resolve();
        }

        Promise.all(self.outstanding)
            .then(function () {
                self.resolve();
            })
            .catch(function () {
                self.resolve();
            });
    };

    var log = $.md.getLogger();
    self.done(function () {
        log.debug("stage " + self.name + " completed successfully.");
    });
    self.fail(function () {
        log.debug("stage " + self.name + " completed with errors!");
    });
    return self;
}
