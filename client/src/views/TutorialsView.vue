<script setup>
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import AppAlert from '@/components/ui/AppAlert.vue';
import AppButton from '@/components/ui/AppButton.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import MethodSteps from '@/features/tutorials/components/MethodSteps.vue';
import MethodsTable from '@/features/tutorials/components/MethodsTable.vue';
import TutorialSection from '@/features/tutorials/components/TutorialSection.vue';
import {
  GUIDES,
  METHODS_SECTION,
  NOTATION,
  TIPS_SECTION,
} from '@/features/tutorials/tutorialsContent';
</script>

<template>
  <div class="tutorials">
    <PageHeader title="Tutoriales" size="lg" class="tutorials__header">
      <p>
        Aprende a resolver el cubo de Rubik con nuestros tutoriales paso a paso para principiantes y
        avanzados. Cubrimos desde el 2x2 hasta el 4x4.
      </p>
    </PageHeader>

    <TutorialSection :id="NOTATION.id" :icon="NOTATION.icon" :title="NOTATION.title">
      <p>{{ NOTATION.intro }}</p>
      <ul>
        <li v-for="item in NOTATION.items" :key="item.term">
          <strong>{{ item.term }}:</strong> {{ item.text }}
        </li>
      </ul>
      <p>{{ NOTATION.outro }}</p>
    </TutorialSection>

    <TutorialSection
      v-for="guide in GUIDES"
      :id="`cubo-${guide.id}`"
      :key="guide.id"
      :icon="guide.icon"
      :title="guide.title"
    >
      <MethodSteps v-for="method in guide.methods" :key="method.id" :method="method" />
    </TutorialSection>

    <TutorialSection
      :id="METHODS_SECTION.id"
      :icon="METHODS_SECTION.icon"
      :title="METHODS_SECTION.title"
    >
      <SectionHeading
        as="h3"
        size="sm"
        :icon="METHODS_SECTION.tableIcon"
        class="tutorials__subheading"
      >
        {{ METHODS_SECTION.tableTitle }}
      </SectionHeading>
      <MethodsTable :headers="METHODS_SECTION.headers" :groups="METHODS_SECTION.groups" />
    </TutorialSection>

    <TutorialSection :id="TIPS_SECTION.id" :icon="TIPS_SECTION.icon" :title="TIPS_SECTION.title">
      <AppAlert variant="success" :title="TIPS_SECTION.reminder.title">
        {{ TIPS_SECTION.reminder.text }}
      </AppAlert>

      <section v-for="tip in TIPS_SECTION.tips" :key="tip.title">
        <h4 class="tutorials__tip-title">{{ tip.title }}</h4>
        <p>{{ tip.text }}</p>
      </section>

      <section>
        <h4 class="tutorials__tip-title">{{ TIPS_SECTION.practiceTitle }}</h4>
        <ul>
          <li v-for="item in TIPS_SECTION.practice" :key="item.term">
            <strong>{{ item.term }}:</strong> {{ item.text }}
          </li>
        </ul>
      </section>

      <section>
        <h4 class="tutorials__tip-title">{{ TIPS_SECTION.resourcesTitle }}</h4>
        <div class="resources">
          <article
            v-for="resource in TIPS_SECTION.resources"
            :key="resource.title"
            class="resource"
          >
            <h5 class="resource__title">{{ resource.title }}</h5>
            <p>{{ resource.text }}</p>
            <AppButton :href="resource.href" class="resource__link">
              Visitar <FontAwesomeIcon :icon="faArrowUpRightFromSquare" />
            </AppButton>
          </article>
        </div>
      </section>
    </TutorialSection>
  </div>
</template>

<style scoped>
.tutorials {
  max-width: 1000px;
  margin: 0 auto;
  padding: 3rem 5% 1rem;
}
.tutorials__subheading {
  margin-bottom: 1rem;
}
.tutorials__tip-title {
  margin: 1.4rem 0 0.4rem;
  color: var(--color-accent-strong);
}
.resources {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-top: 0.75rem;
}
.resource {
  padding: 1.25rem;
  border-radius: 12px;
  background: var(--color-inset);
}
.resource__title {
  margin-bottom: 0.4rem;
  font-size: 1.15rem;
  color: var(--color-accent);
}
.resource__link {
  margin-top: 0.9rem;
}
</style>
