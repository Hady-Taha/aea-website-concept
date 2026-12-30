<script setup>
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { allBranches, normalizeArabic, regions } from '@/data/branches'
import { contact, telHref } from '@/data/site'
import { revealOnScroll, useMotion } from '@/composables/useMotion'

const root = ref(null)
const query = ref('')
const regionId = ref('all')
const expanded = ref(false)

// How many branches are listed before the visitor searches, filters or asks for all.
const PREVIEW_COUNT = 6

const filters = [
  { id: 'all', name: 'كل الفروع', count: allBranches.length },
  ...regions.map((region) => ({ id: region.id, name: region.name, count: region.branches.length })),
]

const matches = computed(() => {
  const needle = normalizeArabic(query.value)
  return allBranches.filter((branch) => {
    if (regionId.value !== 'all' && branch.regionId !== regionId.value) return false
    if (!needle) return true
    return normalizeArabic(`${branch.name} ${branch.regionName} ${branch.address}`).includes(needle)
  })
})

const isBrowsingAll = computed(() => regionId.value === 'all' && !query.value.trim())

const visible = computed(() =>
  isBrowsingAll.value && !expanded.value ? matches.value.slice(0, PREVIEW_COUNT) : matches.value,
)

const resultLabel = computed(() => {
  const count = matches.value.length
  if (count === 0) return 'مفيش فروع مطابقة'
  if (count === 1) return 'فرع واحد'
  if (count === 2) return 'فرعين'
  return count <= 10 ? `${count} فروع` : `${count} فرع`
})

function reset() {
  query.value = ''
  regionId.value = 'all'
}

useMotion(root, ({ root }) => revealOnScroll(root))
</script>

<template>
  <section id="branches" ref="root" aria-labelledby="branches-title" class="py-20 lg:py-28">
    <div class="shell">
      <SectionHeading
        id="branches-title"
        en="Find your branch"
        :lines="['31 فرع.', 'واحد منهم جنبك.']"
        lead="اكتب اسم محافظتك أو منطقتك، وهتلاقي العنوان بالتفصيل، رقم الفرع، ومكانه على الخريطة."
      />

      <div data-reveal="up" class="mt-10 lg:mt-12">
        <label for="branch-search" class="sr-only">دوّر باسم الفرع أو المحافظة أو الشارع</label>
        <div class="relative max-w-2xl">
          <AppIcon
            name="search"
            :size="22"
            class="pointer-events-none absolute start-5 top-1/2 -translate-y-1/2 text-slate"
          />
          <input
            id="branch-search"
            v-model="query"
            type="search"
            inputmode="search"
            autocomplete="off"
            placeholder="مثلاً: طنطا، المعادي، أسيوط"
            class="field min-h-[3.75rem] rounded-2xl ps-14 text-lg shadow-hard-sm"
          />
        </div>

        <div
          role="group"
          aria-label="فلترة حسب المنطقة"
          class="no-scrollbar -mx-5 mt-6 flex gap-2.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            v-for="filter in filters"
            :key="filter.id"
            type="button"
            :aria-pressed="regionId === filter.id"
            class="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-ink px-4 py-2 font-display text-sm font-semibold transition-colors"
            :class="regionId === filter.id ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-sky'"
            @click="regionId = filter.id"
          >
            {{ filter.name }}
            <span
              class="grid min-w-6 place-items-center rounded-full px-1.5 text-xs leading-6"
              :class="regionId === filter.id ? 'bg-white text-ink' : 'bg-sky text-ink'"
            >
              {{ filter.count }}
            </span>
          </button>
        </div>
      </div>

      <p class="mt-7 text-sm font-semibold text-slate" role="status" aria-live="polite">
        {{ resultLabel }}
      </p>

      <ul v-if="visible.length" class="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <li
          v-for="branch in visible"
          :key="`${branch.regionId}-${branch.name}`"
          class="flex flex-col rounded-3xl border-[2.5px] border-ink bg-white p-5 sm:p-6"
        >
          <p class="text-sm font-medium text-slate">{{ branch.regionName }}</p>
          <h3 class="mt-0.5 text-2xl leading-snug font-extrabold">{{ branch.name }}</h3>
          <p class="mt-2.5 flex-1 leading-[1.8] text-slate">{{ branch.address }}</p>

          <div class="mt-5 flex flex-wrap gap-2.5">
            <a
              v-for="phone in branch.phones"
              :key="phone"
              :href="telHref(phone)"
              class="btn btn-gold btn-sm"
              :aria-label="`اتصل بفرع ${branch.name} على ${phone}`"
            >
              <AppIcon name="phone" :size="16" />
              <bdi dir="ltr">{{ phone }}</bdi>
            </a>
            <a
              :href="branch.map"
              target="_blank"
              rel="noopener"
              class="btn btn-light btn-sm"
              :aria-label="`افتح مكان فرع ${branch.name} على الخريطة (يفتح في تبويب جديد)`"
            >
              <AppIcon name="pin" :size="16" />
              افتح الخريطة
            </a>
          </div>
        </li>
      </ul>

      <!-- Nothing matched: say what to try next and how to reach a person. -->
      <div v-else class="thought mt-4 max-w-2xl px-6 py-7">
        <p class="font-display text-xl font-bold">مفيش فرع بالاسم ده.</p>
        <p class="mt-2 leading-[1.8] text-slate">
          جرّب اسم المحافظة بس، أو كلّمنا على
          <a :href="telHref(contact.phones[0])" class="font-semibold text-ink underline underline-offset-4">
            <bdi dir="ltr">{{ contact.phones[0] }}</bdi>
          </a>
          وهنقولك أقرب فرع ليك.
        </p>
        <button type="button" class="btn btn-light btn-sm mt-5" @click="reset">اعرض كل الفروع</button>
      </div>

      <div v-if="isBrowsingAll && !expanded" class="mt-9">
        <button type="button" class="btn btn-ink" @click="expanded = true">
          اعرض الـ {{ allBranches.length }} فرع
        </button>
      </div>
    </div>
  </section>
</template>
