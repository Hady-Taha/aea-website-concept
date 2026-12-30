<script setup>
// Section heading with the site's recurring device: the Arabic heading carries its
// English counterpart in a small speech bubble, the way a learner would say it.
defineProps({
  id: { type: String, default: undefined },
  // Each entry is one heading line; lines are revealed one after another.
  lines: { type: Array, required: true },
  en: { type: String, default: '' },
  lead: { type: String, default: '' },
  dark: { type: Boolean, default: false },
  // A smaller heading, for a long single line that has to stay on one line.
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <header class="max-w-3xl">
    <p
      v-if="en"
      data-reveal="pop"
      lang="en"
      dir="ltr"
      class="bubble mb-7 inline-block origin-bottom-left -rotate-2 bg-gold px-4 py-1.5 font-display text-sm font-bold text-ink"
      :class="dark ? 'shadow-none' : ''"
    >
      {{ en }}
    </p>

    <h2
      :id="id"
      data-reveal="lines"
      class="leading-[1.3] font-extrabold"
      :class="[
        dark ? 'text-white' : 'text-ink',
        // Sized so the longest heading line (about 11em) fits a phone screen without wrapping.
        compact
          ? 'text-[clamp(1.6rem,7vw,2.75rem)] lg:text-[clamp(2rem,3.3vw,2.75rem)]'
          : 'text-[clamp(1.7rem,8vw,3.5rem)] lg:text-[clamp(2.5rem,4.2vw,3.5rem)]',
      ]"
    >
      <span v-for="line in lines" :key="line" class="line"><span>{{ line }}</span></span>
    </h2>

    <p
      v-if="lead"
      data-reveal="up"
      class="mt-5 max-w-2xl text-lg leading-[1.9]"
      :class="dark ? 'text-white/80' : 'text-slate'"
    >
      {{ lead }}
    </p>
  </header>
</template>
