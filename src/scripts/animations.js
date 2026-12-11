
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let animationContext;

function initializeAnimations() {
    animationContext?.revert();

    if (reduceMotion.matches) {
        document.querySelectorAll(".reveal, .scroll-reveal").forEach((element) => {
            element.style.opacity = "1";
            element.style.transform = "none";
        });

        return;
    }

    animationContext = gsap.context(() => {
        const homeIntro = document.querySelector(".home-hero");

        if (homeIntro) {
            const introTimeline = gsap.timeline({
                defaults: {
                    ease: "power3.out",
                },
            });

            introTimeline
                .from(".hero-eyebrow", {
                    y: 18,
                    opacity: 0,
                    duration: 0.6,
                })
                .from(
                    ".hero-title",
                    {
                        y: 30,
                        opacity: 0,
                        duration: 0.9,
                    },
                    "-=0.3"
                )
                .from(
                    ".hero-description",
                    {
                        y: 18,
                        opacity: 0,
                        duration: 0.7,
                    },
                    "-=0.45"
                )
                .from(
                    ".hero-actions",
                    {
                        y: 14,
                        opacity: 0,
                        duration: 0.6,
                    },
                    "-=0.35"
                )
                .from(
                    ".hero-image",
                    {
                        scale: 1.04,
                        opacity: 0,
                        duration: 1,
                    },
                    "-=0.7"
                );
        }

        gsap.from(".inner-page-header", {
            y: 24,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
        });

        gsap.utils.toArray(".reveal, .scroll-reveal").forEach((element) => {
            gsap.from(element, {
                y: 28,
                opacity: 0,
                duration: 0.75,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: element,
                    start: "top 88%",
                    once: true,
                },
            });
        });

        gsap.matchMedia().add("(min-width: 768px)", () => {
            gsap.utils.toArray(".parallax-image").forEach((element) => {
                gsap.to(element, {
                    yPercent: -8,
                    ease: "none",
                    scrollTrigger: {
                        trigger: element,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 1,
                    },
                });
            });
        });

        const progressBar = document.querySelector(".scroll-progress");

        if (progressBar) {
            gsap.to(progressBar, {
                scaleX: 1,
                transformOrigin: "left center",
                ease: "none",
                scrollTrigger: {
                    trigger: document.documentElement,
                    start: "top top",
                    end: "bottom bottom",
                    scrub: 0.3,
                },
            });
        }
    });
}

initializeAnimations();

reduceMotion.addEventListener?.("change", initializeAnimations);
