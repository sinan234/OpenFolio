import type { PortfolioBlock } from '@openfolio/schema';
export const motionClass = (block: PortfolioBlock) => block.motion.preset === 'none' ? '' : `pf-motion pf-${block.motion.preset}`;
export const motionAttributes = (block: PortfolioBlock) => ({ style: { '--pf-duration': `${block.motion.duration}ms`, '--pf-delay': `${block.motion.delay}ms` } as React.CSSProperties, 'data-trigger': block.motion.trigger, 'data-hover': block.motion.hover });
export const motionRuntime = `(() => {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const items = document.querySelectorAll('.pf-motion[data-trigger="scroll-into-view"]');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('pf-visible');
          if (entry.target.getAttribute('data-once') !== 'false') observer.unobserve(entry.target);
        } else if (entry.target.getAttribute('data-once') === 'false') {
          entry.target.classList.remove('pf-visible');
        }
      }
    }, { threshold: .12 });
    items.forEach(item => observer.observe(item));
    document.querySelectorAll('.pf-motion[data-trigger="mount"]').forEach(item => item.classList.add('pf-visible'));
  }
  document.querySelectorAll('[data-project]').forEach(card => {
    const open = () => {
      const section = card.closest('section');
      const index = card.getAttribute('data-project');
      const dialog = Array.from(section?.querySelectorAll('dialog[data-case-index]') || []).find(item => item.getAttribute('data-case-index') === index);
      if (dialog instanceof HTMLDialogElement) dialog.showModal();
    };
    card.addEventListener('click', event => { if (!event.target.closest('a')) open(); });
    card.addEventListener('keydown', event => { if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('a')) { event.preventDefault(); open(); } });
  });
  document.querySelectorAll('.pf-case-close').forEach(button => button.addEventListener('click', () => button.closest('dialog')?.close()));
})();`;
