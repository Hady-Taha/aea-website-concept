<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import logo from '@/assets/images/brand/logo-light.png'
import { nav } from '@/data/site'
import { gsap, prefersReducedMotion, useMotion } from '@/composables/useMotion'

const root = ref(null)
const menu = ref(null)
const menuButton = ref(null)
const open = ref(false)
const active = ref('')

let observer

onMounted(() => {
  // Highlights the nav link of the section currently in the middle of the screen.
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) active.value = `#${entry.target.id}`
      })
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  // The hero and the booking section are watched too, so the highlight clears there
  // (their ids match no nav link).
  ;[...nav.map(({ href }) => href), '#top', '#enroll'].forEach((href) => {
    const section = document.querySelector(href)
    if (section) observer.observe(section)
  })

  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.style.overflow = ''
})

function onKeydown(event) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    menuButton.value?.focus()
  }
}

watch(open, async (isOpen) => {
  document.documentElement.style.overflow = isOpen ? 'hidden' : ''
  if (!isOpen) return
  await nextTick()
  menu.value?.querySelector('a')?.focus()
})

// Mobile menu transition: the sheet drops from the header and its links follow.
function onMenuEnter(el, done) {
  if (prefersReducedMotion()) return done()
  gsap
    .timeline({ onComplete: done })
    .from(el, { y: -16, autoAlpha: 0, duration: 0.3, ease: 'power3.out' })
    .from(
      el.querySelectorAll('[data-menu-item]'),
      { y: 14, autoAlpha: 0, duration: 0.35, ease: 'power3.out', stagger: 0.05 },
      '-=0.15',
    )
}

function onMenuLeave(el, done) {
  if (prefersReducedMotion()) return done()
  gsap.to(el, { y: -10, autoAlpha: 0, duration: 0.2, ease: 'power2.in', onComplete: done })
}

useMotion(root, ({ root }) => {
  gsap.from(root.querySelector('[data-bar]'), {
    y: -90,
    autoAlpha: 0,
    duration: 0.9,
    ease: 'power4.out',
    delay: 0.1,
  })
})
</script>

<template>
  <header ref="root" class="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
    <!-- Dims the page behind the open mobile menu; tapping it closes the menu. -->
    <div
      v-if="open"
      class="fixed inset-0 -z-10 bg-ink/50 lg:hidden"
      aria-hidden="true"
      @click="open = false"
    ></div>

    <div class="shell">
      <div
        data-bar
        class="sticker flex items-center justify-between gap-3 rounded-[1.4rem] py-2 ps-3 pe-2 sm:rounded-3xl sm:ps-5 sm:pe-3"
      >
        <a href="#top" class="flex shrink-0 items-center rounded-lg" aria-label="الأكاديمية الأمريكية المصرية، أعلى الصفحة">
          <img
            :src="logo"
            alt="American Egyptian Academy"
            width="324"
            height="170"
            class="h-11 w-auto sm:h-[3.25rem]"
          />
        </a>

        <nav aria-label="التنقل الرئيسي" class="hidden lg:block">
          <ul class="flex items-center gap-1">
            <li v-for="item in nav" :key="item.href">
              <a
                :href="item.href"
                :aria-current="active === item.href ? 'true' : undefined"
                class="rounded-xl px-3.5 py-2 font-display text-[0.95rem] font-semibold transition-colors hover:bg-sky"
                :class="active === item.href ? 'bg-ink text-white hover:bg-ink' : 'text-ink'"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </nav>

        <div class="flex items-center gap-2">
          <a href="#enroll" class="btn btn-primary btn-sm sm:min-h-12 sm:px-5 sm:text-base">احجز مكانك</a>
          <button
            ref="menuButton"
            type="button"
            class="btn btn-light btn-sm size-11 px-0 lg:hidden"
            :aria-expanded="open"
            aria-controls="mobile-menu"
            :aria-label="open ? 'إغلاق القائمة' : 'فتح القائمة'"
            @click="open = !open"
          >
            <AppIcon :name="open ? 'close' : 'menu'" :size="22" />
          </button>
        </div>
      </div>

      <Transition :css="false" @enter="onMenuEnter" @leave="onMenuLeave">
        <nav
          v-if="open"
          id="mobile-menu"
          ref="menu"
          aria-label="قائمة الموبايل"
          class="sticker mt-3 p-3 lg:hidden"
        >
          <ul>
            <li v-for="item in nav" :key="item.href" data-menu-item>
              <a
                :href="item.href"
                class="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-xl font-bold text-ink active:bg-sky"
                @click="open = false"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
          <div data-menu-item class="mt-2 border-t-2 border-ink/10 px-1 pt-3">
            <a href="#enroll" class="btn btn-primary w-full" @click="open = false">احجز مكانك</a>
          </div>
        </nav>
      </Transition>
    </div>
  </header>
</template>
