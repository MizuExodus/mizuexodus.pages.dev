(function () {
    var root = document.documentElement;
    var el = document.getElementById('boot-terminal');
    var cmdEl = document.getElementById('boot-cmd');
    if (!el || !cmdEl) {
        root.classList.add('boot-intro-done');
        return;
    }

    var fullCmd = "ssh -i ~/.ssh/id_ed25519 miyu@mizuexodus.pages.dev";
    var hasStarted = false;
    var hasFinished = false;
    var i = 0;
    var delay = 38;

    cmdEl.textContent = '';
    root.classList.add('boot-intro-active');

    function startAudio() {
        if (root.dataset.audioStarted === '1') return;
        var myAudio = document.querySelector('audio');
        if (!myAudio) return;
        root.dataset.audioStarted = '1';
        myAudio.volume = 0.25;
        if (myAudio.paused) {
            var playPromise = myAudio.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {
                    delete root.dataset.audioStarted;
                });
            }
        }
    }

    function completeExit() {
        if (hasFinished) return;
        hasFinished = true;
        el.removeEventListener('transitionend', onTransitionEnd);
        el.remove();
        root.classList.remove('boot-intro-active');
        root.classList.add('boot-intro-done');
        if (typeof applyNameAnimation === 'function') applyNameAnimation();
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
        if (i >= fullCmd.length) {
            setTimeout(finish, 700);
            return;
        }
        cmdEl.textContent += fullCmd.charAt(i);
        i += 1;
        setTimeout(tick, delay);
    }

    function startBoot() {
        if (hasStarted) return;
        hasStarted = true;
        el.classList.add('is-running');
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
        el.removeEventListener('click', startBoot);
        el.removeEventListener('keydown', onKeyDown);

        startAudio();

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cmdEl.textContent = fullCmd;
            setTimeout(finish, 400);
            return;
        }

        tick();
    }

    function onKeyDown(ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            startBoot();
        }
    }

    el.addEventListener('click', startBoot);
    el.addEventListener('keydown', onKeyDown);
})();
