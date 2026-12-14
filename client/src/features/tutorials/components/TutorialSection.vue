<script setup>
import GlassCard from '@/components/ui/GlassCard.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';

defineProps({
  /** Id para anclas y aria (ej. "cubo-3x3") */
  id: { type: String, required: true },
  icon: { type: Object, required: true },
  title: { type: String, required: true },
});
</script>

<template>
  <GlassCard as="section" class="section" :lift="false" :aria-labelledby="`${id}-title`">
    <SectionHeading :id="`${id}-title`" :icon="icon" divider class="section__heading">
      {{ title }}
    </SectionHeading>
    <div class="section__body">
      <slot />
    </div>
  </GlassCard>
</template>

<style scoped>
.section {
  padding: 2rem;
  margin-bottom: 2rem;
}
.section__heading {
  margin-bottom: 1.5rem;
}
.section__body {
  line-height: 1.7;
}
.section__body :deep(p + p),
.section__body :deep(ul) {
  margin-top: 0.9rem;
}
.section__body :deep(ul) {
  padding-left: 1.6rem;
}
@media (max-width: 600px) {
  .section {
    padding: 1.25rem;
  }
}
</style>
