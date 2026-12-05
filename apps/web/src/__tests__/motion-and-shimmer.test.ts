// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.resolve(__dirname, '..')

describe('motion, view transition, and GPU shimmer invariants', () => {
  it('defines GPU-composited shimmer, View Transition, and theme-switching pause rules in global.css', () => {
    const css = fs.readFileSync(path.join(srcDir, 'styles/global.css'), 'utf8')

    expect(css).toContain('.smooth-img-shimmer::after')
    expect(css).toMatch(/\.smooth-img-shimmer\.is-done::after[\s\S]*?animation:\s*none/)
    expect(css).toContain('translate3d(')
    expect(css).toMatch(/\.smooth-img-el\.is-loaded\.portfolio-parallax-img[\s\S]*?--media-parallax-y/)
    expect(css).toContain('::view-transition-new(root)')
    expect(css).toContain('html.theme-switching *')
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
  })

  it('does not overwrite html class attribute in useSiteSeo htmlAttrs across SPA route changes', () => {
    const seoSource = fs.readFileSync(path.join(srcDir, 'composables/useSiteSeo.ts'), 'utf8')

    expect(seoSource).toContain('htmlAttrs')
    expect(seoSource).not.toMatch(/htmlAttrs:\s*\{[\s\S]*?\bclass\s*:/)
  })

  it('awaits nextTick inside document.startViewTransition without gating out reduced-motion users in Navigation.vue', () => {
    const navSource = fs.readFileSync(path.join(srcDir, 'components/Navigation.vue'), 'utf8')

    expect(navSource).toContain('startViewTransition')
    expect(navSource).toMatch(/startViewTransition\s*\(\s*async\s*\(\)\s*=>\s*\{[\s\S]*?await\s+nextTick\(\)/)
    expect(navSource).not.toMatch(/if\s*\(\s*reducedMotion\s*\)\s*return/)
  })

  it('wires SmoothImage cleanly across portfolio and blog views', () => {
    const smoothImageSource = fs.readFileSync(path.join(srcDir, 'components/SmoothImage.vue'), 'utf8')
    const portfolioIndexSource = fs.readFileSync(
      path.join(srcDir, 'pages/[locale]/portfolio/index.vue'),
      'utf8',
    )

    expect(smoothImageSource).toContain('.decode()')
    expect(smoothImageSource).toContain('smooth-img-shimmer')
    expect(portfolioIndexSource).toContain('<SmoothImage')
    expect(portfolioIndexSource).toContain('skel-bone')
  })

  it('wires bespoke ServiceEmblem SVGs and organic floating hero motion keyframes', () => {
    const emblemSource = fs.readFileSync(path.join(srcDir, 'components/ServiceEmblem.vue'), 'utf8')
    const servicesSource = fs.readFileSync(path.join(srcDir, 'components/Services.vue'), 'utf8')
    const css = fs.readFileSync(path.join(srcDir, 'styles/global.css'), 'utf8')

    expect(emblemSource).toContain('websiteDevelopment')
    expect(emblemSource).toContain('mobileAppDevelopment')
    expect(emblemSource).toContain('websiteMaintenance')
    expect(servicesSource).toContain('<ServiceEmblem')
    expect(css).toContain('hero-float-web')
    expect(css).toContain('hero-float-mobile')
    expect(css).toContain('hero-float-badge')
    expect(css).toContain('is-hero-paused')
    expect(css).toContain('.service-symbol--website')
  })

  it('streamlines Hero CTA, upgrades TrustBand tech showcase, and ensures readable close-button hover states', () => {
    const heroSource = fs.readFileSync(path.join(srcDir, 'components/Hero.vue'), 'utf8')
    const trustSource = fs.readFileSync(path.join(srcDir, 'components/TrustBand.vue'), 'utf8')
    const techMarkSource = fs.readFileSync(path.join(srcDir, 'components/TechMark.vue'), 'utf8')
    const dialogSource = fs.readFileSync(path.join(srcDir, 'components/ConsultationDialog.vue'), 'utf8')
    const fabSource = fs.readFileSync(path.join(srcDir, 'components/EbotFab.vue'), 'utf8')

    expect(heroSource).not.toContain('ctaSecondary')
    expect(heroSource).not.toContain('studio-link')

    expect(trustSource).toContain('<TechMark')
    expect(trustSource).toContain('tech-card')
    expect(techMarkSource).toContain("name === 'nuxt'")
    expect(techMarkSource).toContain("name === 'cloudflare'")

    expect(dialogSource).toContain('id="consult-close"')
    expect(dialogSource).not.toMatch(/id="consult-close"[\s\S]*?hover:bg-accent/)
    expect(dialogSource).toMatch(/id="consult-close"[\s\S]*?hover:bg-secondary[\s\S]*?hover:text-foreground/)

    expect(fabSource).toContain('id="ebot-greeting-close"')
    expect(fabSource).toContain('group-hover:bg-secondary group-hover:text-foreground')
    expect(fabSource).toContain('ebot-fab-btn')
  })
})
