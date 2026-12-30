<script setup>
import { computed, nextTick, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { openDayActivities, programs } from '@/data/programs'
import { gsap, prefersReducedMotion, revealOnScroll, useMotion } from '@/composables/useMotion'

const root = ref(null)
const panel = ref(null)
const tabRefs = ref([])
const activeId = ref(programs[0].id)

const active = computed(() => programs.find((p) => p.id === activeId.value))

const tones = {
  sky: 'bg-sky',
  gold: 'bg-gold',
  blush: 'bg-blush',
}

async function select(id) {
  if (id === activeId.value) return
  activeId.value = id
  // On phones the tabs are a sideways strip: keep the chosen one fully in view.
  document.getElementById(`tab-${id}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  if (prefersReducedMotion()) return

  // The new programme's content steps in after the switch.
  await nextTick()
  const el = panel.value
  gsap.fromTo(
    el.querySelectorAll('[data-panel-item]'),
    { y: 18, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.06, overwrite: true },
  )
  gsap.fromTo(
    el.querySelector('[data-panel-icon]'),
    { scale: 0.4, rotation: -20 },
    { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.2)', overwrite: true },
  )
}

// Arrow keys move between tabs, as expected of a tab list (RTL: right = previous).
function onTabKeydown(event, index) {
  const step = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[event.key]
  let next
  if (step) next = (index + step + programs.length) % programs.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = programs.length - 1
  else return

  event.preventDefault()
  select(programs[next].id)
  tabRefs.value[next]?.focus()
}

useMotion(root, ({ root }) => revealOnScroll(root))
</script>

<template>
  <section id="programs" ref="root" aria-labelledby="programs-title" class="bg-sky py-20 lg:py-28">
    <div class="shell">
      <SectionHeading
        id="programs-title"
        en="Our programs"
        :lines="['برامج بتخليك تتكلم،', 'مش تحفظ.']"
        lead="كل برنامج معمول عشان مشكلة واحدة: إنك عارف، بس مش بتتكلم. اختار برنامج وشوف هتطلع منه بإيه."
      />

      <div class="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[21rem_1fr] lg:gap-8">
        <div
          role="tablist"
          aria-label="برامج الأكاديمية"
          aria-orientation="vertical"
          data-reveal-group
          class="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pt-1 pb-3 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          <button
            v-for="(program, index) in programs"
            :id="`tab-${program.id}`"
            :key="program.id"
            :ref="(el) => (tabRefs[index] = el)"
            type="button"
            role="tab"
            data-reveal-item
            :aria-selected="program.id === activeId"
            :aria-controls="`panel-${program.id}`"
            :tabindex="program.id === activeId ? 0 : -1"
            class="tab flex shrink-0 items-center gap-3.5 rounded-2xl border-[2.5px] border-ink px-4 py-3.5 text-start lg:w-full lg:px-5 lg:py-4"
            :class="program.id === activeId ? 'is-active bg-ink text-white' : 'bg-white text-ink'"
            @click="select(program.id)"
            @keydown="onTabKeydown($event, index)"
          >
            <span
              class="icon-tile size-11 text-ink"
              :class="tones[program.tone]"
            >
              <AppIcon :name="program.icon" :size="20" />
            </span>
            <span>
              <span lang="en" class="block font-display text-[1.05rem] leading-snug font-bold whitespace-nowrap">{{ program.name }}</span>
              <span class="block text-sm leading-snug" :class="program.id === activeId ? 'text-white/75' : 'text-slate'">{{ program.audience }}</span>
            </span>
          </button>
        </div>

        <div
          :id="`panel-${active.id}`"
          ref="panel"
          role="tabpanel"
          :aria-labelledby="`tab-${active.id}`"
          tabindex="0"
          data-reveal="up"
          class="sticker relative overflow-hidden p-6 sm:p-9 lg:p-11"
        >
          <div class="flex items-start justify-between gap-4 sm:gap-6">
            <div data-panel-item class="max-w-xl">
              <p class="font-display text-lg leading-relaxed font-semibold text-flag">{{ active.hook }}</p>
              <h3 lang="en" dir="ltr" class="mt-2 text-end text-[clamp(1.6rem,3.4vw,2.6rem)] leading-tight font-black">
                {{ active.name }}
              </h3>
            </div>
            <span
              data-panel-icon
              class="icon-tile size-14 shrink-0 rounded-2xl shadow-hard-sm sm:size-20 sm:rounded-3xl"
              :class="tones[active.tone]"
            >
              <AppIcon :name="active.icon" :size="34" />
            </span>
          </div>

          <p data-panel-item class="mt-5 max-w-2xl text-lg leading-[1.9] text-slate">{{ active.summary }}</p>

          <h4 data-panel-item class="mt-8 mb-4 font-display text-base font-bold">هتستفيد إيه؟</h4>
          <ul class="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <li v-for="gain in active.gains" :key="gain.title" data-panel-item class="flex gap-3">
              <span class="mt-1.5 grid size-6 shrink-0 place-items-center rounded-full bg-ink text-white">
                <AppIcon name="check" :size="14" />
              </span>
              <span>
                <strong class="block font-display leading-snug font-bold">{{ gain.title }}</strong>
                <span class="mt-0.5 block text-[0.98rem] leading-[1.75] text-slate">{{ gain.text }}</span>
              </span>
            </li>
          </ul>

          <div data-panel-item class="mt-9">
            <a href="#enroll" class="btn btn-primary">اسأل عن المواعيد في فرعك</a>
          </div>
        </div>
      </div>

      <!-- Open Day: activity names exactly as the academy announces them. -->
      <div data-reveal="up" class="sticker mt-8 flex flex-col gap-6 bg-gold p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-md">
          <h3 class="text-2xl leading-snug font-extrabold">
            وفي الـ <span lang="en">Open Day</span> كمان
          </h3>
          <p class="mt-2 leading-[1.8]">
            يوم كامل في الفرع، بتجارب وأنشطة تجمع بين التعلم، التفاعل، والمشاركة.
          </p>
        </div>
        <ul class="flex flex-wrap gap-2.5">
          <li v-for="activity in openDayActivities" :key="activity" lang="en" dir="ltr" class="chip font-display">
            {{ activity }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tab {
  box-shadow: -4px 4px 0 0 var(--color-ink);
  transition:
    transform 0.16s cubic-bezier(0.2, 0.8, 0.2, 1),
    box-shadow 0.16s cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 0.16s ease;
}

.tab:hover {
  transform: translate(-2px, 2px);
  box-shadow: -2px 2px 0 0 var(--color-ink);
}

/* The selected tab stays pressed in. */
.tab.is-active {
  transform: translate(-4px, 4px);
  box-shadow: 0 0 0 0 var(--color-ink);
}
</style>
