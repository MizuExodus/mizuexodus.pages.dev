(function () {
    var root = document.documentElement;
    var el = document.getElementById('boot-terminal');
    var cmdEl = document.getElementById('boot-cmd');
    if (!el || !cmdEl) {
        root.classList.add('boot-intro-done');
        return;
    }

    var fullText = 'Access Granted.';
    var hasFinished = false;
    var i = 0;
    var delay = 38;

    cmdEl.textContent = '';
    root.classList.add('boot-intro-active');

    function completeExit() {
        if (hasFinished) return;
        hasFinished = true;
        el.removeEventListener('transitionend', onTransitionEnd);
        el.remove();
        root.classList.remove('boot-intro-active');
        root.classList.add('boot-intro-done');
    }

    function onTransitionEnd(ev) {
        if (ev.target !== el || ev.propertyName !== 'opacity') return;
        completeExit();
    }

    function finish() {
        el.classList.add('is-exiting');
        el.addEventListener('transitionend', onTransitionEnd);
        setTimeout(completeExit, 650);
    }

    function tick() {
        if (i >= fullText.length) {
            setTimeout(finish, 650);
            return;
        }
        cmdEl.textContent += fullText.charAt(i);
        i += 1;
        setTimeout(tick, delay);
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cmdEl.textContent = fullText;
        setTimeout(finish, 400);
        return;
    }

    setTimeout(tick, 220);
})();
