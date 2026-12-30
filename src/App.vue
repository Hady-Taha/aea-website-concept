<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import SiteHeader from '@/components/SiteHeader.vue'
import HeroSection from '@/components/HeroSection.vue'
import PhraseBand from '@/components/PhraseBand.vue'
import MethodSection from '@/components/MethodSection.vue'
import ProgramsSection from '@/components/ProgramsSection.vue'
import WhySection from '@/components/WhySection.vue'
import GraduatesSection from '@/components/GraduatesSection.vue'
import FeedbackSection from '@/components/FeedbackSection.vue'
import BranchesSection from '@/components/BranchesSection.vue'
import EnrollSection from '@/components/EnrollSection.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import MobileActionBar from '@/components/MobileActionBar.vue'
import { ScrollTrigger, scrollToSection } from '@/composables/useMotion'

// Every in-page link scrolls smoothly, wherever it sits on the page.
function onLinkClick(event) {
  const link = event.target.closest?.('a[href^="#"]')
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey) return
  const hash = link.getAttribute('href')
  if (hash.length < 2) return
  event.preventDefault()
  scrollToSection(hash)
}

onMounted(() => {
  document.addEventListener('click', onLinkClick)
  // Web fonts change text heights; re-measure scroll positions once they are in.
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
})

onBeforeUnmount(() => document.removeEventListener('click', onLinkClick))
</script>

<template>
  <a
    href="#main"
    class="btn btn-gold fixed start-4 top-4 z-[60] -translate-y-[200%] focus-visible:translate-y-0"
  >
    انتقل للمحتوى
  </a>

  <SiteHeader />

  <main id="main">
    <HeroSection />
    <PhraseBand />
    <MethodSection />
    <ProgramsSection />
    <WhySection />
    <GraduatesSection />
    <FeedbackSection />
    <BranchesSection />
    <EnrollSection />
  </main>

  <SiteFooter />
  <MobileActionBar />
</template>
