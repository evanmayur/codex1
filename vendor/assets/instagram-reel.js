export function createInstagramReel(React, imageProps, containerClass) {
  const el = React.createElement;
  return function InstagramReel() {
    const stageRef = React.useRef(null);

    React.useEffect(() => {
      const stage = stageRef.current;
      let disposed = false;
      let motion;
      const observer = new IntersectionObserver(async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const [{gsap}, {ScrollTrigger}] = await Promise.all([
          import('./gsap/index.js'), import('./gsap/ScrollTrigger.js'),
        ]);
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        motion = gsap.matchMedia();
        motion.add('(prefers-reduced-motion: no-preference)', () => {
          const frame = stage.firstElementChild;
          const drift = () => Math.min(14, stage.clientHeight * 0.028);
          const float = gsap.fromTo(frame.firstElementChild, {yPercent: 3.5}, {
            yPercent: -3.5,
            duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true,
          });
          const scroll = gsap.fromTo(frame, {y: drift}, {
            y: () => -drift(), ease: 'none',
            scrollTrigger: {
              trigger: stage, start: 'top bottom', end: 'bottom top',
              scrub: 0.45, invalidateOnRefresh: true,
              onToggle: trigger => float.paused(!trigger.isActive),
            },
          });
          float.paused(!scroll.scrollTrigger.isActive);
        });
      }, {rootMargin: '400px'});
      observer.observe(stage);
      return () => {
        disposed = true;
        observer.disconnect();
        motion?.revert();
      };
    }, []);

    return el('div', {className: containerClass},
      el('div', {className: 'instagram-reel-stage', ref: stageRef},
        el('div', {className: 'instagram-reel-float'}, el('img', imageProps))));
  };
}
