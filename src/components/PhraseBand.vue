<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { gsap, useMotion } from '@/composables/useMotion'

const root = ref(null)

// Everyday lines a learner gets to say out loud in a session.
const phrases = [
  'How are you?',
  'Nice to meet you',
  'What do you think?',
  'Could you say that again?',
  'In my opinion…',
  'Let’s talk',
]

useMotion(root, ({ root }) => {
  // The band slides sideways with the scroll, like tape being pulled.
  gsap.fromTo(
    root.querySelector('[data-track]'),
    { xPercent: -4 },
    {
      xPercent: -30,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    },
  )
})
</script>

<template>
  <div ref="root" class="relative z-10 -my-3 overflow-hidden py-5" aria-hidden="true">
    <!-- LTR on the band itself, so the English track starts at the left edge and overflows right. -->
    <div class="-mx-6 -rotate-[1.4deg] border-y-[2.5px] border-ink bg-flag py-3.5 text-white" dir="ltr">
      <div data-track class="flex w-max items-center gap-7" lang="en">
        <template v-for="round in 4" :key="round">
          <template v-for="phrase in phrases" :key="`${round}-${phrase}`">
            <span class="font-display text-xl font-bold whitespace-nowrap sm:text-2xl">{{ phrase }}</span>
            <AppIcon name="star" :size="18" class="text-gold" />
          </template>
        </template>
      </div>
    </div>
  </div>
</template>
