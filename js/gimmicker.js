export function setupGimmicker() {
    $.gimmicks = $.fn.gimmicks = function (method) {
        if (method === undefined) {
            return;
        }
        if ($.fn.gimmicks.methods[method]) {
            return $.fn.gimmicks.methods[method].apply(
                this,
                Array.prototype.slice.call(arguments, 1)
            );
        } else {
            throw new Error("Gimmick " + method + " does not exist on $.gimmicks");
        }
    };
}
