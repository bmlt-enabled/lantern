/**
 * Lantern — theme interactions.
 * Mobile nav toggle, intersection-observer reveals, smooth focus.
 */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {

        // Mobile nav toggle. On small screens the nav behaves as a modal, so
        // focus is trapped between the toggle (which doubles as the close
        // button) and the menu items, and Escape closes it.
        var burger = document.querySelector('.lantern-burger');
        var nav = document.getElementById('lantern-primary-nav');
        if (burger && nav) {
            // Tab order for the trap: the toggle/close button first, then every
            // focusable element inside the menu.
            var focusables = function () {
                var items = nav.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                return [burger].concat(Array.prototype.slice.call(items));
            };

            var onKeydown = function (e) {
                if (e.key === 'Escape' || e.keyCode === 27) {
                    closeNav(true);
                    return;
                }
                if (e.key !== 'Tab' && e.keyCode !== 9) {
                    return;
                }
                var f = focusables();
                if (f.length < 2) {
                    return;
                }
                var first = f[0];
                var last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    // Shift+Tab off the close button → last menu item.
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    // Tab past the last menu item → close button.
                    e.preventDefault();
                    first.focus();
                }
            };

            var openNav = function () {
                nav.classList.add('is-open');
                burger.setAttribute('aria-expanded', 'true');
                document.documentElement.style.overflow = 'hidden';
                document.addEventListener('keydown', onKeydown);
                // Move focus into the menu (fall back to the toggle).
                var f = focusables();
                (f[1] || burger).focus();
            };

            // closeNav is referenced by onKeydown above; both only run after all
            // of these assignments, so hoisting order is not a concern.
            var closeNav = function (returnFocus) {
                nav.classList.remove('is-open');
                burger.setAttribute('aria-expanded', 'false');
                document.documentElement.style.overflow = '';
                document.removeEventListener('keydown', onKeydown);
                if (returnFocus) {
                    burger.focus();
                }
            };

            burger.addEventListener('click', function () {
                if (nav.classList.contains('is-open')) {
                    closeNav(true);
                } else {
                    openNav();
                }
            });

            // Following a menu link closes the modal.
            nav.addEventListener('click', function (e) {
                if (e.target.closest('a')) {
                    closeNav(false);
                }
            });

            // Close on resize up to desktop, where the nav is always visible.
            window.addEventListener('resize', function () {
                if (window.innerWidth > 960 && nav.classList.contains('is-open')) {
                    closeNav(false);
                }
            });
        }

        // Intersection-observer reveals.
        var reveals = document.querySelectorAll('.lantern-reveal');
        if (reveals.length && 'IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry, i) {
                    if (entry.isIntersecting) {
                        // Slight stagger for adjacent siblings.
                        entry.target.style.transitionDelay = (i % 4) * 80 + 'ms';
                        entry.target.classList.add('is-in');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
            reveals.forEach(function (el) { io.observe(el); });
        } else {
            reveals.forEach(function (el) { el.classList.add('is-in'); });
        }

        // Subtle parallax on the hero numerals.
        var numerals = document.querySelector('.lantern-hero__numerals');
        if (numerals && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            var rafId = null;
            window.addEventListener('scroll', function () {
                if (rafId) { return; }
                rafId = window.requestAnimationFrame(function () {
                    var y = window.scrollY;
                    numerals.style.transform = 'translate3d(0,' + (y * -0.08).toFixed(2) + 'px,0)';
                    rafId = null;
                });
            }, { passive: true });
        }
    });
})();
