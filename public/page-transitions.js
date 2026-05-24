(function () {
    var html = document.documentElement;

    function onReady(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn);
        } else {
            fn();
        }
    }

    function reveal() {
        if (!html.classList.contains("pt-js")) return;
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                document.body.classList.add("pt-ready");
            });
        });
    }

    function isInternalPageLink(anchor) {
        if (!anchor || anchor.tagName !== "A") return false;
        if (anchor.target === "_blank") return false;
        if (anchor.hasAttribute("download")) return false;
        var raw = anchor.getAttribute("href");
        if (raw === null || raw === "" || raw === "#") return false;
        if (raw.indexOf("javascript:") === 0 || raw.indexOf("mailto:") === 0 || raw.indexOf("tel:") === 0)
            return false;
        try {
            var u = new URL(anchor.href, window.location.href);
            if (u.origin !== window.location.origin) return false;
            var path = u.pathname;
            var internalPath =
                path.endsWith(".html") || path === "/" || path.endsWith("/index.html");
            if (!internalPath) return false;
            if (
                u.pathname === window.location.pathname &&
                u.search === window.location.search &&
                u.hash
            ) {
                return false;
            }
            return true;
        } catch (e) {
            return false;
        }
    }

    function go(url) {
        window.location.href = url;
    }

    function navigateWithTransition(url) {
        if (!html.classList.contains("pt-js")) {
            go(url);
            return;
        }
        html.classList.add("pt-exit");
        var done = false;
        function finish() {
            if (done) return;
            done = true;
            go(url);
        }
        document.body.addEventListener(
            "transitionend",
            function (ev) {
                if (ev.target !== document.body) return;
                if (ev.propertyName !== "opacity" && ev.propertyName !== "transform") return;
                finish();
            },
            { once: true }
        );
        window.setTimeout(finish, 240);
    }

    onReady(function () {
        reveal();
        window.setTimeout(reveal, 0);
        window.setTimeout(function () {
            document.body.classList.add("pt-ready");
        }, 800);

        document.addEventListener(
            "click",
            function (e) {
                if (e.defaultPrevented) return;
                if (e.button !== 0) return;
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                var a = e.target.closest && e.target.closest("a");
                if (!a || !isInternalPageLink(a)) return;
                try {
                    if (new URL(a.href).href === window.location.href) return;
                } catch (err) {
                    return;
                }
                e.preventDefault();
                navigateWithTransition(a.href);
            },
            true
        );
    });
})();
