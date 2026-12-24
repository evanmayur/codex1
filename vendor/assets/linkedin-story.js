export function createLinkedInStory(React, photos, containerClass) {
  const el = React.createElement;
  return function LinkedInStory() {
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
          const float = gsap.fromTo(stage.firstElementChild, {yPercent: -9}, {
            yPercent: 9, duration: 2.2, ease: 'sine.inOut',
            repeat: -1, yoyo: true, paused: true,
          });
          const visibility = ScrollTrigger.create({
            trigger: stage, start: 'top bottom', end: 'bottom top',
            onToggle: trigger => float.paused(!trigger.isActive),
          });
          float.paused(!visibility.isActive);
          const [brief, campaign] = stage.querySelectorAll('img');
          const fade = gsap.timeline({
            defaults: {duration: 1, ease: 'sine.inOut'},
            scrollTrigger: {trigger: stage, start: 'center 67%', end: 'center 33%', scrub: 0.35},
          });
          fade.fromTo(brief, {opacity: 1}, {opacity: 0}, 0)
            .fromTo(campaign, {opacity: 0}, {opacity: 1}, 0);
        });
      }, {rootMargin: '500px'});
      observer.observe(stage);
      return () => {
        disposed = true;
        observer.disconnect();
        motion?.revert();
      };
    }, []);
    return el('div', {className: containerClass},
      el('div', {className: 'linkedin-story', ref: stageRef},
        el('div', {className: 'linkedin-story-track'},
          photos.map(photo => el('img', {...photo, key: photo.src, loading: 'lazy', decoding: 'async'})))));
  };
}
